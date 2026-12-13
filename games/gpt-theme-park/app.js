'use strict';
(()=>{
 const $=id=>document.getElementById(id),M=ParkModel,S=ParkScene,canvas=$('world'),store={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
 const V=ParkVisitors,T=ParkTrack;let trackEdit=null,moving=null,buildingProjects=[];const rideMarkers=new Map();let visitors=V.create(),selectedGuest=null,lastGuestPaint=0,selectedStructure=null,renderCount=0,perfStart=0,lastTriangles=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,phone=matchMedia('(max-width:760px) and (orientation:portrait)');
 let settings=M.prefs(M.read(store,M.PREF)||(phone.matches?{quality:.75}:null),reduced),state=M.defaults(),inPark=false,category=null,selected=null,rotation=0,manualRotation=false,removing=false,ghost=null,lastPointer=null,revision=0,occupied=new Map(),angle=0,toastTimer=0,last=0,raf=0,dirty=true,lastMinute=-1;
 let crew=ParkStaff.create(state,Math.random,{onRetrofitComplete}),selectedStaff=null,patrolDraft=null;
 const recruitmentDialog=$('recruitment-dialog');
 const graphicsFields={
  quality:$('quality'),modelDetail:$('model-detail'),smoothModels:$('smooth-models'),dynamicShadows:$('dynamic-shadows'),directionalSunlight:$('directional-sunlight'),
  softDiffuse:$('soft-diffuse'),sunIntensity:$('sun-intensity'),ambientFill:$('ambient-fill'),sunBearing:$('sun-bearing'),
  reflections:$('material-reflections'),reflectionStrength:$('reflection-strength'),
  contactOcclusion:$('contact-occlusion'),contactStrength:$('contact-strength'),groundDetail:$('ground-detail')
 };
 const graphicsPreset=$('graphics-preset');
 const motion=$('motion'),menuMotion=$('menu-motion'),pathMotion=$('path-motion'),dynamicShadows=$('dynamic-shadows'),thoughtDisplay=$('thought-display'),settingsDialog=$('settings'),menuDialog=$('menu-dialog'),guideDialog=$('guide-dialog'),leaveDialog=$('leave-dialog'),status=$('build-status');
 const saveDialog=$('save-dialog'),loadDialog=$('load-dialog'),demolitionDialog=$('demolition-dialog');
 let pendingDemolition=null;
 let audioSettings=ParkAudio.prefs(M.read(store,ParkAudio.PREF));
 const audio=ParkAudio.create(window.AudioContext||window.webkitAudioContext,audioSettings),audioEnabled=$('audio-enabled'),audioVolume=$('audio-volume');
 const soundtrack=ParkSoundtrackUI.connect({document,store,model:M,audio,master:()=>audioSettings});
 let lastAudioScan=-Infinity,audioEmitters=[];
 function applyAudioSettings(){audioSettings=ParkAudio.prefs({enabled:audioEnabled.checked,volume:+audioVolume.value/100});audio.configure(audioSettings);$('audio-volume-value').textContent=Math.round(audioSettings.volume*100)+'%';M.write(store,ParkAudio.PREF,audioSettings);if(audioSettings.enabled)audio.unlock();soundtrack.masterChanged();invalidate()}
 function stopParkAudio(){audio.stopAll(true);lastAudioScan=-Infinity;audioEmitters=[]}
 function updateParkAudio(now,run,blocked){
  if(blocked||!inPark||!S.available||!audio.ready()){stopParkAudio();return}
  if(!run){lastAudioScan=-Infinity;audioEmitters=[]}
  else if(now-lastAudioScan>=100){lastAudioScan=now;audioEmitters=ParkAudio.constructionEmitters(buildingProjects,M,S,canvas.getBoundingClientRect(),state.minutes)}
  // Path placement is a real-time UI animation even with the park clock stopped.
  audio.update(now,audioEmitters,true,run?undefined:sound=>sound.startsWith('path_')||sound==='research_discovery');
 }
 function unlockAudio(){audio.unlock();soundtrack.unlock()}
 document.addEventListener('pointerdown',unlockAudio,{capture:true,passive:true});document.addEventListener('keydown',unlockAudio,{capture:true});
 let currentMap=null,saveAndLeave=false,loadEntries=[];
 const pointers=new Map();let gesture=false,pinchDistance=0,touchLocked=false,mobileTile=null,mobilePan=false,touchSeen=false,pathDrag=null,fx=null,wake=0,lastLayout='';const pathFX=ParkPathFX.create(),growthFX=ParkSceneryGrowth.create();let growthFrame=null,scenerySeed=null;let landMode='rectangle';
 function landModeUI(){$('land-mode').textContent=landMode==='rectangle'?'▧ Rectangle':'✎ Brush';$('land-mode').setAttribute('aria-pressed',String(landMode==='brush'))}
 function extendLandStroke(d,t){if(!d?.plots)return;if(!t||!M.inside(t.x,t.z)){d.last=null;return}M.landStroke(d.plots,d.last||t,t);d.last=t}
 const baseStatus=()=>phone.matches?'Drag to pan · Pinch to zoom · Twist to orbit':'Middle-drag to pan · Right-drag to orbit · Scroll to zoom';
 function editMode(){return !!trackEdit||!!moving||!!selected||removing||['paths','rides','play','shops','attractions','scenery','facilities'].includes(category)}
 function isLand(){return selected==='land'}
 function isPath(){return !!selected&&M.items[selected].cat==='paths'}
 function isQueue(){return selected==='queue'}
 function queueBusy(q){const r=q&&visitors.rides.rides.get(M.ownerKey(q.ride));return !!(r&&(r.queue.length||r.riders.length||crew.protects(r.build)))}
 function pathPlan(a,b){if(!isQueue())return M.pathRect(state,selected,a,b,occupied);const plan=M.queuePlan(state,a,b,occupied);if(plan.ok&&queueBusy(M.queueStart(state,a,occupied)))return {...plan,ok:false,reason:'Close ride and let guests finish before extending queue'};return plan}
 // Queue handles share the model's authoritative endpoints, not the warning icons.
 const touchUI=matchMedia('(any-pointer: coarse)');
 let pathAnchor=null,queuePreviewLimit=null;
 let queueTargetRevision=-1,queueTargets=[];
 function queueHandles(){
  if(queueTargetRevision!==placementChanges.revisions.queues){
   queueTargetRevision=placementChanges.revisions.queues;queueTargets=[];
   for(const b of state.builds)if(M.items[b.id]?.ports){
    const q=M.queueInfo(state,M.ownerKey(b),occupied);
    if(q)queueTargets.push(q);
   }
  }
  return queueTargets;
 }
 function touchQueueStart(p,tile){
  const exact=M.queueStart(state,tile,occupied);
  if(exact)return queueBusy(exact)?null:tile;
  // A small screen-space tolerance makes the visible blue handle easy to grab.
  let best=null,distance=16;
  for(const q of queueHandles()){
   if(queueBusy(q))continue;
   const t=q.tail,v=S.project((t.x+.5)*M.TILE,.2,(t.z+.5)*M.TILE);
   if(!v)continue;
   const d=Math.hypot(v.x-p.x,v.y-p.y);
   if(d<distance){distance=d;best=t}
  }
  return best?{x:best.x,z:best.z}:null;
 }
 function pathEnd(p,drag){
  const t=tileAt(p);
  if(!t||!drag?.touchQueue)return t;
  const a=drag.start,dx=t.x-a.x,dz=t.z-a.z;
  // Straight segments remain mandatory. Snap touch endpoints to the dominant tile axis.
  return Math.abs(dx)>=Math.abs(dz)?{x:t.x,z:a.z}:{x:a.x,z:t.z};
 }
 // Tap a ride access tile or its floating warning to equip the appropriate path.
 // Keep overlays pointer-transparent so camera pans and touch path taps still work.
 function pathClick(p,touch=false){
  let t=tileAt(p);if(!t)return;
  if(!pathAnchor){
   if(isQueue()&&touch)t=touchQueueStart(p,t);
   if(!t||!M.owned(state,t.x,t.z))return;
   if(isQueue()){const q=M.queueStart(state,t,occupied);if(!q||queueBusy(q))return}
   pathAnchor={start:t,touchQueue:touch&&isQueue()};lastPointer=p;updateGhost();invalidate();return;
  }
  pathAnchor.touchQueue=touch&&isQueue();
  const start=pathAnchor.start,end=pathEnd(p,pathAnchor),result=commitPath(start,end);
  if(result){
   // Continue from the actual queue tail, or the selected public paving endpoint.
   // If a public endpoint was blocked, use the nearest newly paved tile instead.
   const queue=isQueue();
   const endpoint=queue?null:state.builds[occupied.get(M.tileKey(end))];
   const tail=!queue&&M.publicPath(endpoint?.id)?end:result.tiles.at(-1);
   pathAnchor=tail?{start:{x:tail.x,z:tail.z},touchQueue:touch&&queue}:null;
   lastPointer=null;
  }
  updateGhost();invalidate();
 }
 function equipRideAccess(p,touch=false){
  if(trackEdit||moving||removing||patrolDraft||(selected&& !isPath()))return false;
  let port=null,owner=null,markerHit=false,best=Infinity;
  for(const r of visitors.rides.rides.values())for(const w of r.warnings){
   const node=rideMarkers.get(r.id+':'+w.kind);if(!node)continue;
   const b=node.getBoundingClientRect();
   if(p.x<b.left-4||p.x>b.right+4||p.y<b.top-4||p.y>b.bottom+4)continue;
   const d=Math.hypot(p.x-(b.left+b.right)/2,p.y-(b.top+b.bottom)/2);
   if(d<best){best=d;port=w;owner=r.build;markerHit=true}
  }
  if(!port){const t=tileAt(p);if(t&&M.inside(t.x,t.z)){port=M.accessMap(state).get(M.tileKey(t));if(!port)for(const r of visitors.rides.rides.values()){const w=r.warnings.find(w=>w.kind==='track'&&w.x===t.x&&w.z===t.z);if(w){port=w;owner=r.build;break}}}}
  if(!port)return false;
  if(port.kind==='track')return resumeTrack(owner);
  const tool=port.kind==='queue'||port.role==='entrance'?'queue':port.role==='exit'?'plaza':null;
  if(!tool)return false;
  // Queue shortcuts select the actual entrance/tail, not the raised warning's screen tile.
  // Public paving still selects its initial anchor with the first click.
  if(selected===tool&&tool!=='queue')return markerHit;
  if(selected!==tool){setCategory('paths');choose(tool)}
  if(tool==='queue'){
   const q=M.queueStart(state,port,occupied);
   if(q&&!queueBusy(q))pathAnchor={start:{x:q.tail.x,z:q.tail.z},touchQueue:touch};
  }
  lastPointer=null;updateGhost();invalidate();
  return true;
 }
 // Priority preserves temporary relocation and track sessions over the catalogue selection.
 const placementTools=ParkPlacementTools.create([
  {id:'relocation',matches:()=>!!moving,preview:paintMovePreview,commit:commitMove,
   rotate:()=>M.items[moving.build.id].cat!=='paths',middleRotation:()=>moving.build.id,pinnedTouch:()=>true,
   doneLabel:'× Cancel move',doneTitle:'Cancel move'},
  {id:'custom-track',matches:()=>!!trackEdit,preview:()=>trackGhost(tileAt(lastPointer)),commit:commitTrack,undo:undoPoint,controls:['track-undo']},
  {id:'bulldoze',matches:()=>removing,preview:previewDemolition,commit:commitDemolition,
   dragStart:startTileDrag,dragCommit:finishDemolitionDrag},
  {id:'land',matches:isLand,preview:previewLand,dragStart:startLandDrag,dragMove:extendLandStroke,
   dragCommit:(p,touch,drag)=>commitLand(drag.start,pathEnd(p,drag),drag),controls:['land-mode']},
  {id:'queue',matches:isQueue,preview:previewPath,commit:pathClick,cursorHint:true},
  {id:'public-path',matches:isPath,preview:previewPath,commit:pathClick,cursorHint:true},
  {id:'scenery',matches:()=>M.buildingTagIds?.(selected)?.includes('scenery'),preview:previewScenery,
   commit:commitBuilding,rotate:()=>true,middleRotation:()=>selected,
   dragStart:startTileDrag,dragCommit:finishSceneryDrag,randomize:()=>M.sceneryRandomizable(selected)}
 ],{id:'building',matches:()=>!!selected,preview:previewBuilding,commit:commitBuilding,
   rotate:()=>true,middleRotation:()=>selected,pinnedTouch:()=>!M.buildingTagIds?.(selected)?.includes('scenery')});
 function currentTool(){return inPark?placementTools.current():null}
 function placementActive(){return !!currentTool()}
 function activeRotationAsset(){
  if(patrolDraft)return null;
  const id=currentTool()?.middleRotation?.();
  return M.wheelRotates(id)?id:null;
 }
 function startTileDrag(p){const start=tileAt(p);return start?{start}:null}
 function startLandDrag(p){
  const drag=startTileDrag(p);
  if(drag&&landMode==='brush'){drag.plots=new Map();extendLandStroke(drag,drag.start)}
  return drag;
 }
 function finishSceneryDrag(p,touch,drag){
  const end=tileAt(p);
  if(!end){updateGhost();invalidate();return}
  if(end.x!==drag.start.x||end.z!==drag.start.z)commitSceneryLine(drag.start,end);
  else build(p,touch,end);
 }
 function finishDemolitionDrag(p,touch,drag,moved){
  const end=pathEnd(p,drag);
  if(end&&(moved||end.x!==drag.start.x||end.z!==drag.start.z)){
   requestDemolition(M.demolitionSelection(state,drag.start,end).objects,true);
  }else build(p,touch);
 }
 function cancelPlacement(tool,source){
  if(tool?.cancel)tool.cancel(source);
  else if(source==='right-click')setCategory(null);
  else clearTool();
 }
 const placementControls=document.querySelectorAll('[data-placement-control]');
 function syncPlacement(){
  cursorHint.refresh();
  const tool=currentTool(),active=!!tool,hud=$('placement-hud'),footer=document.querySelector('.bottom'),camera=document.querySelector('.camera-tools'),legend=$('access-legend'),pan=$('pan-mode');
  for(const button of placementControls)button.hidden=!tool?.controls?.includes(button.id);
  $('build-randomize').hidden=!(tool?.randomize?.());
  $('build-randomize').setAttribute('aria-pressed',String(scenerySeed!==null&&!$('build-randomize').hidden));
  $('build-rotate').hidden=active&&!tool.rotate?.();
  pan.textContent=tool?.doneLabel??(active?'✓ Done':'✋ Pan');
  pan.title=tool?.doneTitle??(active?'Finish placement and restore build menu':'Pan instead of building');
  pan.setAttribute('aria-label',pan.title);
  if(hud.hidden===!active)return;
  hud.hidden=!active;footer.hidden=active;
  // Move the actual controls, retaining handlers, IDs, pressed state and live validation.
  (active?hud:footer).append(camera,legend,status);
  document.body.classList.toggle('placement-active',active);
  if(active&&selectedGuest!==null)closeGuest();
  lastPointer=null;pathDrag=null;
  syncViewport();
  if(active)pan.focus({preventScroll:true});
 }
 function syncViewport(){layoutGuestCard();if(!inPark||!phone.matches){document.body.style.removeProperty('--world-top');document.body.style.removeProperty('--world-height');lastLayout='';return}const top=Math.ceil(document.querySelector('.clock').getBoundingClientRect().bottom+4),bottom=Math.floor(placementActive()?window.innerHeight-6:document.querySelector('.bottom').getBoundingClientRect().top-4),height=Math.max(90,bottom-top),key=top+':'+height;if(key===lastLayout)return;lastLayout=key;document.body.style.setProperty('--world-top',top+'px');document.body.style.setProperty('--world-height',height+'px');lastPointer=null;pathDrag=null;updateGhost();invalidate()}

 function invalidate(){dirty=true;ensureFrame()}
 function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3000)}
 function refreshLoad(){
  const count=M.savedMaps(store).length;
  $('continue').disabled=!count;
  $('save-label').textContent=count?count+' saved map'+(count===1?'':'s'):'No maps saved';
 }
 function openLoad(){
  loadEntries=M.savedMaps(store);
  if(!loadEntries.length){refreshLoad();return}
  const list=$('saved-map');
  list.replaceChildren();
  loadEntries.forEach(({name,park},i)=>{
   const option=document.createElement('option');
   option.value=String(i);option.textContent=name+' · '+M.clock(park.minutes).date;
   list.append(option);
  });
  loadDialog.showModal();
 }
 // HUD feedback is presentation-only. Animate only a changed value, not every tick.
 function hudValue(id,value){const e=$(id),text=String(value);if(e.textContent===text)return;e.textContent=text;if(inPark&&!reduced&&settings.motion&&typeof e.animate==='function'){for(const anim of e.getAnimations?.()||[])anim.cancel();e.animate([{transform:'translateY(3px)',opacity:.66},{transform:'translateY(0)',opacity:1}],{duration:200,easing:'ease-out'})}}
 let insight=null;
 const insightNames=['facility','happiness','staff'];
 let staffScope=null,staffRole='all',staffRestOnly=false,staffRoleKey='';const staffRows=new Map();
 function showInsight(next,focus=false){
  const previous=insight;
  insight=next;
  if(next!=='staff'){staffScope=null;staffRole='all';staffRestOnly=false;staffRows.clear();$('staff-roster').replaceChildren()}
  for(const name of insightNames){
   $(name+'-window').hidden=name!==next;
   $(name+'-toggle').setAttribute('aria-expanded',String(name===next));
  }
  if(next)paintInsights(visitors.stats());
  else if(focus&&previous)$(previous+'-toggle').focus({preventScroll:true});
 }
 for(const name of insightNames){
  $(name+'-toggle').onclick=()=>{if(name==='staff'&&insight!=='staff')openStaffRoster();else showInsight(insight===name?null:name)};
  $(name+'-window').querySelector('[data-insight-close]').onclick=()=>showInsight(null,true);
 }
 function openStaffRoster(scope=null){
  if(!inPark)return;
  staffScope=scope;staffRole='all';staffRestOnly=false;
  $('staff-rest-only').checked=false;
  showInsight('staff');
 }
 function locateStaff(worker,center=false){
  if(!crew.workers.includes(worker))return;
  const point=center?ParkStaff.location(worker):null;
  if(center&&!point)return;
  showInsight(null);clearTool();selectStaff(worker);
  if(point)S.focusAt(point.x,point.z,settings.motion&&!reduced);
  invalidate();
 }
 function paintStaffRoster(){
  if(insight!=='staff')return;
  if(staffScope&&!state.builds.includes(staffScope))staffScope=null;
  const data=ParkStaff.roster(crew.workers,staffScope,staffRole,staffRestOnly);
  const roles=data.roles.join('|');
  if(staffRoleKey!==roles){
   staffRoleKey=roles;const field=$('staff-role');
   field.replaceChildren(...['all',...data.roles].map(role=>{const o=document.createElement('option');o.value=role;o.textContent=role==='all'?'All':role;return o}));
  }
  if(staffRole!=='all'&&!data.roles.includes(staffRole)){staffRole='all';return paintStaffRoster()}
  $('staff-role').value=staffRole;
  $('staff-scope-label').textContent=staffScope?'Resting in this Staff Lounge':'All park employees';
  $('staff-all').hidden=!staffScope;
  $('staff-total').textContent=data.total;$('staff-working').textContent=data.working;$('staff-resting').textContent=data.resting;
  const wages=crew.payrollInfo();$('staff-idle').textContent=wages.suspended?'Payroll paused · insufficient funds':data.idle?data.idle+' waiting for access':'';
  $('staff-payroll').textContent='$'+wages.daily.toLocaleString('en-US')+'/park day · $'+wages.paid.toLocaleString('en-US')+' paid total';
  $('staff-empty').hidden=!!data.rows.length;$('staff-empty').textContent=data.total?'No employees match this filter.':staffScope?'No staff resting here.':'No employees hired yet. Visit a Recruitment Centre.';
  const present=new Set(data.rows),list=$('staff-roster');
  for(const [worker,row] of staffRows)if(!present.has(worker)){row.item.remove();staffRows.delete(worker)}
  for(const worker of data.rows){
   let row=staffRows.get(worker);
   if(!row){
    const item=recruitmentElement('article','staff-roster-row'),name=recruitmentElement('button','staff-roster-name',worker.name),info=recruitmentElement('small','staff-roster-info'),meter=document.createElement('meter'),energy=recruitmentElement('small','staff-roster-energy'),gps=recruitmentElement('button','staff-gps');
    name.type=gps.type='button';name.onclick=()=>locateStaff(worker);gps.onclick=()=>locateStaff(worker,true);
    gps.title='Locate '+worker.name;gps.setAttribute('aria-label',gps.title);
    gps.innerHTML='<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/></svg>';
    meter.min=0;meter.max=100;meter.low=35;meter.high=70;meter.optimum=100;meter.setAttribute('aria-label',worker.name+' stamina');
    item.append(name,info,meter,energy,gps);list.append(item);row={item,info,meter,energy,gps};staffRows.set(worker,row);
   }
   const stamina=Math.max(0,Math.min(100,Math.round(worker.stamina)));
   row.info.textContent=worker.role+' · $'+M.staffDailyWage(worker.record.id,worker.stars)+'/day'+' · '+ParkStaff.activity(worker);
   row.meter.value=stamina;row.energy.textContent=stamina+'% stamina';row.gps.disabled=!ParkStaff.location(worker);
  }
 }
 $('staff-role').onchange=()=>{staffRole=$('staff-role').value;paintStaffRoster()};
 $('staff-rest-only').onchange=()=>{staffRestOnly=$('staff-rest-only').checked;paintStaffRoster()};
 $('staff-all').onclick=()=>openStaffRoster();
 $('recruitment-roster').onclick=()=>{recruitmentDialog.close();openStaffRoster()};
 function paintInsights(stats){
  if(insight==='staff')paintStaffRoster();
  if(insight==='happiness'){
   $('guest-rating').textContent=stats.mood===null?'—':stats.mood+'%';
   $('departure-rating').textContent=stats.finalMood===null?'—':stats.finalMood+'%';
   const meter=$('happiness-meter');
   meter.hidden=stats.mood===null;
   meter.value=stats.mood??0;
   $('happiness-guests').textContent=stats.inside?stats.inside+(stats.inside===1?' guest in the park':' guests in the park'):'No guests in the park';
  }
  if(insight==='facility'){
   const list=$('facility-demand-rows');
   const rows=visitors.facilities.demandSummary();
   list.innerHTML=rows.map(row=>{
    const occupancy=row.capacity?row.occupied+' / '+row.capacity+' occupied':'No open capacity';
    const waiting=row.waiting?' · '+row.waiting+' waiting':'';
    return '<div class="insight-demand-row"><div class="insight-line"><b>'+row.label+'</b><strong>'+row.level+'</strong></div>'+
     '<meter min="0" max="20" low="5" high="15" optimum="0" value="'+Math.min(20,row.missed)+'" aria-label="'+row.label+' demand"></meter>'+
     '<small>'+row.missed+' missed'+(row.reason?' · '+row.reason:'')+'</small>'+
     '<small>'+occupancy+waiting+'</small></div>';
   }).join('');
  }
 }
 function paintGuests(){const stats=visitors.stats();hudValue('guest-count',stats.inside);paintInsights(stats);const t=visitors.transport?.stats();$('guest-entrance').textContent=visitors.network.roots.length?(t&&t.passengers?'Arrivals · '+t.parked+' parked cars':'Visitors arriving by road'):'Connect a path to the main gate';}
 function paintClock(){const c=M.clock(state.minutes);const phase=S.daylight(state.minutes).phase;$('day').textContent=c.date+' · '+phase;$('time').textContent=c.time;const weather=M.weather.update(state,c);$('weather-status').textContent=M.weather.season(c.month).name+' · '+weather.name;const symbol=$('clock-symbol');if(symbol){symbol.setAttribute('href',phase==='Night'||phase==='Dusk'?'#i-moon':'#i-sun');symbol.dataset.phase=phase}hudValue('cash','$'+state.cash.toLocaleString('en-US'));for(const b of document.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',String(+b.dataset.speed===state.speed))}
 let parkStatistics=null,parkMilestones=null,parkResearch=null,lastOperatingSample=0;
 function evaluateMilestones(){
  const earned=parkMilestones.evaluate();
  syncResearchProgress();
  if(!earned.length)return;
  toast(earned.map(goal=>goal.title+(goal.funding?' · +$'+goal.funding.toLocaleString('en-US'):'')).join(' · '));
  paintClock();
 }
 function refreshOperatingStatistics(){
  parkStatistics.refreshFacilities(visitors.facilities.all());
  lastOperatingSample=state.minutes;
  evaluateMilestones();
 }
 const placementChanges=ParkPlacementChanges.create();
 function placementEvent(kind,fn){const prof=debug?.profiler;return prof?prof.measurePlacement(kind,fn):fn()}
 function placementStage(kind,fn){const prof=debug?.profiler;return prof?prof.placementStage(kind,fn):fn()}
 function rebuild(kind='full'){
  assetHover.clear();
  const scope=placementChanges.advance(kind);
  if(scope.rides)buildingProjects=state.builds.filter(M.constructing);
  visitors.updateNetwork(state.builds,scope,placementStage);
  placementStage('statistics',refreshOperatingStatistics);
  if(scope.facilities){placementStage('staff',()=>crew.sync(state.builds,visitors.network,visitors.rides.rides));paintGuests()}
  occupied=placementStage('occupancy',()=>M.occupancy(state));revision++;
  placementStage('ui',()=>{paintClock();updateGhost();invalidate()});
 }
 function showPark(s,name=null){
  const park=M.normalize(s);
  if(!park){toast('This saved park could not be loaded');return}
  walkingPOV?.stop(false);researchNotice.clear();showInsight(null);stopParkAudio();clearThoughts();currentMap=name;renderCount=0;perfStart=0;
  state=park;debug?.reset(true);researchUnread.refresh();crew=ParkStaff.create(state,Math.random,{onRetrofitComplete});parkResearch=ParkResearchWork.create(state,M);
  parkStatistics=ParkStatistics.create(state,M.items);
  parkMilestones=ParkMilestones.create(ParkMilestoneDefinitions,M,state,parkStatistics);
  closeStaff();inPark=true;soundtrack.setScreen('game');pathFX.clear();fx=null;growthFX.clear();growthFrame=null;
  visitors=V.create({
   cap:phone.matches?20:36,
   vehicleArrivals:true,
   onThoughtChange:thoughtBubbles.changed,onVisitorRemoved:thoughtBubbles.removed,
   onPayment(fee){state.cash+=fee;parkStatistics.guestPayment(fee);evaluateMilestones();paintClock();},
   onGateCrossing(entered){parkStatistics.gateCrossed(entered);if(entered)evaluateMilestones();}
  });
  closeGuest();closeStructure();lastGuestPaint=0;document.body.classList.add('park-active');
  $('title-screen').hidden=true;$('park-screen').hidden=false;setCategory(null);syncViewport();
  if(phone.matches)S.entrance();else S.fit(state.parcels);
  lastPointer=null;rebuild();lastMinute=Math.floor(state.minutes);
  $('return-menu').focus({preventScroll:true});invalidate();
 }
 function showTitle(){walkingPOV?.stop(false);debug?.reset();researchNotice.clear();assetHover.clear();S.cancelFocus?.();showInsight(null);stopParkAudio();inPark=false;soundtrack.setScreen('menu');closeStaff();closeStructure();pathFX.clear();fx=null;growthFX.clear();growthFrame=null;closeGuest();clearThoughts();clearRideMarkers();document.body.classList.remove('park-active');clearTool();syncViewport();$('park-screen').hidden=true;$('title-screen').hidden=false;refreshLoad();$('new-park').focus({preventScroll:true});invalidate()}
 function openSave(leave=false){
  saveAndLeave=leave;
  $('map-name').value=currentMap||'';
  $('save-map-error').hidden=true;
  saveDialog.showModal();
  $('map-name').select();
 }
 function save(e){
  e.preventDefault();
  const result=M.saveMap(store,$('map-name').value,state,currentMap);
  if(!result.ok){
   $('save-map-error').textContent=result.reason;
   $('save-map-error').hidden=false;
   return;
  }
  currentMap=result.name;
  saveDialog.close();
  refreshLoad();
  if(saveAndLeave){menuDialog.close();showTitle()}
  toast('Saved '+result.name);
 }
 function statusText(text,invalid=false){status.textContent=text;status.classList.toggle('invalid',invalid)}
 function clearTool(){scenerySeed=null;mobileTile=null;mobilePan=false;pendingDemolition=null;trackEdit=null;moving=null;$('access-legend').hidden=true;selected=null;removing=false;rotation=0;manualRotation=false;ghost=null;pathDrag=null;pathAnchor=null;landModeUI();$('pan-mode').setAttribute('aria-pressed','true');canvas.classList.remove('building');$('bulldoze').setAttribute('aria-pressed','false');for(const b of document.querySelectorAll('[data-build]'))b.setAttribute('aria-pressed','false');syncPlacement();syncMobileControls();statusText(baseStatus());invalidate()}
 function choose(id){if(!M.assetAvailability(state,id).available){if(researchView.assetHidden(state,id))openResearch();else researchPanel.openAsset(id);invalidate();return}closeStaff();if(!S.available){toast('3D rendering is unavailable on this device');return}if(selected===id){clearTool();return}if(trackEdit)clearTool();selected=id;scenerySeed=null;mobileTile=null;mobilePan=false;removing=false;rotation=0;manualRotation=false;pathDrag=null;pathAnchor=null;landModeUI();$('pan-mode').setAttribute('aria-pressed','false');$('bulldoze').setAttribute('aria-pressed','false');for(const b of document.querySelectorAll('[data-build]'))b.setAttribute('aria-pressed',String(b.dataset.build===id));canvas.classList.add('building');syncPlacement();if(mobilePreview())seedMobileTile();updateGhost();invalidate()}
 const sceneryThumbs=ParkAssetThumbnails.create({model:M,preview:S.preview,document}),groupSelections=new Map();
 const lockedCards=ParkLockedCards.create(document);
 let favorites=M.normalizeFavorites(M.read(store,M.FAVORITES));
 const categoryInfo=key=>key==='favorites'?{title:'Favorites',ids:favorites}:M.catalogue[key];
 function favoriteControl(id,name){
  const button=document.createElement('button');button.type='button';button.className='item-favorite';
  const inFavorites=category==='favorites';
  function paint(){
   const saved=favorites.includes(id);
   button.textContent=inFavorites?'−':saved?'★':'☆';
   button.title=(saved?'Remove ':'Add ')+name+(saved?' from favorites':' to favorites');
   button.setAttribute('aria-label',button.title);
   if(!inFavorites)button.setAttribute('aria-pressed',String(saved));
  }
  paint();
  button.addEventListener('click',()=>{
   const result=M.toggleFavorite(favorites,id);
   if(!result.ok){toast(result.reason);return}
   favorites=result.ids;
   if(!M.write(store,M.FAVORITES,favorites))toast('Favorites saved for this session only');
   if(inFavorites){
    const list=$('catalogue'),scroll=list.scrollTop;
    renderCategory();list.scrollTop=scroll;
    (list.querySelector('.item-favorite')||$('favorites-tool')).focus({preventScroll:true});
    syncViewport();invalidate();
   }else paint();
  });
  return button;
 }
 function makeItem(c,id,name,subtitle){if(id&&researchView.assetHidden(state,id))return lockedCards.secret(()=>{openResearch();});const row=document.createElement('button');row.type='button';row.className='item';const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');const artSymbol=M.items[id]?.capabilities?.catalogueArt;icon.setAttribute('class',artSymbol?'item-art':'icon');icon.setAttribute('aria-hidden','true');const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href',artSymbol?'#'+artSymbol:id?'#i-'+c.icon:'#i-planned');icon.append(use);const text=document.createElement('div'),strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=name;small.textContent=subtitle;text.append(strong,small);
  const lock=id?M.assetAvailability(state,id):null;
  let art=icon;if(id&&(!lock.available||['scenery','carnival','play'].includes(M.items[id]?.cat))&&S.preview){const src=sceneryThumbs.get(id);if(src){art=document.createElement('img');art.className='scenery-thumb';art.src=src;art.alt='';art.draggable=false}}
  if(id){
   const labels=M.buildingTags(id).join(' › ');
   const tags=document.createElement('small');
   tags.className='item-tags';tags.textContent=labels;text.append(tags);
   row.title=name+' · '+subtitle+' · '+labels;
   if(!lock.available){
    art=lockedCards.decorate(row,art,text,{name,subtitle,labels,rule:lock.unmetRequirements,view:{label:ref=>researchView.label(ref,state),describe:rule=>researchView.describe(rule,state)},progress:state.progression});
   }
   row.dataset.build=id;row.setAttribute('aria-pressed','false');
   row.addEventListener('click',()=>choose(id));
  }else {row.disabled=true;row.title=name+' · '+subtitle;}
  row.append(art,text);
  if(!id||!M.canFavorite(id))return row;
  const card=document.createElement('div');card.className='item-card';
  card.append(row,favoriteControl(id,name));
  return card;
 }
 // Shared catalogue-only placeholder: no ID, price, footprint, favorite or placement handler.
 function makePlaceholder(c,name){return makeItem(c,null,name,'Coming later')}
 function renderCategory(){
  lockedCards.hide();
  const c=categoryInfo(category),tabs=$('scenery-tabs'),list=$('catalogue');tabs.hidden=!c.groups;tabs.replaceChildren();list.replaceChildren();
  let ids=c.ids||[],future=c.future||[];
  if(c.groups){const group=c.groups.find(g=>g.key===groupSelections.get(category))||c.groups.find(g=>g.key===c.defaultGroup)||c.groups[0];groupSelections.set(category,group.key);ids=group.ids;future=group.future||[];
   for(const g of c.groups){const btn=document.createElement('button');btn.type='button';btn.className='scenery-tab';btn.setAttribute('aria-pressed',String(g.key===group.key));btn.title=g.title+' · '+g.ids.length+' assets'+(g.future?.length?' · '+g.future.length+' planned':'');const icon=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS('http://www.w3.org/2000/svg','use');icon.setAttribute('aria-hidden','true');use.setAttribute('href','#'+(g.symbol||'scenery-'+g.icon));icon.append(use);const label=document.createElement('span');label.textContent=g.title;btn.append(icon,label);btn.addEventListener('click',()=>{if(groupSelections.get(category)===g.key)return;clearTool();groupSelections.set(category,g.key);renderCategory();updateGhost();syncViewport();invalidate()});tabs.append(btn)}
  }
  $('category-note').textContent=category==='favorites'?ids.length+' / '+M.FAVORITE_LIMIT+' saved':c.groups?(future.length?ids.length+' assets · '+future.length+' planned':ids.length?ids.length+' assets':'Coming in a future update'):c.ids?'Choose an item to build':'Coming in a future update';
  if(category==='favorites'&&!ids.length){const empty=document.createElement('p');empty.className='favorites-empty';empty.textContent='Tap the star on any build item to save it here.';list.append(empty)}
  if(c.groups&&!ids.length&&!future.length){const empty=document.createElement('p');empty.className='favorites-empty';empty.textContent='No assets in this category yet.';list.append(empty)}
  for(const id of ids){const i=M.items[id];list.append(makeItem(M.catalogue[i.catalogueCategory??i.cat]||c,id,i.name,'$'+i.cost.toLocaleString('en-US')+' · '+i.w+'×'+i.h+' tiles'))}for(const name of future)list.append(makePlaceholder(c,name));
 }
 function setCategory(key){lockedCards.hide();closeStructure();clearTool();category=key;for(const b of document.querySelectorAll('[data-cat]'))b.setAttribute('aria-pressed',String(b.dataset.cat===key));$('category-panel').hidden=!key;if(!key){syncViewport();return}const c=categoryInfo(key);$('category-panel').dataset.category=key;$('category-title').textContent=c.title;renderCategory();updateGhost();syncViewport();invalidate()}
 function tileAt(p){if(!p)return null;const w=S.pick(p.x,p.y);return w?{x:Math.floor(w.x/M.TILE),z:Math.floor(w.z/M.TILE)}:null}
 function resumeTrack(b){if(!inPark||!b||!state.builds.includes(b)||!T.resumeTile(b,M.items[b.id])||trackEdit||moving||removing||patrolDraft||(selected&&!isPath()))return false;setCategory(null);beginTrack(b);toast(M.items[b.id].name+' · Continue your track');return true}
 function beginTrack(b){
  clearTool();closeStructure();trackEdit=b;pathDrag=null;lastPointer=null;
  $('pan-mode').setAttribute('aria-pressed','false');
  canvas.classList.add('building');syncPlacement();updateGhost();invalidate();
 }
 function undoPoint(){return placementEvent('trackUndo',()=>undoPointImpl())}
 function undoPointImpl(){
  if(trackEdit&&M.undoTrack(trackEdit)){rebuild('track');return}
  toast('The starter channel stays attached to the station');
 }
 function trackGhost(t){
  const b=trackEdit,a=T.anchors(b,M.items[b.id]),pts=b.route.points,tail=pts.at(-1)||a.launch;
  const before=pts.at(-2)||(pts.length?a.launch:a.dock);
  const plan=t?M.trackPlan(state,b,t):null;
  ghost={track:true,tail,before,return:a.return,target:t,ok:!!plan?.ok,line:plan?.line};
  const controls=phone.matches?'Tap to add · Undo button':'Left-click to add · Right-click undo · Right-drag orbit';
  statusText((plan?.reason||'Build back to the gold return marker')+' · '+controls,!!plan&&!plan.ok);
  $('track-undo').disabled=!pts.length;
 }
 function commitTrack(p){return placementEvent('track',()=>commitTrackImpl(p))}
 function commitTrackImpl(p){
  const b=trackEdit,plan=placementStage('commit',()=>M.addTrack(state,b,tileAt(p)));
  if(!plan.ok){toast(plan.reason);updateGhost();invalidate();return}
  if(b.route.complete){setCategory('paths');choose('queue');toast('Circuit complete · Connect the queue and exit')}
  rebuild('track');
 }
 function target(p,t=tileAt(p)){if(!t)return null;if(!selected)return t;if(M.usesFrontage(selected))return M.shopPlacement(state,selected,t,rotation,occupied,manualRotation);const f=M.footprint(selected,0,0,rotation);return {x:t.x-Math.floor(f.w/2),z:t.z-Math.floor(f.h/2),rot:rotation}}
 function pathPlacementHint(queue,anchored,touch){
  const click=touch?'Tap':'Click';
  if(!anchored)return queue?click+' the blue entrance or free queue end to start':click+' the starting tile, then '+click.toLowerCase()+' the next end tile to build';
  if(queue)return (touch?'Tap the next end tile to extend the queue':'Move the mouse, then click the end tile to extend the queue')+' · Done to finish';
  return (touch?'Tap the next end tile to extend the path':'Move the mouse to preview, then click the next end tile to extend the path')+' · Done to finish';
 }
 function currentPathHint(){return pathPlacementHint(isQueue(),!!pathAnchor,phone.matches||touchSeen||touchUI.matches)}
 function variedScenery(b){if(scenerySeed!==null)M.setSceneryVariation(b,M.sceneryVariation(b.id,scenerySeed,b.x,b.z));return b}
 function updateGhost(){
  syncMobileControls();
  $('access-legend').hidden=!inPark||!(isQueue()||M.items[selected]?.ports||category==='rides');
  ghost=null;queuePreviewLimit=null;
  const tool=currentTool();
  if(tool)tool.preview();
  else statusText(baseStatus());
 }
 function previewLand(){
  const t=tileAt(lastPointer);
  if(!t&&!pathDrag?.plots){statusText('Buy land · $'+M.items.land.cost+' per 3 × 3 plot · '+(landMode==='brush'?'Drag to paint a shape':'Drag a rectangle'));return}
  const plan=pathDrag?.plots?M.landSelection(state,pathDrag.plots.values()):M.landPlan(state,pathDrag?.start||t,t);
  ghost={land:true,ok:plan.ok,plots:plan.plots};
  statusText(plan.ok?plan.plots.length+' plot'+(plan.plots.length===1?'':'s')+' · $'+plan.cost.toLocaleString('en-US')+' · Release to buy':plan.reason+(plan.plots.length?' · '+plan.plots.length+' plots · $'+plan.cost.toLocaleString('en-US'):''),!plan.ok);

 }
 function previewScenery(){
  if(!pathDrag){previewBuilding();return}
  const end=tileAt(lastPointer)||pathDrag.start,r=ParkSceneryLine.plan(M,state,selected,pathDrag.start,end,rotation,occupied);
  ghost={sceneryLine:true,ok:r.ok,entries:r.entries.map(e=>({f:e.f,ok:r.ok&&e.ok})),rot:rotation};
  if(scenerySeed!==null&&r.entries.length===1&&r.entries[0].ok){const e=r.entries[0];ghost={ok:r.ok,f:e.f,rot:rotation,preview:variedScenery({id:selected,x:e.x,z:e.z,rot:rotation})}}
  statusText(r.count+' '+M.items[selected].name+' · $'+r.cost.toLocaleString('en-US')+' · '+r.reason+(r.capped?' · Max '+ParkSceneryLine.LIMIT+' per drag':'')+(scenerySeed!==null?' · Randomized':''),!r.ok);
 }
 function previewDemolition(){
  const t=tileAt(lastPointer);
  if(pathDrag&&t&&(pathDrag.start.x!==t.x||pathDrag.start.z!==t.z)){
   const selection=M.demolitionSelection(state,pathDrag.start,t),plan=M.demolitionPlan(state,selection.objects);
   ghost={demolition:true,f:selection.f,extras:selection.objects.filter(b=>M.items[b.id].cat!=='paths').map(b=>M.footprint(b.id,b.x,b.z,b.rot))};
   statusText(plan.ok?plan.paths+' path tiles · '+plan.objects+' objects · Release to review':plan.reason,!plan.ok);return;
  }
  const b=demolitionTarget(lastPointer);
  if(b){ghost={demolition:true,f:M.footprint(b.id,b.x,b.z,b.rot)};statusText('Remove '+M.items[b.id].name+' · '+(M.items[b.id].cat==='paths'?'Click to remove':'Click to review')+' · Drag for area');return}
  statusText('Bulldozer · Click an object or drag a rectangle');
 }
 function previewPath(){
  const t=tileAt(lastPointer);
  if(!t&&!pathAnchor){
   const item=M.items[selected];
   statusText(item.name+' · $'+item.cost.toLocaleString('en-US')+' / tile · '+currentPathHint());
   return;
  }
  const a=pathAnchor?.start||t,end=pathAnchor?(pathEnd(lastPointer,pathAnchor)||a):t,queue=isQueue();
  const usageText=()=>queuePreviewLimit?queuePreviewLimit.proposed+' / '+queuePreviewLimit.maximum+' queue tiles · ':'';
  if(pathAnchor&&!lastPointer){
   if(queue){const q=M.queueStart(state,a,occupied);if(q)queuePreviewLimit=M.queueLimit(q.chain.length)}
   ghost={ok:!queuePreviewLimit?.over,f:{x:a.x,z:a.z,w:1,h:1},path:!queue,queue,tiles:[a]};statusText(usageText()+currentPathHint(),!!queuePreviewLimit?.over);return;
  }
  if(queue&&!pathAnchor){
   const q=M.queueStart(state,t,occupied),busy=queueBusy(q);
   if(q)queuePreviewLimit=M.queueLimit(q.chain.length);
   ghost={ok:!!q&&!busy&&!queuePreviewLimit?.over,f:{x:t.x,z:t.z,w:1,h:1},queue:true,tiles:[t]};
   statusText(usageText()+(q?(busy?'Close ride and let guests finish before extending queue':q.complete?'Connected · '+currentPathHint():currentPathHint()):currentPathHint()),!q||busy||!!queuePreviewLimit?.over);return;
  }
  const r=pathPlan(a,end);
  if(queue){const q=M.queueStart(state,a,occupied);queuePreviewLimit=r.limit??(q?M.queueLimit(q.chain.length):null)}
  ghost=r.f?{ok:r.ok,f:r.f,path:!queue,queue,tiles:r.tiles}:null;statusText(usageText()+(r.ok?r.count+' tile'+(r.count===1?'':'s')+' · $'+r.cost.toLocaleString('en-US')+' · '+currentPathHint():r.reason+' · '+currentPathHint()),!r.ok);
 }
 function previewBuilding(){
  const t=target(lastPointer,mobilePreview()?mobileTile||tileAt(lastPointer):tileAt(lastPointer));
  const i=M.items[selected];
  if(!t){statusText(i.name+' · $'+i.cost.toLocaleString('en-US')+(mobilePreview()?' · Drag anywhere to position · Place to build':i.ports?' · Blue IN / orange OUT':i.cat==='shops'?' · Move near paving to snap':i.cat==='scenery'?' · Hold and drag a row · Release to build':' · Tap grass to build')+(!phone.matches&&M.wheelRotates(selected)?' · Middle-drag rotates · Scroll zooms':''));return}
  const r=M.check(state,selected,t.x,t.z,t.rot,occupied);
  const paving=M.usesFrontage(selected)&&M.shopPaving(state,t,occupied);
  ghost={ok:r.ok,f:M.footprint(selected,t.x,t.z,t.rot),ports:i.ports?M.ports(selected,t.x,t.z,t.rot):undefined,shop:paving?M.shopFront(t):null,facing:M.placementFacing(selected,M.footprint(selected,t.x,t.z,t.rot),t.rot),rot:t.rot};
  if(scenerySeed!==null&&r.ok&&M.sceneryRandomizable(selected)){ghost.preview=variedScenery({id:selected,x:t.x,z:t.z,rot:t.rot});ghost.facing=null}
  statusText(i.name+' · $'+i.cost.toLocaleString('en-US')+' · '+(r.ok&&paving?(i.walkIn?'Door faces the path':'Counter faces the path'):r.reason)+(i.ports?' · Blue IN / orange OUT':i.cat==='scenery'?' · Hold and drag a row':'')+(!phone.matches&&M.wheelRotates(selected)?' · Middle-drag rotates · Scroll zooms':''),!r.ok);
 }
 function commitSceneryLine(start,end){return placementEvent('sceneryRow',()=>commitSceneryLineImpl(start,end))}
 function commitSceneryLineImpl(start,end){
  const id=selected,r=placementStage('commit',()=>ParkSceneryLine.place(M,state,id,start,end,rotation));
  if(!r.ok){updateGhost();invalidate();toast(r.reason);return}
  const now=performance.now();
  r.builds.forEach((b,i)=>{variedScenery(b);growthFX.add(b,M.items[id],now,settings.pathMotion,i*ParkSceneryLine.STAGGER)});
  rebuild(ParkPlacementChanges.scenery(M.items[id]));toast('Built '+r.count+' × '+M.items[id].name+' · $'+r.cost.toLocaleString('en-US'));
 }
 function build(p,touch=false,tile=tileAt(p)){
  lastPointer=p;
  if(patrolDraft){pickPatrolPoint(p);return}
  const tool=currentTool();
  if(tool)tool.commit?.(p,touch,tile);
  else if(tile)inspectAt(p);
 }
 function commitDemolition(p,touch,tile){
  if(tile)requestDemolition([demolitionTarget(p)].filter(Boolean),false);
 }
 function commitBuilding(p,touch,tile){return placementEvent('building',()=>commitBuildingImpl(p,touch,tile))}
 function commitBuildingImpl(p,touch,tile){
  const t=target(p,tile);if(!t)return;
  const item=M.items[selected],r=placementStage('commit',()=>M.place(state,selected,t.x,t.z,t.rot));
  if(!r.ok){updateGhost();invalidate();toast(r.reason);return}
  // End single-building placement, but preserve the catalogue and its group.
  // clearTool restores the existing footer without rebuilding or closing its cards.
  if(item.cat!=='scenery')clearTool();
  else if(scenerySeed!==null)M.setSceneryVariation(r.build,M.sceneryVariation(selected,scenerySeed,r.build.x,r.build.z));
  growthFX.add(r.build,item,performance.now(),settings.pathMotion);
  rebuild(ParkPlacementChanges.scenery(item));
  const message=item.name+(M.constructing(r.build)?' construction started':' built');
  const next=item.track?' · Tap the track marker to build the circuit':
   item.ports?.some(p=>p.role==='entrance')?' · Tap the entrance marker to build a queue':'';
  toast(message+next);
 }
 function demolitionTarget(p){
  if(!p)return null;
  const structure=S.hitStructure(p.x,p.y,state.builds);
  if(structure)return structure;
  const t=tileAt(p),n=t?M.removalIndex(state,t.x,t.z,occupied):undefined;
  return n===undefined?null:state.builds[n];
 }
 function demolitionSafety(plan){
  if(!plan.ok)return plan.reason;
  if(plan.removed.some(b=>crew.protects(b))||plan.removed.some(b=>M.publicPath(b.id))&&crew.protectsAccess(plan.builds))return 'Staff are using this building or need its access path';
  if(!visitors.canRemoveBatch(state.builds,plan.removed))return 'Guests are using these objects or need the selected paths to reach the exit';
  return '';
 }
 function applyDemolition(plan){
  const reason=demolitionSafety(plan);if(reason){toast(reason);return false}
  if(selectedStructure&&plan.removed.includes(selectedStructure))closeStructure();
  state.builds=plan.builds;pathFX.clear();fx=null;growthFX.clear();growthFrame=null;lastPointer=null;rebuild();
  toast('Removed '+plan.paths+' path tiles and '+plan.objects+' objects · No refund');return true;
 }
 function requestDemolition(objects,area){
  const plan=M.demolitionPlan(state,objects),reason=demolitionSafety(plan);
  if(reason){toast(reason);updateGhost();invalidate();return}
  if(!area&&plan.objects===0&&plan.paths===1){applyDemolition(plan);return}
  pendingDemolition={objects:objects.slice(),area};
  $('demolition-title').textContent=area?'Demolish selected area?':'Demolish '+M.items[objects[0].id].name+'?';
  $('demolition-summary').textContent=plan.objects+' buildings / scenery · '+plan.paths+' path tiles'+(plan.attached?' (including '+plan.attached+' attached queue tiles)':'');
  $('demolition-detail').textContent='Entire intersected objects and attached ride queues will be removed. There is no refund. This cannot be undone.';
  demolitionDialog.showModal();$('demolition-cancel').focus();invalidate();
 }
 $('demolition-cancel').onclick=()=>demolitionDialog.close();
 $('demolition-confirm').onclick=()=>{if(!pendingDemolition)return;const plan=M.demolitionPlan(state,pendingDemolition.objects);if(applyDemolition(plan))demolitionDialog.close();else demolitionDialog.close()};
 demolitionDialog.addEventListener('close',()=>{pendingDemolition=null;lastPointer=null;updateGhost();invalidate()});
 function commitPath(start,end){return placementEvent(isQueue()?'queue':'path',()=>commitPathImpl(start,end))}
 function commitPathImpl(start,end){if(!start||!end||!isPath())return;const queue=isQueue();if(queue){const preview=pathPlan(start,end);if(!preview.ok){toast(preview.reason);updateGhost();invalidate();return}}const r=placementStage('commit',()=>queue?M.placeQueue(state,start,end):M.placePaths(state,selected,start,end));if(!r.ok){toast(r.reason);updateGhost();invalidate();return}pathFX.add(r.tiles,performance.now(),settings.pathMotion);rebuild(queue?'queue':'path');toast((queue?'Laid queue · ':'Laid ')+r.count+' tile'+(r.count===1?'':'s')+' · $'+r.cost.toLocaleString('en-US')+(queue&&r.reason==='Connect to public path'?' · Connected':''));return r}
 function commitLand(start,end,drag){
  if(!end&&!drag?.plots)return;
  extendLandStroke(drag,end);
  const plan=drag?.plots?M.buyLandBrush(state,drag.plots.values()):M.buyLand(state,start,end);
  if(!plan.ok){toast(plan.reason);updateGhost();invalidate();return}
  lastPointer=null;rebuild();
  toast('Bought '+plan.plots.length+' plot'+(plan.plots.length===1?'':'s')+' · $'+plan.cost.toLocaleString('en-US'));
 }
 function clearRideMarkers(){for(const marker of rideMarkers.values())marker.remove();rideMarkers.clear()}
 function constructionETA(stage){
  return state.speed===0?'Paused':Math.ceil(stage.remaining/(2*state.speed))+'s';
 }
 function paintRideMarkers(){
  if(!inPark||!S.available){clearRideMarkers();return}
  const bounds=canvas.getBoundingClientRect(),visible=new Set();
  function marker(key,x,y,z,label,eta='',handle=false,trackOwner=null){
   const p=S.project(x,y,z);
   if(!p||p.x<bounds.left+12||p.x>bounds.right-12||p.y<bounds.top+22||p.y>bounds.bottom-10)return;
   visible.add(key);let node=rideMarkers.get(key);
   if(!node){
    node=document.createElement(trackOwner?'button':'span');
    if(trackOwner){node.type='button';node.className='ride-world-marker track-warning';node.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 3L5 21M17 3L19 21M5 6H19M5 12H19M3 18H21"/></svg>';node.addEventListener('click',()=>resumeTrack(node.trackOwner))}
    else node.className=handle?'ride-world-marker queue-handle':eta?'ride-world-marker construction-marker':'ride-world-marker access-warning';
    node.markerLabel=label;node.title=label;node.setAttribute('aria-label',label);
    $('ride-world-markers').append(node);rideMarkers.set(key,node);
   }
   if(trackOwner)node.trackOwner=trackOwner;
   if(node.markerLabel!==label){node.markerLabel=label;node.title=label;node.setAttribute('aria-label',label)}
   const text=handle?'↔':eta||'!';
   if(!trackOwner&&node.textContent!==text)node.textContent=text;
   node.style.transform='translate('+Math.round(p.x)+'px,'+Math.round(p.y)+'px) translate(-50%,'+(handle?'-50%':'-100%')+')';
  }
  const handles=isQueue()&&(phone.matches||touchUI.matches)?queueHandles().filter(q=>!queueBusy(q)):[];
  const handleOwners=new Set(handles.map(q=>M.ownerKey(q.ride)));
  for(const q of handles){const t=q.tail;marker(M.ownerKey(q.ride)+':touch-handle',(t.x+.5)*M.TILE,.2,(t.z+.5)*M.TILE,'Drag here to build queue','',true)}
  for(const r of visitors.rides.rides.values()){
   for(const p of r.warnings){
    if(p.kind==='track'){
     if(trackEdit!==r.build)marker(r.id+':track',(p.x+.5)*2,.85,(p.z+.5)*2,'Continue custom track · Click or tap to edit','',false,r.build);
    }else if(!handleOwners.has(r.id)||!['entrance','queue'].includes(p.kind))marker(r.id+':'+p.kind,(p.x+.5)*2,1.15,(p.z+.5)*2,p.label+' · Click or tap to select '+(p.kind==='exit'?'plaza paving':'queue paving'));
   }
  }
  for(const b of crew.retrofitBuildings()){
   const info=crew.retrofitInfo(b),port=M.buildingPorts(b).find(p=>p.role==='entrance');
   if(info&&port)marker(M.ownerKey(b)+':retrofit',(port.x+.5)*M.TILE,1.65,(port.z+.5)*M.TILE,info.status,info.progress+'%');
  }
  for(const b of buildingProjects){const stage=M.constructionStatus(b,state.minutes);if(!stage)continue;const f=M.footprint(b.id,b.x,b.z,b.rot),item=M.items[b.id];marker(M.ownerKey(b)+':build',(f.x+f.w/2)*2,Math.max(3.1,(item.height||3.2)+.5),(f.z+f.h/2)*2,item.name+' construction time remaining',constructionETA(stage))}
  for(const [key,node] of rideMarkers)if(!visible.has(key)){node.remove();rideMarkers.delete(key)}
 }
 // Thought history is independent of visible DOM nodes: panning away or
 // exceeding the bubble cap never retriggers an unchanged thought.
 const thoughtBubbles=ParkThoughtBubbles.create({document,host:$('guest-thoughts'),canvas,projector:rect=>S.projector(rect)});
 function clearThoughts(){thoughtBubbles.clear()}
 function paintThoughts(now,prof){
  if(!inPark||!S.available){clearThoughts();return}
  thoughtBubbles.paint({now,guests:visitors.guests,display:settings.thoughtDisplay,selected:selectedGuest,max:phone.matches?12:24,motion:settings.motion&&!reduced,thoughtInfo:visitors.thoughtInfo,prof});
 }
 function inspectAt(p){
  let nearest=null,best=24;
  for(const g of worldPeople()){if((g.stage==='shopInside'&&g.shopSeat==null)||g.stage==='staffResting'||g.hidden)continue;const q=S.project(g.x,(g.y||0)+1*g.scale,g.z);if(!q)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<best){best=d;nearest=g}}
  if(nearest?.role){selectStaff(nearest);return}
  closeStaff();
  if(!nearest||nearest.stage==='riding'){closeGuest();inspectStructure(p);return}
  if(selectedStructure)closeStructure();
  selectedGuest=nearest.id;$('visitor-inspector').hidden=false;layoutGuestCard();paintGuestDetail();invalidate();
 }
 const visitorExperiences=ParkVisitorExperienceList.create($('visitor-experience-list'),document);
 function paintGuestDetail(){
  const g=visitors.guests.find(x=>x.id===selectedGuest);if(!g){if(selectedGuest!==null)closeGuest();return}
  walkingPOV?.paint('guest',g);
  $('visitor-name').textContent=g.name+' · '+g.age+' years';
  $('visitor-profile').textContent=g.ageGroup+' · '+(g.gender==='male'?'Male':'Female')+' · '+g.accessibility;
  const thought=visitors.thoughtInfo(g.thought)??V.thoughts.curious;
  $('visitor-thought').textContent=thought.icon+'  '+thought.label;
  $('visitor-destination').textContent=visitors.destinationRoute(g).label;
  visitorExperiences.paint(g);
  for(const [id,value] of [['hunger',g.hunger],['thirst',g.thirst],['toilet',g.toilet],['stamina',g.stamina],['mood',g.mood],['boredom',g.boredom]]){const n=Math.round(value);$('need-'+id).value=n;$('value-'+id).textContent=n+'%'}
 }
 function layoutGuestCard(){
  const card=selectedStaff?$('staff-inspector'):$('visitor-inspector');if(!card||card.hidden||!inPark)return;
  const bottom=document.querySelector('.bottom').getBoundingClientRect().top-8;
  const top=document.querySelector('.clock').getBoundingClientRect().bottom+6;
  card.style.bottom=Math.max(8,window.innerHeight-bottom)+'px';
  card.style.maxHeight=Math.max(64,bottom-top)+'px';
 }
 function worldPeople(){return crew.workers.length?visitors.guests.concat(crew.workers):visitors.guests}
 function closeStaff(){
  selectedStaff=null;patrolDraft=null;
  for(const id of ['staff-inspector','staff-marker','patrol-a','patrol-b'])$(id).hidden=true;
  invalidate();
 }
 function selectStaff(worker){
  closeGuest();closeStructure();selectedStaff=worker;patrolDraft=null;
  $('staff-inspector').hidden=false;layoutGuestCard();paintStaff();invalidate();
 }
 function paintStaff(){
  const worker=selectedStaff;if(!worker)return;
  walkingPOV?.paint('staff',worker);
  $('staff-name').textContent=worker.name+' · '+worker.age;
  $('staff-profile').textContent=worker.role+' · '+worker.stars+'/5 stars · '+ParkStaff.walkingPace(worker).toFixed(2)+' units/s';
  $('staff-wage').textContent='$'+M.staffDailyWage(worker.record.id,worker.stars)+'/park day'+(worker.payrollPaused?' · Payroll paused':'');
  $('staff-needs').textContent='Hunger '+Math.round(worker.hunger)+'% · Happiness '+Math.round(worker.mood)+'% · Stamina '+Math.round(worker.stamina)+'%';
  $('staff-task').textContent=patrolDraft?(patrolDraft.first===null?'Tap the first patrol point on a path':'Tap the second patrol point on a connected path'):
   ParkStaff.activity(worker);
  $('staff-patrol').textContent=patrolDraft?'Cancel patrol setup':'Set patrol';
  $('staff-clear-patrol').hidden=!worker.record.patrol||!!patrolDraft;
 }
 function placeStaffMarker(id,x,z){
  const el=$(id),rect=canvas.getBoundingClientRect();
  const p=x===undefined||!S.available?null:S.project(x,.12,z);
  el.hidden=!p||p.x<rect.left||p.x>rect.right||p.y<rect.top||p.y>rect.bottom;
  if(!el.hidden){el.style.left=p.x+'px';el.style.top=p.y+'px';}
 }
 function paintStaffMarkers(){
  const worker=selectedStaff;
  if(!worker||worker.hidden){for(const id of ['staff-marker','patrol-a','patrol-b'])$(id).hidden=true;return}
  const location=ParkStaff.location(worker);
  placeStaffMarker('staff-marker',location?.x,location?.z);
  const points=patrolDraft?[patrolDraft.first]:worker.record.patrol;
  for(const [i,id] of ['patrol-a','patrol-b'].entries()){
   const key=points?.[i],p=key!=null&&visitors.network.paths.has(key)?V.center(key):null;
   placeStaffMarker(id,p?.x,p?.z);
  }
 }
 function pickPatrolPoint(p){
  const t=tileAt(p),key=t&&M.inside(t.x,t.z)?M.tileKey(t):null;
  if(key===null||!visitors.network.paths.has(key)){toast('Pick a public path tile');return}
  if(patrolDraft.first===null)patrolDraft.first=key;
  else if(crew.setPatrol(selectedStaff,[patrolDraft.first,key]))patrolDraft=null;
  else toast('Choose a different path tile connected to this employee and the first point');
  paintStaff();invalidate();
 }
 // Recruitment tabs and applicant pools are supplied by the shared role catalogue.
 const recruitmentRoles=Object.values(M.staffRoles);
 const defaultRecruitmentRole=recruitmentRoles.find(role=>role.recruitable).id;
 let recruitmentRole=defaultRecruitmentRole;
 function recruitmentElement(tag,cls,value){
  const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=value;return el;
 }
 function recruitmentPortrait(id){
  const candidate=M.staffCandidates[id],uniform=M.staffRoleFor(id).uniform;
  const p={...candidate.portrait,skin:candidate.skin,shirt:candidate.portrait.shirt??uniform.portrait??uniform.shirt};
  const el=recruitmentElement('div','recruitment-portrait');
  el.setAttribute('aria-hidden','true');
  const back=p.style==='long'?'<path d="M24 46Q19 12 48 10Q78 10 73 47L79 77H19Z" fill="'+p.hair+'"/>':'';
  const hair=p.style==='long'?'<path d="M26 43Q19 17 42 12Q68 5 73 34L66 43Q62 24 48 23Q36 37 26 43Z" />':p.style==='curl'?'<path d="M24 39Q16 30 25 21Q23 11 37 12Q43 3 54 12Q68 7 72 20Q83 24 72 39L66 31Q52 38 40 24L30 39Z"/>':'<path d="M25 39Q18 21 32 14Q53 3 70 17Q80 27 71 39L65 30Q47 32 36 23L29 39Z"/>';
  const glasses=p.glasses?'<g fill="none" stroke="#394755" stroke-width="1.8"><rect x="30" y="40" width="15" height="10" rx="3"/><rect x="51" y="40" width="15" height="10" rx="3"/><path d="M45 44H51"/></g>':'';
  el.innerHTML='<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" focusable="false"><rect width="96" height="96" rx="16" fill="'+p.bg+'"/><circle cx="48" cy="40" r="33" fill="#ffffff" opacity=".07"/>'+back+'<path d="M8 96Q10 77 30 70L39 66H57L66 70Q86 77 88 96Z" fill="'+p.shirt+'"/><path d="M38 59V72L48 79L58 72V59" fill="'+p.skin+'"/><path d="M28 44Q21 36 23 49Q25 55 30 54M68 44Q75 36 73 49Q71 55 66 54" fill="'+p.skin+'"/><path d="M28 31Q29 17 48 17Q67 17 68 31L67 51Q63 68 48 69Q33 68 29 51Z" fill="'+p.light+'"/><g fill="'+p.hair+'">'+hair+'<path d="M33 39Q39 35 44 39L43 40Q38 38 33 41ZM52 39Q58 35 63 39L63 41Q58 38 53 40Z"/></g><g fill="#25313c"><ellipse cx="39" cy="44" rx="2.2" ry="2.7"/><ellipse cx="57" cy="44" rx="2.2" ry="2.7"/></g><path d="M48 45L46 53H50" fill="none" stroke="'+p.skin+'" stroke-width="1.6" stroke-linecap="round"/><path d="M41 58Q48 62 55 58" fill="none" stroke="#7e4943" stroke-width="1.7" stroke-linecap="round"/>'+glasses+'<path d="M30 70L48 79L39 87L29 73M66 70L48 79L57 87L67 73" fill="#d4e7e8" opacity=".8"/><rect x="65" y="83" width="12" height="7" rx="2" fill="#c3dfeb" opacity=".8"/></svg>';
  return el;
 }
 function setRecruitmentRole(id,focus=false){
  if(!recruitmentRoles.some(role=>role.id===id))return;
  recruitmentRole=id;
  for(const tab of $('recruitment-tabs').children){
   const active=tab.dataset.role===id;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;
   if(active&&focus){tab.focus();tab.scrollIntoView({block:'nearest',inline:'nearest'});}
  }
  $('recruitment-panel').setAttribute('aria-labelledby','recruitment-tab-'+id);
  $('recruitment-status').textContent='';
  paintRecruitment();
 }
 function initRecruitmentTabs(){
  const tabs=$('recruitment-tabs');
  for(const role of recruitmentRoles){
   const tab=recruitmentElement('button','recruitment-tab');tab.type='button';tab.id='recruitment-tab-'+role.id;tab.dataset.role=role.id;
   tab.setAttribute('role','tab');tab.setAttribute('aria-controls','recruitment-panel');tab.setAttribute('aria-selected','false');tab.tabIndex=-1;
   const icon=recruitmentElement('span','recruitment-role-icon',role.icon);icon.setAttribute('aria-hidden','true');
   tab.append(icon,recruitmentElement('span','',role.name));
   tab.addEventListener('click',()=>setRecruitmentRole(role.id));tabs.append(tab);
  }
  tabs.addEventListener('keydown',event=>{
   const i=recruitmentRoles.findIndex(role=>role.id===recruitmentRole),n=recruitmentRoles.length;
   const next=event.key==='ArrowRight'?(i+1)%n:event.key==='ArrowLeft'?(i+n-1)%n:event.key==='Home'?0:event.key==='End'?n-1:-1;
   if(next<0)return;event.preventDefault();setRecruitmentRole(recruitmentRoles[next].id,true);
  });
 }
 function openRecruitment(){
  if(!M.items[selectedStructure?.id]?.recruitment||M.constructing(selectedStructure))return;
  if(!$('recruitment-tabs').children.length)initRecruitmentTabs();
  setRecruitmentRole(defaultRecruitmentRole);
  if(!recruitmentDialog.open)recruitmentDialog.showModal();
  invalidate();
 }
 function paintRecruitment(){
  const role=recruitmentRoles.find(r=>r.id===recruitmentRole);
  const list=$('recruitment-list');list.replaceChildren();
  const candidates=M.staffApplicants(role.id);
  const available=candidates.filter(([id])=>!crew.workers.some(worker=>worker.record.id===id)).length;
  $('recruitment-role-title').textContent=role.name+' applicants';
  $('recruitment-role-description').textContent=role.description+(role.qualification?' '+role.qualification:'');
  $('recruitment-available').textContent=role.recruitable?available+' available':'Coming soon';
  $('recruitment-budget').textContent='$'+Math.floor(state.cash).toLocaleString('en-US');
  list.classList.toggle('recruitment-unavailable',!role.recruitable);
  if(!role.recruitable){
   const empty=recruitmentElement('div','recruitment-empty'),icon=recruitmentElement('span','recruitment-empty-icon',role.icon);
   icon.setAttribute('aria-hidden','true');
   empty.append(icon,recruitmentElement('h4','',role.name+' recruitment is coming soon'),recruitmentElement('p','','This role will become available in a future staff update.'));list.append(empty);return;
  }
  for(const [id,candidate] of candidates){
   const card=recruitmentElement('article','recruitment-applicant'),header=recruitmentElement('div','recruitment-applicant-head'),identity=recruitmentElement('div','recruitment-identity');
   const name=recruitmentElement('h4','',candidate.name),age=recruitmentElement('p','',candidate.age+' years old · '+role.name);
   identity.append(name,age);header.append(recruitmentPortrait(id),identity);
   const rating=recruitmentElement('div','recruitment-rating');
   const stars=recruitmentElement('span','recruitment-stars','★'.repeat(candidate.stars)+'☆'.repeat(5-candidate.stars));stars.setAttribute('aria-hidden','true');
   rating.append(stars,recruitmentElement('span','',candidate.stars+'/5 skill'));
   const stats=recruitmentElement('dl','recruitment-stats');
   for(const [label,value] of [['Daily wage','$'+M.staffDailyWage(id)+'/park day'],['Walking pace',candidate.pace+' units/s'],['Hunger',candidate.hunger+'%'],['Condition','Rested']]){
    stats.append(recruitmentElement('dt','',label),recruitmentElement('dd','',value));
   }
   const hired=crew.workers.some(worker=>worker.record.id===id);
   const button=recruitmentElement('button','primary recruitment-hire',hired?'Already hired':state.cash<candidate.cost?'Need $'+candidate.cost:'Hire · $'+candidate.cost);
   button.type='button';button.disabled=hired||state.cash<candidate.cost;
   button.setAttribute('aria-label',hired?candidate.name+' already hired':state.cash<candidate.cost?'Not enough cash to hire '+candidate.name:'Hire '+candidate.name+' for $'+candidate.cost);
   button.addEventListener('click',()=>{
    const result=crew.hire(selectedStructure,id);
    $('recruitment-status').textContent=result.ok?candidate.name+' hired. Daily wage $'+M.staffDailyWage(id)+'. Start the clock to see them walk.':result.reason;
    if(result.ok){paintClock();paintRecruitment();paintStaffRoster();invalidate();$('recruitment-close').focus();}
   });
   if(hired)card.classList.add('recruitment-hired');
   card.append(header,rating,stats,button);list.append(card);
  }
 }
 function closeGuest(){
  selectedGuest=null;$('visitor-inspector').hidden=true;$('guest-route').setAttribute('hidden','');invalidate();
 }
 // Single pointer-transparent overlay, projected with the 3D camera.
 function paintGuestRoute(now,run){
  const svg=$('guest-route'),g=visitors.guests.find(v=>v.id===selectedGuest);
  if(!inPark||!g){svg.setAttribute('hidden','');if(selectedGuest!==null)closeGuest();return}
  const route=visitors.destinationRoute(g),rect=canvas.getBoundingClientRect();
  const pts=route.points.map(p=>{const q=S.project(p.x,.20,p.z);return {x:q.x-rect.left,y:q.y-rect.top}}).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
  if(!pts.length||!rect.width||!rect.height){svg.setAttribute('hidden','');return}
  svg.removeAttribute('hidden');svg.style.left=rect.left+'px';svg.style.top=rect.top+'px';svg.style.width=rect.width+'px';svg.style.height=rect.height+'px';svg.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);
  const fmt=n=>n.toFixed(1),xy=p=>fmt(p.x)+' '+fmt(p.y);
  const line='M '+pts.map(xy).join(' L '),motion=run&&settings.motion&&!reduced;
  $('guest-route-line').setAttribute('d',line);$('guest-route-shadow').setAttribute('d',line);
  $('guest-route-line').style.opacity=motion?String(.72+.23*Math.sin(now*.005)):'0.9';
  const marker=$('guest-route-end'),end=pts.at(-1);
  marker.setAttribute('cx',fmt(end.x));marker.setAttribute('cy',fmt(end.y));marker.style.display=pts.length>1?'':'none';
  $('guest-route-start').setAttribute('cx',fmt(pts[0].x));$('guest-route-start').setAttribute('cy',fmt(pts[0].y));
  const lengths=pts.slice(1).map((p,i)=>Math.hypot(p.x-pts[i].x,p.y-pts[i].y)),total=lengths.reduce((a,b)=>a+b,0),spacing=Math.max(24,total/160),phase=motion?(now*.035)%spacing:spacing/2;
  let arrows='',offset=phase,base=0;
  for(let i=0;i<lengths.length;i++){
   const len=lengths[i],a=pts[i],b=pts[i+1];if(len<.001)continue;
   const ux=(b.x-a.x)/len,uy=(b.y-a.y)/len;
   while(offset<=base+len){
    const d=offset-base,x=a.x+ux*d,y=a.y+uy*d;
    if(x>=-8&&y>=-8&&x<=rect.width+8&&y<=rect.height+8){
     const q={x:x-ux*5-uy*3,y:y-uy*5+ux*3},r={x:x-ux*5+uy*3,y:y-uy*5-ux*3};
     arrows+='M '+xy(q)+' L '+xy({x,y})+' L '+xy(r)+' ';
    }
    offset+=spacing;
   }
   base+=len;
  }
  $('guest-route-arrows').setAttribute('d',arrows);
 }
 function closeStructure(){
  selectedStructure=null;structureInspector.reset();$('structure-panel').hidden=true;document.querySelector('.bottom-tools').hidden=false;document.querySelector('.camera-tools').hidden=false;$('build-status').hidden=false;syncViewport();invalidate();
 }
 function structureAt(p){
  let b=S.hitStructure(p.x,p.y,state.builds);
  if(!b){
   const tile=tileAt(p);
   const ground=tile&&M.inside(tile.x,tile.z)?state.builds[occupied.get(M.tileKey(tile))]:null;
   if(M.items[ground?.id]?.cat==='paths')b=ground;
  }
  return b;
 }
 function inspectStructure(p){
  const b=structureAt(p);
  if(!b){if(selectedStructure)closeStructure();return}
  selectStructure(b);
  if(M.items[b.id]?.recruitment&&!M.constructing(b))openRecruitment();
 }
 function selectStructure(b){
  clearTool();category=null;$('category-panel').hidden=true;selectedStructure=b;$('structure-panel').hidden=false;document.querySelector('.bottom-tools').hidden=true;document.querySelector('.camera-tools').hidden=true;$('build-status').hidden=true;paintStructure(true);syncViewport();invalidate();
 }
 function canEditStructure(b){
  if(crew.protects(b)||M.publicPath(b.id)&&crew.protectsAccess(state.builds.filter(item=>item!==b))){toast('Staff are using this building or need its access path');return false}
  if(visitors.canRemove(state.builds,b))return true;
  const item=M.items[b.id];
  toast(item.ride||b.id==='queue'?'Close the ride and let guests finish before editing it.':
   item.service?'Let customers finish before editing this shop.':'Visitors need this path to reach the exit.');
  return false;
 }
 function beginMove(){
  const b=selectedStructure;if(!b)return;
  const edit=M.prepareStructureEdit(state,b,{move:true});
  if(!edit.ok){toast(edit.reason);return}
  if(!canEditStructure(b))return;
  closeStructure();clearTool();
  moving={build:b,edit,touchTarget:null};
  rotation=b.rot;manualRotation=false;
  $('pan-mode').setAttribute('aria-pressed','false');
  canvas.classList.add('building');syncPlacement();if(mobilePreview())seedMobileTile();updateGhost();invalidate();
 }
 function movePlan(t){return M.structureMovePlan(state,moving.build,t,rotation,moving.edit,manualRotation)}
 function paintMovePreview(){
  const b=moving.build,i=M.items[b.id],tile=(mobilePreview()?mobileTile:null)||tileAt(lastPointer)||moving.touchTarget;
  const reset=i.track?' · Track and queue reset':i.ride?' · Queue resets':'';
  if(!tile){statusText('Move '+i.name+reset);return}
  const plan=movePlan(tile);
  ghost={ok:plan.ok,f:plan.f,preview:plan.build,paving:plan.paving,sceneryBase:plan.sceneryBase,
   ports:plan.ok?M.buildingPorts(plan.build):null,rot:plan.build?.rot??plan.rot??rotation,
   facing:M.placementFacing(plan.build?.id??b.id,plan.f,plan.build?.rot??plan.rot??rotation)};
  const place=mobilePreview()?'Tap Place to move':moving.touchTarget?'Tap the same tile to place':phone.matches?'Tap to preview':'Click to place';
  statusText((plan.ok?place+reset:plan.reason)+(!phone.matches&&M.wheelRotates(b.id)?' · Middle-drag rotates · Scroll zooms':''),!plan.ok);
 }
 function commitMove(p,touch,tile=tileAt(p)){if(!tile)return;
  const plan=movePlan(tile),previous=moving.touchTarget;
  if(touch&&(!previous||previous.x!==tile.x||previous.z!==tile.z)){
   moving.touchTarget=tile;updateGhost();invalidate();return;
  }
  if(!plan.ok){toast(plan.reason);updateGhost();invalidate();return}
  if(!canEditStructure(moving.build))return;
  const b=plan.build,i=M.items[b.id];
  if(i.recruitment)for(const record of state.staff||[])if(record.home===M.ownerKey(moving.build))record.home=M.ownerKey(b);
  state.builds=plan.builds;pathFX.clear();fx=null;growthFX.clear();growthFrame=null;clearTool();rebuild();
  if(i.track){beginTrack(b);toast(i.name+' moved · Draw a new circuit and queue');return}
  selectStructure(b);
  toast(i.name+' moved'+(i.ride?' · Build a new queue':''));
 }
 function trashStructure(){if(selectedStructure)requestDemolition([selectedStructure],false)}
 const structureInspector=ParkStructureInspector.create({
  document,model:M,carnival:ParkCarnival,getBuilding:()=>selectedStructure,
  getRuntime:()=>({state,visitors,crew}),preview:S.preview,constructionETA,
  actions:{invalidate,openResearch,openUpgradeResearch,installUpgrade,refreshOperatingStatistics,paintClock,paintStaff,openRecruitment,openStaffRoster,beginTrack}
 });
 function installUpgrade(b,id){
  const result=crew.requestRetrofit(b,id);
  if(!result.ok){toast(result.reason);return}
  refreshOperatingStatistics();paintClock();paintStructure();invalidate();
 }
 function onRetrofitComplete(b,design){
  if(design.effects.visuals.length)revision++;
  refreshOperatingStatistics();paintStructure();invalidate();
  toast(M.items[b.id].name+' retrofit complete');
 }
 function paintStructure(force=false){structureInspector.paint(force);}
 $('structure-close').onclick=closeStructure;
 $('structure-move').onclick=beginMove;
 $('structure-trash').onclick=trashStructure;
 $('track-undo').onclick=()=>currentTool()?.undo?.();
 $('land-mode').onclick=()=>{if(!isLand())return;pathDrag=null;landMode=landMode==='rectangle'?'brush':'rectangle';landModeUI();lastPointer=null;updateGhost();invalidate()};
 function setGraphicsDependency(id,supported,enabled){
  const row=$(id);
  row.hidden=!supported;
  row.classList.toggle('setting-inactive',!enabled);
  for(const control of row.querySelectorAll('input,select,button'))control.disabled=!supported||!enabled;
 }
 function syncGraphicsControls(){
  const support=S.graphicsSupport;
  $('shadow-setting').hidden=!support.shadows;
  $('ground-detail-setting').hidden=!support.ground;
  $('reflections-setting').hidden=!support.reflections;
  setGraphicsDependency('reflection-strength-setting',support.reflections,!!settings.reflections);
  $('contact-setting').hidden=!support.contact;
  setGraphicsDependency('contact-strength-setting',support.contact,!!settings.contactOcclusion);
  $('reflection-strength-value').textContent=Math.round(settings.reflectionStrength*100)+'%';
  $('contact-strength-value').textContent=Math.round(settings.contactStrength*100)+'%';
  $('sunlight-setting').hidden=!support.sunlight;
  setGraphicsDependency('sunlight-controls',support.sunlight,settings.directionalSunlight);
  setGraphicsDependency('sun-bearing-setting',support.sunlight||support.shadows,!!(support.sunlight&&settings.directionalSunlight||support.shadows&&settings.dynamicShadows));
  for(const [name,field] of Object.entries(graphicsFields)){
   if(field.type==='checkbox')field.checked=settings[name];
   else field.value=String(settings[name]);
  }
  $('sun-intensity-value').textContent=Math.round(settings.sunIntensity*100)+'%';
  $('ambient-fill-value').textContent=Math.round(settings.ambientFill*100)+'%';
  $('sun-bearing-value').textContent=settings.sunBearing+'°';
  const usable=name=>{
   const preset=M.graphicsPreset(name,phone.matches);
   return (!preset.directionalSunlight||support.sunlight)&&(!preset.dynamicShadows||support.shadows)&&
    (!preset.reflections||support.reflections)&&(!preset.contactOcclusion||support.contact)&&(!preset.groundDetail||support.ground);
  };
  for(const option of graphicsPreset.options)if(option.value!=='custom')option.hidden=!usable(option.value);
  graphicsPreset.value=[...new Set([settings.graphicsPresetId,'classic','performance','balanced','enhanced'])].find(name=>{
   const preset=M.graphicsPreset(name,phone.matches);
   return usable(name)&&Object.keys(graphicsFields).every(key=>settings[key]===preset[key]);
  })??'custom';
 }
 const settingsTabs=ParkGuide.tabs(settingsDialog),guideTabs=ParkGuide.tabs(guideDialog);
 const researchDialog=$('research-dialog'),researchView=ParkResearchView.create(ParkProgressionDefinitions,M);
 const researchPanel=ParkResearchPanel.create({
  dialog:researchDialog,model:M,view:researchView,thumbnails:sceneryThumbs,
  tabs:ParkGuide.tabs(researchDialog),getPark:()=>state,
  readWork(){
   const capacity=state.builds.reduce((total,b)=>{
    const info=M.items[b.id].researchPosts&&crew.researchInfo(b);
    return total+(info?.status==='Operational'?info.capacity:0);
   },0);
   const team=[0,0,0,0,0];
   for(const worker of crew.researchWorkers())team[worker.stars-1]++;
   return parkResearch.snapshot(team,capacity,state.speed===0);
  },
  onOpen:()=>researchNotice.syncHost(),
  fundingOptions:ParkResearchWork.funding,setFunding:id=>{parkResearch.setFunding(id);invalidate();},
  showMilestones:root=>ParkMilestoneView.render(root,parkStatistics,parkMilestones,ParkStatistics.metrics),
  onChange:result=>{
   syncResearchProgress();
   if(result?.ok){paintClock();toast('Blueprint acquired · '+ParkResearchDefinitions.technologies[result.id].title);invalidate()}
  }
 });
 const researchUnread=ParkResearchPanel.createUnread({getPark:()=>state,paint(count){
  const badge=$('research-unread'),toggle=$('research-toggle');badge.hidden=!count;badge.textContent=count>99?'99+':String(count);
  toggle.setAttribute('aria-label',count?'Research · '+count+' unread discoveries':'Research');
 }});
 function markDiscoveriesViewed(){if(researchDialog.open&&$('research-tab-discoveries').getAttribute('aria-selected')==='true')researchUnread.viewed();}
 researchDialog.addEventListener('click',markDiscoveriesViewed);
 researchDialog.addEventListener('keydown',markDiscoveriesViewed);
 const researchNotice=ParkResearchPanel.createNotice({root:$('research-notice'),dialog:researchDialog,thumbnails:sceneryThumbs,
  getRow:id=>researchView.snapshot(state).rows.find(row=>row.id===id),motion:()=>settings.motion&&!reduced,
  onReveal:id=>{audio.enqueueUI({id:'research:'+id,sound:'research_discovery'},performance.now());invalidate();},
  openDiscovery:id=>{researchPanel.openDiscovery(id);markDiscoveriesViewed();invalidate();}});
 researchDialog.addEventListener('close',()=>researchNotice.syncHost());
 let observedProgress;
 function syncResearchProgress(){
  if(observedProgress===state.progression)return;
  observedProgress=state.progression;
  researchPanel.refresh();
  if(!category)return;
  const list=$('catalogue'),scroll=list.scrollTop,focused=document.activeElement;
  const build=focused?.closest('.item-card')?.querySelector('[data-build]')??focused?.closest('[data-build]');
  const id=build?.dataset.build,findFavorite=focused?.classList.contains('item-favorite');
  renderCategory();list.scrollTop=scroll;
  if(id){
   const row=[...list.querySelectorAll('[data-build]')].find(el=>el.dataset.build===id);
   (findFavorite?row?.parentElement.querySelector('.item-favorite'):row)?.focus({preventScroll:true});
  }
 }
 function advanceResearch(minutes){
  const discovered=parkResearch.advance(minutes,crew.researchTeam);
  if(!discovered.length)return;
  for(const id of discovered){researchUnread.add(id);researchNotice.show(id);}
  syncResearchProgress();markDiscoveriesViewed();
 }
 function openResearch(){refreshOperatingStatistics();researchPanel.open();invalidate()}
 function openUpgradeResearch(id){refreshOperatingStatistics();researchPanel.openDiscovery(id);markDiscoveriesViewed();invalidate()}
 $('research-toggle').onclick=openResearch;
 $('research-done').onclick=()=>researchDialog.close();
 let guideBuilt=false,guideCodexProgress;
 function openGuide(){
  if(!guideBuilt){
   ParkGuide.render(guideDialog,M,V);
   guideBuilt=true;
  }
  if(inPark)refreshOperatingStatistics();
  const park=inPark?state:null,progress=park?.progression??null;
  if(guideCodexProgress!==progress){
   ParkAssetCodex.render($('guide-assets'),M,document,sceneryThumbs,{hidden:id=>researchView.assetHidden(park,id)});
   guideCodexProgress=progress;
  }
  ParkAssetCodex.updateRequirements($('guide-assets'),M,rule=>researchView.describe(rule,park),park);
  ParkMilestoneView.render($('guide-milestones'),inPark?parkStatistics:null,parkMilestones,ParkStatistics.metrics);
  guideDialog.showModal();invalidate();
 }
 function openSettings(){
  soundtrack.sync();audioEnabled.checked=audioSettings.enabled;audioVolume.value=String(Math.round(audioSettings.volume*100));
  $('audio-volume-value').textContent=audioVolume.value+'%';motion.checked=settings.motion;menuMotion.checked=settings.menuMotion;
  pathMotion.checked=settings.pathMotion;thoughtDisplay.value=settings.thoughtDisplay;
  syncGraphicsControls();settingsDialog.showModal();invalidate();
 }
 function applySettings(overrides={}){
  const before=settings.thoughtDisplay;
  settings=M.prefs({...settings,motion:motion.checked,menuMotion:menuMotion.checked,pathMotion:pathMotion.checked,thoughtDisplay:thoughtDisplay.value,...overrides},reduced);
  if(before!==settings.thoughtDisplay)clearThoughts();
  if(!M.write(store,M.PREF,settings))toast('Settings applied for this session only');
  syncGraphicsControls();invalidate();
 }
 function mobilePreview(){return (touchUI.matches||touchSeen)&&!patrolDraft&&!!currentTool()?.pinnedTouch?.()}
 function syncMobileControls(){
  const touch=(touchUI.matches||touchSeen)&&placementActive(),preview=mobilePreview();
  document.body.classList.toggle('touch-placement',touch);
  $('mobile-place').hidden=!preview;$('mobile-place').disabled=!mobileTile;
  $('mobile-pan').hidden=!touch;$('mobile-pan').setAttribute('aria-pressed',String(mobilePan));
  $('mobile-pan').textContent=mobilePan?'Move camera ✓':'Move camera';
  if(touch)$('pan-mode').textContent=preview?'Cancel':'Done';
  else if(placementActive())$('pan-mode').textContent=currentTool().doneLabel??'✓ Done';
 }
 function seedMobileTile(){
  if(mobileTile)return;
  if(moving){
   const b=moving.build,f=M.footprint(b.id,b.x,b.z,b.rot);
   mobileTile={x:f.x+Math.floor(f.w/2),z:f.z+Math.floor(f.h/2)};return;
  }
  const r=canvas.getBoundingClientRect();
  mobileTile=tileAt({x:r.left+r.width/2,y:r.top+r.height/2});
 }
 function startMobileDrag(record,p){
  seedMobileTile();
  const start=S.pick(p.x,p.y);
  if(start&&mobileTile)record.previewDrag={start,tile:{...mobileTile}};
 }
 function positionMobile(p,drag){
  if(!drag)return;
  const world=S.pick(p.x,p.y);
  if(!world)return;
  const t={x:drag.tile.x+Math.round((world.x-drag.start.x)/M.TILE),z:drag.tile.z+Math.round((world.z-drag.start.z)/M.TILE)};
  if(mobileTile&&t.x===mobileTile.x&&t.z===mobileTile.z)return;
  mobileTile=t;lastPointer=null;updateGhost();invalidate()
 }
 function resetPointerGesture(){gesture=false;pinchDistance=0;touchLocked=false;canvas.classList.remove('dragging')}
 // Shortest signed twist across the ±π seam.
 function touchTwist(before,after){const a=Math.atan2(before[1].y-before[0].y,before[1].x-before[0].x),b=Math.atan2(after[1].y-after[0].y,after[1].x-after[0].x);return Math.atan2(Math.sin(b-a),Math.cos(b-a))}
 function cameraChange(fn){if(walkingPOV?.active||!inPark||!S.available)return;assetHover.clear();pathDrag=null;fn();updateGhost();invalidate()}
 function rotateBuild(step=1){if(patrolDraft||!currentTool()?.rotate?.())return false;rotation=((ghost?.rot??rotation)+step%4+4)%4;manualRotation=true;updateGhost();invalidate();return true}
 $('staff-close').onclick=closeStaff;
 $('staff-patrol').onclick=()=>{if(selectedStaff){patrolDraft=patrolDraft?null:{first:null};paintStaff();invalidate();}};
 $('staff-clear-patrol').onclick=()=>{if(selectedStaff){delete selectedStaff.record.patrol;selectedStaff.routes=null;paintStaff();invalidate();}};
 $('recruitment-close').onclick=()=>recruitmentDialog.close();
 $('visitor-close').addEventListener('click',closeGuest);
 const walkingPOV=typeof ParkWalkingPOV==='undefined'?null:ParkWalkingPOV.connect({
  sources:{
   guest:{button:$('visitor-pov'),selected:()=>visitors.guests.find(g=>g.id===selectedGuest),
    find:id=>visitors.guests.find(g=>g.id===id),interiorLabel:()=> 'Guest is indoors'},
   staff:{button:$('staff-pov'),selected:()=>crew.workers.includes(selectedStaff)?selectedStaff:null,
    find:id=>crew.workers.find(w=>w.id===id),interiorLabel:ParkStaff.activity}
  },
  exitButton:$('walking-pov-exit'),lookButton:$('walking-pov-look'),screen:$('park-screen'),focusFallback:$('return-menu'),
  hud:$('walking-pov-hud'),name:$('walking-pov-name'),activity:$('walking-pov-activity'),scene:S,canvas,land:M.LAND,
  allowed:()=>active()&&!editMode()&&!patrolDraft&&!pointers.size&&!loadDialog.open,
  invalidate,notify:toast,onEnter:()=>{assetHover.clear();showInsight(null)}
 });
 $('new-park').onclick=()=>showPark({...M.defaults(),speed:0});
 $('continue').onclick=openLoad;
 $('save').onclick=()=>openSave();
 $('cancel-save').onclick=()=>saveDialog.close();
 $('cancel-load').onclick=()=>loadDialog.close();
 $('save-form').addEventListener('submit',save);
 $('load-form').addEventListener('submit',e=>{
  e.preventDefault();
  const entry=loadEntries[Number($('saved-map').value)];
  if(!entry)return;
  loadDialog.close();
  showPark(entry.park,entry.legacy?null:entry.name);
 });
 for(const id of ['title-settings','park-settings'])$(id).addEventListener('click',openSettings);
 audioEnabled.addEventListener('change',applyAudioSettings);audioVolume.addEventListener('input',applyAudioSettings);
 for(const [name,field] of Object.entries(graphicsFields)){
  field.addEventListener('input',()=>applySettings({[name]:field.type==='checkbox'?field.checked:+field.value}));
 }
 graphicsPreset.addEventListener('change',()=>applySettings(M.graphicsPreset(graphicsPreset.value,phone.matches)));
 for(const input of [motion,menuMotion,pathMotion,thoughtDisplay])input.addEventListener('change',()=>applySettings());
 $('done-settings').addEventListener('click',()=>{settingsDialog.close();invalidate()});
 $('reset-settings').addEventListener('click',()=>{
  audioEnabled.checked=true;audioVolume.value='55';applyAudioSettings();soundtrack.reset();
  motion.checked=!reduced;menuMotion.checked=!reduced;pathMotion.checked=!reduced;thoughtDisplay.value='always';
  applySettings(M.graphicsPreset('classic',phone.matches));
 });
 // The title menu remains the sole authored release-note source.
 function setPauseUpdates(open){
  const button=$('pause-updates-toggle'),panel=$('pause-updates'),body=$('pause-updates-body');
  if(open){
   const source=document.querySelector('.game-updates .updates-body');
   body.replaceChildren(...Array.from(source.children,node=>node.cloneNode(true)));
   body.scrollTop=0;
  }
  panel.hidden=!open;
  button.setAttribute('aria-expanded',String(open));
  menuDialog.classList.toggle('updates-open',open);
 }
 $('pause-updates-toggle').addEventListener('click',()=>setPauseUpdates($('pause-updates').hidden));
 menuDialog.addEventListener('close',()=>setPauseUpdates(false));
 menuDialog.addEventListener('cancel',event=>{
  if(!$('pause-updates').hidden){event.preventDefault();setPauseUpdates(false);$('pause-updates-toggle').focus()}
 });
 function openPauseMenu(){if(!menuDialog.open){setPauseUpdates(false);menuDialog.showModal();invalidate()}}
 $('return-menu').addEventListener('click',openPauseMenu);
 $('stay').addEventListener('click',()=>menuDialog.close());
 $('pause-settings').onclick=openSettings;
 $('pause-guide').onclick=openGuide;
 $('title-guide').onclick=openGuide;
 $('guide-done').onclick=()=>guideDialog.close();
 $('pause-save').onclick=()=>openSave(false);
 $('pause-return').onclick=()=>leaveDialog.showModal();
 $('cancel-leave').onclick=()=>leaveDialog.close();
 $('leave').onclick=()=>{leaveDialog.close();menuDialog.close();showTitle()};
 $('save-leave').onclick=()=>{leaveDialog.close();openSave(true)};
 for(const b of document.querySelectorAll('[data-speed]'))b.addEventListener('click',()=>{state.speed=+b.dataset.speed;paintClock();invalidate()});
 for(const b of document.querySelectorAll('[data-cat]'))b.addEventListener('click',()=>setCategory(category===b.dataset.cat?null:b.dataset.cat));$('close-panel').addEventListener('click',()=>{const key=category;setCategory(null);document.querySelector('[data-cat="'+key+'"]')?.focus()});
 $('mobile-view').onclick=()=>{
  const button=$('mobile-view');
  const expanded=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!expanded));
  syncViewport();
 };
 $('pan-mode').onclick=()=>{const tool=currentTool();cancelPlacement(tool,'done');if(tool){const button=selectedStructure?$('structure-close'):category?document.querySelector('[data-cat="'+category+'"]'):$('pan-mode');button?.focus({preventScroll:true})}};$('cam-left').onclick=()=>cameraChange(()=>S.rotate(-Math.PI/8));$('cam-right').onclick=()=>cameraChange(()=>S.rotate(Math.PI/8));$('cam-in').onclick=()=>cameraChange(()=>S.zoom(.8));$('cam-out').onclick=()=>cameraChange(()=>S.zoom(1.25));$('cam-home').onclick=()=>cameraChange(()=>S.fit(state.parcels));$('cam-overview').onclick=()=>cameraChange(()=>S.overview());$('build-rotate').onclick=()=>rotateBuild();
 $('build-randomize').onclick=()=>{if(!active()||pointers.size||!currentTool()?.randomize?.())return;scenerySeed=scenerySeed===null?Math.floor(Math.random()*4294967296):null;syncPlacement();updateGhost();invalidate();toast(scenerySeed===null?'Scenery randomization off':'Scenery randomization on · 360° rotation · ±10% height')};
 $('mobile-pan').onclick=()=>{if(!active()||pointers.size)return;mobilePan=!mobilePan;pathDrag=null;lastPointer=null;updateGhost();invalidate()};
 $('mobile-place').onclick=()=>{if(!active()||pointers.size||!mobilePreview()||!mobileTile)return;build(null,false,mobileTile);updateGhost();invalidate()};
 $('bulldoze').onclick=()=>{if(!S.available)return;const next=!removing;closeStaff();setCategory(null);removing=next;$('pan-mode').setAttribute('aria-pressed',String(!next));$('bulldoze').setAttribute('aria-pressed',String(next));canvas.classList.toggle('building',next);syncPlacement();updateGhost();invalidate()};
 function point(e){return {x:e.clientX,y:e.clientY}}
 function active(){return !walkingPOV?.active&&inPark&&S.available&&!settingsDialog.open&&!menuDialog.open&&!guideDialog.open&&!researchDialog.open&&!leaveDialog.open&&!saveDialog.open&&!recruitmentDialog.open&&!demolitionDialog.open}
 const hoverLabel=$('asset-hover-label');
 const assetHover=ParkAssetHover.create({resolve:structureAt,allowed:()=>active()&&!loadDialog.open&&!placementActive()&&!patrolDraft&&!pointers.size&&!S.focusing?.()&&!document.hidden,overWorld:p=>document.elementFromPoint(p.x,p.y)===canvas,change:b=>{if(!b)hoverLabel.hidden=true;invalidate()}});
 canvas.addEventListener('contextmenu',e=>{if(inPark)e.preventDefault()});
 canvas.addEventListener('auxclick',e=>{if(active()&&e.button===1)e.preventDefault()});
 function placementWheel(e){
  if(!active())return;e.preventDefault();
  if(!e.deltaY)return;
  // Wheel always zooms, even in placement mode. Keep a held rotation preview anchored.
  if(![...pointers.values()].some(p=>p.middlePlacement))lastPointer=point(e);
  cameraChange(()=>S.zoom(Math.exp(Math.max(-300,Math.min(300,e.deltaY))*.0015)));
 }
 canvas.addEventListener('wheel',placementWheel,{passive:false});
 canvas.addEventListener('pointerdown',e=>{
  assetHover.clear();
  if(!active()||e.button>2)return;e.preventDefault();
  if(!pointers.size){gesture=e.button!==0||e.altKey;pinchDistance=0;touchLocked=false;pathDrag=null}
  const p=point(e),touch=e.pointerType==='touch',record={...p,startX:p.x,startY:p.y,button:e.button,touch};
  pointers.set(e.pointerId,record);try{canvas.setPointerCapture(e.pointerId)}catch{}
   if(touch)touchSeen=true;else if(!touchLocked)mobileTile=null;
   if(pointers.size>1){gesture=true;touchLocked=true;pathDrag=null;const a=[...pointers.values()];pinchDistance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);lastPointer=null;updateGhost();invalidate();return}
   if(!touch&&e.button===1&&placementActive()){
    // Reserve middle-drag for rotation throughout placement, including non-rotatable tools.
    record.middlePlacement=true;record.turnX=p.x;
    record.rotateAsset=activeRotationAsset();
    lastPointer=p;updateGhost();invalidate();return;
   }
   if(touch&&mobilePan&&placementActive()){gesture=true;lastPointer=null;updateGhost();invalidate();return}
   // Record the starting tile and ground contact; never jump the preview under a finger.
   if(touch&&mobilePreview()){startMobileDrag(record,p);lastPointer=null;updateGhost();invalidate();return}
   if(!gesture&&e.button===0&&!patrolDraft){
    const tool=currentTool(),drag=tool?.dragStart?.(p);
    if(drag)pathDrag={...drag,tool,pointerId:e.pointerId};
   }
  lastPointer=gesture?null:p;updateGhost();invalidate()
 });
 canvas.addEventListener('pointermove',e=>{
  if(!active()){assetHover.clear();return}const p=point(e),old=pointers.get(e.pointerId);
  if(e.pointerType==='mouse'&&!e.buttons&&!pointers.size)assetHover.move(p);else assetHover.clear();
   if(e.pointerType==='touch'&&!old)return;
   if(touchLocked&&old){
    const before=[...pointers.values()];pointers.set(e.pointerId,{...old,...p,moved:true});
    if(pointers.size===2){const a=[...pointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinchDistance>4&&d>4){S.zoom(pinchDistance/d);S.rotate(touchTwist(before,a))}pinchDistance=d;S.pan((a[0].x+a[1].x-before[0].x-before[1].x)/2,(a[0].y+a[1].y-before[0].y-before[1].y)/2)}
    lastPointer=null;canvas.classList.add('dragging');updateGhost();invalidate();return;
   }
   if(old?.middlePlacement){
    // Deliberate horizontal movement: a full 144 CSS pixels per quarter turn,
    // in either direction. Retain the remainder so small reversals cannot flip the preview.
    const quarterTurnPixels=144,steps=Math.trunc((p.x-old.turnX)/quarterTurnPixels);
    const record={...old,...p,moved:true,turnX:old.turnX+steps*quarterTurnPixels};
    pointers.set(e.pointerId,record);
    if(steps&&old.rotateAsset&&placementActive()&&old.rotateAsset===activeRotationAsset()){
     rotateBuild(steps);
    }
    return;
   }
   if(old?.touch&&mobilePan&&placementActive()){pointers.set(e.pointerId,{...old,...p,moved:true});S.pan(p.x-old.x,p.y-old.y);lastPointer=null;canvas.classList.add('dragging');updateGhost();invalidate();return}
   if(old?.touch&&mobilePreview()){const moved=old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>8;pointers.set(e.pointerId,{...old,...p,moved});if(moved)positionMobile(p,old.previewDrag);return}
   if(e.pointerType!=='touch'){mobileTile=null;if(isQueue()&&pathAnchor)pathAnchor.touchQueue=false;}
   lastPointer=p;
   if(old){
   const dx=p.x-old.x,dy=p.y-old.y;
   pointers.set(e.pointerId,{...old,...p,moved:old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>(old.touch?8:5)});
   if(!pathDrag){
    const wasGesture=gesture;if(Math.hypot(p.x-old.startX,p.y-old.startY)>(old.touch?8:5))gesture=true;
    if(gesture){if(old.button===1)S.pan(dx,dy);else if(old.button===2){if(old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>5){S.rotate((old.moved?dx:p.x-old.startX)*.008)}}else if(e.altKey)S.rotate(dx*.008);else if(old.touch&&!wasGesture)S.pan(p.x-old.startX,p.y-old.startY);else S.pan(dx,dy)}
   }
   canvas.classList.toggle('dragging',gesture);
   if((old.touch&&gesture)||old.button===1||old.button===2)lastPointer=null;
  }
  if(pathDrag?.pointerId===e.pointerId&&!gesture)pathDrag.tool.dragMove?.(pathDrag,tileAt(p));
  updateGhost();invalidate()
 });
 function finish(e,cancel=false){
  const old=pointers.get(e.pointerId);if(!old)return;pointers.delete(e.pointerId);
   if(touchLocked){pathDrag=null;lastPointer=null;if(!pointers.size)resetPointerGesture();else if(pointers.size===2){const a=[...pointers.values()];pinchDistance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}updateGhost();invalidate();return}
   if(old.middlePlacement){if(!pointers.size)resetPointerGesture();lastPointer=!cancel&&active()?point(e):null;updateGhost();invalidate();return}
   if(old.touch&&(mobilePan&&placementActive()||mobilePreview())){if(!cancel&&active()&&!mobilePan&&mobilePreview()&&(old.moved||Math.hypot(e.clientX-old.startX,e.clientY-old.startY)>8))positionMobile(point(e),old.previewDrag);if(!pointers.size)resetPointerGesture();lastPointer=null;updateGhost();invalidate();return}
   const tool=currentTool();
   if(!cancel&&old.button===2&&!old.moved&&active()&&Math.hypot(e.clientX-old.startX,e.clientY-old.startY)<=5&&(tool||patrolDraft)){
    gesture=true;pathDrag=null;lastPointer=null;
    if(tool?.undo){tool.undo();updateGhost();invalidate()}
    else if(patrolDraft){patrolDraft=null;paintStaff();invalidate()}
    else cancelPlacement(tool,'right-click');
   }
  else if(!cancel&&!gesture&&!pointers.size&&old.button===0&&!old.moved&&active()&&Math.hypot(e.clientX-old.startX,e.clientY-old.startY)<=(old.touch?8:5)&&(!isPath()||!pathAnchor)&&equipRideAccess(point(e),old.touch)){pathDrag=null;}
  else if(pathDrag?.pointerId===e.pointerId){
   const drag=pathDrag;pathDrag=null;
   if(!cancel&&!gesture&&!pointers.size&&active()&&drag.tool===tool)tool.dragCommit(point(e),old.touch,drag,old.moved);
   else{updateGhost();invalidate()}
  }else if(!cancel&&!gesture&&!pointers.size&&old.button===0&&!old.moved&&active()&&Math.hypot(e.clientX-old.startX,e.clientY-old.startY)<=(old.touch?8:5))build(point(e),old.touch);
  if(!pointers.size)resetPointerGesture()
  if(e.pointerType==='touch'){lastPointer=null;updateGhost();invalidate()}
 }
 canvas.addEventListener('pointerup',e=>finish(e));canvas.addEventListener('pointercancel',e=>finish(e,true));canvas.addEventListener('lostpointercapture',e=>finish(e,true));canvas.addEventListener('pointerleave',()=>{assetHover.clear();if(!pointers.size){lastPointer=null;updateGhost();invalidate()}});
 const cursorHint=ParkPlacementCursorHint.connect({
  canvas,label:$('placement-cursor-hint'),action:$('placement-cursor-hint').querySelector('[data-place-action]'),
  allowed:()=>active()&&currentTool()?.cursorHint&&!patrolDraft&&!phone.matches&&!pointers.size&&!document.hidden&&!document.querySelector('dialog[open]'),
  actionText:()=>pathAnchor?'Place':'Set start',counter:$('placement-cursor-hint').querySelector('[data-place-count]'),counterValue:()=>currentTool()?.id==='queue'?queuePreviewLimit:null,window,document
 });
 document.addEventListener('keydown',e=>{if(!inPark||settingsDialog.open||menuDialog.open||guideDialog.open||researchDialog.open||leaveDialog.open||saveDialog.open||recruitmentDialog.open||demolitionDialog.open||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(walkingPOV?.active){if(k==='escape'){e.preventDefault();walkingPOV.stop()}return}if(k==='escape'){if(insight)showInsight(null,true);else if(patrolDraft){patrolDraft=null;paintStaff();invalidate()}else if(selectedStaff)closeStaff();else if(selectedStructure)closeStructure();else if(placementActive())cancelPlacement(currentTool(),'escape');else if(selectedGuest!==null)closeGuest();else if(category)setCategory(null);else openPauseMenu();return}
 if(!S.available)return;const moves={arrowleft:[35,0],a:[35,0],arrowright:[-35,0],d:[-35,0],arrowup:[0,35],w:[0,35],arrowdown:[0,-35],s:[0,-35]};if(moves[k]){e.preventDefault();cameraChange(()=>S.pan(...moves[k]))}else if(k==='q'||k==='e'){e.preventDefault();cameraChange(()=>S.rotate(k==='q'?-.13:.13))}else if(k==='+'||k==='='){e.preventDefault();cameraChange(()=>S.zoom(.87))}else if(k==='-'){e.preventDefault();cameraChange(()=>S.zoom(1.15))}else if(k==='r')rotateBuild()});
 let frameRunning=false;
 // Title rendering never enters park simulation, audio-emitter or inspector updates.
 // The explicit local preference is authoritative; reduced motion supplies its default.
 function titleFrame(now,dt){
  const moving=settings.menuMotion&&!settingsDialog.open&&!guideDialog.open&&!loadDialog.open&&!leaveDialog.open&&!menuDialog.open&&!document.hidden&&S.available;
  try{
   if(moving){angle=(angle+dt*.15)%(Math.PI*2);dirty=true}
   if(dirty){
    S.draw(true,angle,settings.quality,[],null,false,0,null,[],settings.menuMotion);
    dirty=false;
   }
  }finally{frameRunning=false}
  if(moving||dirty){
   if(phone.matches&&!dirty)wake=setTimeout(()=>{wake=0;ensureFrame()},33);
   else raf=requestAnimationFrame(frame);
  }else last=0;
 }
 function frame(now){raf=0;if(document.hidden){stopParkAudio();last=0;return}frameRunning=true;const dt=last?Math.min((now-last)/1000,.35):0;last=now;if(!inPark){titleFrame(now,dt);return}const prof=inPark&&debug?.profiler?.begin(now)?debug.profiler:null,diag=debug?.diagnostics;let drawn=false;const paused=settingsDialog.open||menuDialog.open||guideDialog.open||leaveDialog.open||saveDialog.open||recruitmentDialog.open||demolitionDialog.open,run=!paused&&(!inPark||state.speed>0);
 if(inPark&&run){visitors.setCap(phone.matches?20:36);debug?.tick(dt);let mark=prof?.mark();if(diag?.simulation!==false)visitors.tick(dt*state.speed,prof,diag?.randomRoutes!==false);prof?.end('visitors',mark);mark=prof?.mark();crew.tick(dt*state.speed);prof?.end('staff',mark);mark=prof?.mark();advanceResearch(dt*2*state.speed);prof?.end('research',mark);if(crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||now-lastGuestPaint>=500){dirty=true}if(now-lastGuestPaint>=500){lastGuestPaint=now;const uiMark=prof?.mark();researchPanel.live();paintGuests();paintStructure();paintStaff();if(selectedGuest!==null)paintGuestDetail();prof?.end('hud',uiMark)}const previousMinutes=state.minutes;state.minutes+=dt*2*state.speed;if(settings.pathMotion&&audio.ready()&&buildingProjects.length){const cues=ParkAudio.trackCues(buildingProjects,M,ParkTrackPresets,previousMinutes,state.minutes);if(cues.length){const rect=canvas.getBoundingClientRect();for(const cue of cues)audio.enqueueCue(cue,now,S,rect)}}if(buildingProjects.length){dirty=true;
  if(audio.ready()&&!loadDialog.open){const cues=ParkAudio.completionCues(buildingProjects,M,previousMinutes,state.minutes);if(cues.length){const rect=canvas.getBoundingClientRect();for(const cue of cues)audio.enqueueCue(cue,now,S,rect)}}
  if(M.finishConstruction(buildingProjects,state.minutes)){lastAudioScan=-Infinity;rebuild();paintStructure()}}const m=Math.floor(state.minutes);if(m!==lastMinute){M.tickWear(state.builds,m-lastMinute,Math.random,visitors.rides.rides);if(state.minutes-lastOperatingSample>=4)refreshOperatingStatistics();lastMinute=m;paintClock();dirty=true}}
 if(inPark&&!run)debug?.tick(0);
 const pathCues=pathFX.takeCues(now);
 if(inPark&&!paused&&!loadDialog.open&&audio.ready()&&pathCues.length){const rect=canvas.getBoundingClientRect();for(const group of pathCues){const cue=ParkAudio.pathCue(group,S,rect);if(cue)audio.enqueueCue(cue,now,S,rect)}}
 updateParkAudio(now,run,paused||loadDialog.open);
 const hadFX=!!fx;fx=inPark?pathFX.frame(now,settings.pathMotion):null;if(fx||hadFX)dirty=true;
 const hadGrowth=!!growthFrame;growthFrame=inPark?growthFX.frame(now,settings.pathMotion):null;if(growthFrame||hadGrowth)dirty=true;
 if(inPark&&(S.lodAnimating?.()||S.worldLODAnimating?.()))dirty=true;
 const ambientMotion=inPark&&run&&settings.motion&&!reduced&&(S.waterAnimating?.()||S.upgradeAnimating?.());
 if(inPark&&run&&(S.hoardingAnimating?.()||ambientMotion))dirty=true;
 if(walkingPOV?.active){if(walkingPOV.step(dt))dirty=true}
 else if(inPark&&S.stepFocus?.(dt)){assetHover.clear();dirty=true}
 assetHover.validate();cursorHint.refresh();
 if(dirty){const renderMark=prof?.mark();lastTriangles=S.draw(!inPark,angle,settings.quality,state.builds,ghost,editMode(),revision,fx,worldPeople(),settings.motion&&!reduced,visitors.rides.rides,selectedStructure,state.minutes,visitors.transport?.vehicles||[],state.parcels,isLand(),visitors.carnival.games,settings.pathMotion,settings.dynamicShadows,settings,growthFrame,assetHover.target,prof,diag,[selectedGuest,selectedStaff?.id],placementChanges.revisions)||0;prof?.end('scene',renderMark);drawn=true;renderCount++;if(!walkingPOV?.active){const overlayMark=prof?.mark();ParkAssetHover.paint(hoverLabel,assetHover.target,M,S,canvas.getBoundingClientRect());paintRideMarkers();paintStaffMarkers();if(selectedGuest!==null)paintGuestRoute(now,run);prof?.end('overlays',overlayMark);const thoughtsMark=prof?.mark();if(diag?.thoughts===false)clearThoughts();else paintThoughts(now,prof);prof?.end('thoughts',thoughtsMark)}dirty=false}
 // Paused parks still expire visible thought bubbles without redrawing WebGL.
 else if(inPark&&!walkingPOV?.active&&settings.thoughtDisplay==='change'&&thoughtBubbles.hasWork){const mark=prof?.mark();if(diag?.thoughts===false)clearThoughts();else paintThoughts(now,prof);prof?.end('thoughts',mark)}
 if(inPark){if(!perfStart)perfStart=now;if(now-perfStart>=800){$('perf-fps').textContent=Math.round(renderCount*1000/Math.max(1,now-perfStart))+' FPS';$('perf-tris').textContent=lastTriangles.toLocaleString('en-US')+' tris';
 const metrics=S.renderStats(),frameMs=renderCount?(now-perfStart)/renderCount:null;
 $('park-performance').title=(frameMs===null?'Idle':frameMs.toFixed(1)+' ms / rendered frame')+' · '+metrics.drawCalls+' draw calls · '+(metrics.bufferBytes/1048576).toFixed(2)+' MiB vertex buffers';
 renderCount=0;perfStart=now}}
 if(prof){const metrics=S.renderStats();prof.finish({drawn,people:visitors.guests.length+crew.workers.length,...metrics,...(prof.recording?{configuration:debug.configuration}:{})})}
 const wallMotion=inPark&&run&&S.hoardingAnimating?.();
 frameRunning=false;
 if(dirty||inPark&&(S.lodAnimating?.()||S.worldLODAnimating?.())||walkingPOV?.turning||debug?.profiler?.recording||S.focusing?.()||fx||growthFrame||wallMotion||ambientMotion&&!phone.matches||inPark&&run&&(crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||buildingProjects.length)&&!phone.matches)raf=requestAnimationFrame(frame);
 else if(inPark)wake=setTimeout(()=>{wake=0;ensureFrame()},run&&(ambientMotion||crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||buildingProjects.length)?17:180);
 else last=0;
 }
 function ensureFrame(){if(frameRunning)return;if(wake){clearTimeout(wake);wake=0}if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
 for(const d of [settingsDialog,menuDialog,guideDialog,researchDialog,leaveDialog,saveDialog,loadDialog,recruitmentDialog])d.addEventListener('close',invalidate);
 document.addEventListener('visibilitychange',()=>{soundtrack.setHidden(document.hidden);if(document.hidden){debug?.profiler?.cancel();assetHover.clear();stopParkAudio();pathFX.discardCues();if(raf)cancelAnimationFrame(raf);if(wake)clearTimeout(wake);raf=0;wake=0;last=0}else invalidate()});
 window.addEventListener('resize',()=>{assetHover.clear();syncViewport();invalidate()});
 window.addEventListener('blur',()=>assetHover.clear());
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>syncViewport());for(const selector of ['.topbar','.clock','.bottom'])observer.observe(document.querySelector(selector))}
 document.querySelector('.game-updates').open=!phone.matches;
 const debug=typeof ParkDebug==='undefined'?null:ParkDebug.connect({document,desktop:matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine)'),getPark:()=>state,getVisitors:()=>visitors,model:M,onCash:paintClock,onUnlock:syncResearchProgress,onSpawn:()=>{dirty=true},invalidate,configuration:()=>({speed:state.speed,settings:{...settings},viewport:{width:canvas.clientWidth,height:canvas.clientHeight},guests:visitors.guests.length,buildings:state.builds.length})});
 refreshLoad();ensureFrame();
})();

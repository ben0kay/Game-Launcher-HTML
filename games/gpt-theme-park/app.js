'use strict';
(()=>{
 const $=id=>document.getElementById(id),M=ParkModel,S=ParkScene,canvas=$('world'),store={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
 const V=ParkVisitors,T=ParkTrack;let trackEdit=null,moving=null,buildingProjects=[];const rideMarkers=new Map();let visitors=V.create(),selectedGuest=null,thoughtNodes=new Map(),lastGuestPaint=0,selectedStructure=null,renderCount=0,perfStart=0,lastTriangles=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,phone=matchMedia('(max-width:760px) and (orientation:portrait)');
 let settings=M.prefs(M.read(store,M.PREF)||(phone.matches?{quality:.75}:null),reduced),state=M.defaults(),inPark=false,category=null,selected=null,rotation=0,manualRotation=false,removing=false,ghost=null,lastPointer=null,revision=0,occupied=new Map(),angle=0,toastTimer=0,last=0,raf=0,dirty=true,lastMinute=-1;
 let crew=ParkStaff.create(state),selectedStaff=null,patrolDraft=null;
 const loungeRows=new Map();
 const recruitmentDialog=$('recruitment-dialog');
 const q=$('quality'),motion=$('motion'),pathMotion=$('path-motion'),thoughtDisplay=$('thought-display'),settingsDialog=$('settings'),menuDialog=$('menu-dialog'),status=$('build-status');
 const saveDialog=$('save-dialog'),loadDialog=$('load-dialog'),demolitionDialog=$('demolition-dialog');
 let pendingDemolition=null;
 let audioSettings=ParkAudio.prefs(M.read(store,ParkAudio.PREF));
 const audio=ParkAudio.create(window.AudioContext||window.webkitAudioContext,audioSettings),audioEnabled=$('audio-enabled'),audioVolume=$('audio-volume');
 let lastAudioScan=-Infinity,audioEmitters=[];
 function applyAudioSettings(){audioSettings=ParkAudio.prefs({enabled:audioEnabled.checked,volume:+audioVolume.value/100});audio.configure(audioSettings);$('audio-volume-value').textContent=Math.round(audioSettings.volume*100)+'%';M.write(store,ParkAudio.PREF,audioSettings);if(audioSettings.enabled)audio.unlock();invalidate()}
 function stopParkAudio(){audio.stopAll(true);lastAudioScan=-Infinity;audioEmitters=[]}
 function updateParkAudio(now,run,blocked){
  if(blocked||!inPark||!S.available||!audio.ready()){stopParkAudio();return}
  if(!run){lastAudioScan=-Infinity;audioEmitters=[]}
  else if(now-lastAudioScan>=100){lastAudioScan=now;audioEmitters=ParkAudio.constructionEmitters(buildingProjects,M,S,canvas.getBoundingClientRect(),state.minutes)}
  // Path placement is a real-time UI animation even with the park clock stopped.
  audio.update(now,audioEmitters,true,run?undefined:sound=>sound.startsWith('path_'));
 }
 document.addEventListener('pointerdown',()=>audio.unlock(),{capture:true,passive:true});document.addEventListener('keydown',()=>audio.unlock(),{capture:true});
 let currentMap=null,saveAndLeave=false,loadEntries=[];
 const pointers=new Map();let gesture=false,pinchDistance=0,touchLocked=false,mobileTile=null,mobilePan=false,touchSeen=false,pathDrag=null,fx=null,wake=0,lastLayout='';const pathFX=ParkPathFX.create();let landMode='rectangle';
 function landModeUI(){$('land-mode').hidden=!isLand();$('land-mode').textContent=landMode==='rectangle'?'▧ Rectangle':'✎ Brush';$('land-mode').setAttribute('aria-pressed',String(landMode==='brush'))}
 function extendLandStroke(d,t){if(!d?.plots)return;if(!t||!M.inside(t.x,t.z)){d.last=null;return}M.landStroke(d.plots,d.last||t,t);d.last=t}
 const baseStatus=()=>phone.matches?'Drag to pan · Pinch to zoom · Twist to orbit':'Middle-drag to pan · Right-drag to orbit · Scroll to zoom';
 function editMode(){return !!trackEdit||!!moving||!!selected||removing||['paths','rides','shops','carnival','scenery'].includes(category)}
 function isLand(){return selected==='land'}
 function isPath(){return !!selected&&M.items[selected].cat==='paths'}
 function isQueue(){return selected==='queue'}
 function queueBusy(q){const r=q&&visitors.rides.rides.get(M.ownerKey(q.ride));return !!(r&&(r.queue.length||r.riders.length))}
 function pathPlan(a,b){if(!isQueue())return M.pathRect(state,selected,a,b,occupied);const plan=M.queuePlan(state,a,b,occupied);if(plan.ok&&queueBusy(M.queueStart(state,a,occupied)))return {...plan,ok:false,reason:'Close ride and let guests finish before extending queue'};return plan}
 // Queue handles share the model's authoritative endpoints, not the warning icons.
 const touchUI=matchMedia('(any-pointer: coarse)');
 let queueTargetRevision=-1,queueTargets=[];
 function queueHandles(){
  if(queueTargetRevision!==revision){
   queueTargetRevision=revision;queueTargets=[];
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
  // Straight segments remain mandatory. Snap touch drags to the dominant tile axis.
  return Math.abs(dx)>=Math.abs(dz)?{x:t.x,z:a.z}:{x:a.x,z:t.z};
 }
 // Tap a ride access tile or its floating warning to equip the appropriate path.
 // Keep overlays pointer-transparent so camera pans and touch queue drags still work.
 function equipRideAccess(p){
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
  // An already-equipped path keeps normal tile placement; clicking its warning
  // simply keeps the tool selected rather than building at the raised icon.
  if(selected===tool)return markerHit;
  setCategory('paths');choose(tool);lastPointer=null;updateGhost();invalidate();
  return true;
 }
 function placementActive(){return inPark&&!!(selected||trackEdit||moving||removing)}
 function syncPlacement(){
  const active=placementActive(),hud=$('placement-hud'),footer=document.querySelector('.bottom'),camera=document.querySelector('.camera-tools'),legend=$('access-legend'),pan=$('pan-mode');
  $('build-rotate').hidden=active&&(moving?M.items[moving.build.id].cat==='paths':!selected||isPath()||isLand());
  if(hud.hidden===!active)return;
  hud.hidden=!active;footer.hidden=active;
  // Move the actual controls, retaining handlers, IDs, pressed state and live validation.
  (active?hud:footer).append(camera,legend,status);
  document.body.classList.toggle('placement-active',active);
  pan.textContent=moving?'× Cancel move':active?'✓ Done':'✋ Pan';
  pan.title=moving?'Cancel move':active?'Finish placement and restore build menu':'Pan instead of building';
  pan.setAttribute('aria-label',pan.title);
  if(active&&selectedGuest!==null)closeGuest();
  lastPointer=null;pathDrag=null;
  syncViewport();
  if(active)pan.focus({preventScroll:true});
 }
 function syncViewport(){layoutGuestCard();if(inPark&&placementActive()){const clock=document.querySelector('.clock').getBoundingClientRect(),perf=$('park-performance').getBoundingClientRect();$('placement-hud').style.top=Math.ceil(Math.max(clock.bottom,perf.bottom)+6)+'px'}if(!inPark||!phone.matches){document.body.style.removeProperty('--world-top');document.body.style.removeProperty('--world-height');lastLayout='';return}const top=Math.ceil(document.querySelector('.clock').getBoundingClientRect().bottom+4),bottom=Math.floor(placementActive()?window.innerHeight-6:document.querySelector('.bottom').getBoundingClientRect().top-4),height=Math.max(90,bottom-top),key=top+':'+height;if(key===lastLayout)return;lastLayout=key;document.body.style.setProperty('--world-top',top+'px');document.body.style.setProperty('--world-height',height+'px');lastPointer=null;pathDrag=null;updateGhost();invalidate()}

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
   option.value=String(i);option.textContent=name+' · Day '+M.clock(park.minutes).day;
   list.append(option);
  });
  loadDialog.showModal();
 }
 // HUD feedback is presentation-only. Animate only a changed value, not every tick.
 function hudValue(id,value){const e=$(id),text=String(value);if(e.textContent===text)return;e.textContent=text;if(inPark&&!reduced&&settings.motion&&typeof e.animate==='function'){for(const anim of e.getAnimations?.()||[])anim.cancel();e.animate([{transform:'translateY(3px)',opacity:.66},{transform:'translateY(0)',opacity:1}],{duration:200,easing:'ease-out'})}}
 function paintGuests(){const stats=visitors.stats();hudValue('guest-count',stats.inside);hudValue('guest-rating',stats.mood===null?'—':stats.mood+'%');$('guest-rating').dataset.mood=stats.mood===null?'empty':stats.mood>=75?'happy':stats.mood>=45?'okay':'low';const t=visitors.transport?.stats();$('guest-entrance').textContent=visitors.network.roots.length?(t&&t.passengers?'Arrivals · '+t.parked+' parked cars':'Visitors arriving by road'):'Connect a path to the main gate';}
 function paintClock(){const c=M.clock(state.minutes);const phase=S.daylight(state.minutes).phase;$('day').textContent='Day '+c.day+' · '+phase;$('time').textContent=c.time;const symbol=$('clock-symbol');if(symbol){symbol.setAttribute('href',phase==='Night'||phase==='Dusk'?'#i-moon':'#i-sun');symbol.dataset.phase=phase}hudValue('cash','$'+state.cash.toLocaleString('en-US'));for(const b of document.querySelectorAll('[data-speed]'))b.setAttribute('aria-pressed',String(+b.dataset.speed===state.speed))}
 function rebuild(){buildingProjects=state.builds.filter(M.constructing);visitors.updateNetwork(state.builds);crew.sync(state.builds,visitors.network);paintGuests();occupied=M.occupancy(state);revision++;paintClock();updateGhost();invalidate()}
 function showPark(s,name=null){stopParkAudio();clearThoughts();currentMap=name;renderCount=0;perfStart=0;state=M.normalize(s)||M.defaults();crew=ParkStaff.create(state);closeStaff();inPark=true;pathFX.clear();fx=null;visitors=V.create({cap:phone.matches?20:36,vehicleArrivals:true,onPayment:fee=>{state.cash+=fee;paintClock()}});closeGuest();closeStructure();lastGuestPaint=0;document.body.classList.add('park-active');$('title-screen').hidden=true;$('park-screen').hidden=false;setCategory(null);syncViewport();if(phone.matches)S.entrance();else S.fit(state.parcels);lastPointer=null;rebuild();lastMinute=Math.floor(state.minutes);$('return-menu').focus({preventScroll:true});invalidate()}
 function showTitle(){stopParkAudio();inPark=false;closeStaff();closeStructure();pathFX.clear();fx=null;closeGuest();clearThoughts();clearRideMarkers();document.body.classList.remove('park-active');clearTool();syncViewport();$('park-screen').hidden=true;$('title-screen').hidden=false;refreshLoad();$('new-park').focus({preventScroll:true});invalidate()}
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
 function clearTool(){mobileTile=null;mobilePan=false;pendingDemolition=null;trackEdit=null;moving=null;$('track-undo').hidden=true;$('access-legend').hidden=true;selected=null;removing=false;rotation=0;manualRotation=false;ghost=null;pathDrag=null;landModeUI();$('pan-mode').setAttribute('aria-pressed','true');canvas.classList.remove('building');$('bulldoze').setAttribute('aria-pressed','false');for(const b of document.querySelectorAll('[data-build]'))b.setAttribute('aria-pressed','false');syncPlacement();syncMobileControls();statusText(baseStatus());invalidate()}
 function choose(id){closeStaff();if(!S.available){toast('3D rendering is unavailable on this device');return}if(selected===id){clearTool();return}if(trackEdit)clearTool();selected=id;mobileTile=null;mobilePan=false;removing=false;rotation=0;manualRotation=false;pathDrag=null;landModeUI();$('pan-mode').setAttribute('aria-pressed','false');$('bulldoze').setAttribute('aria-pressed','false');for(const b of document.querySelectorAll('[data-build]'))b.setAttribute('aria-pressed',String(b.dataset.build===id));canvas.classList.add('building');syncPlacement();updateGhost();invalidate()}
 const sceneryThumbs=new Map();let sceneryGroup='trees';
 function makeItem(c,id,name,subtitle){const row=document.createElement('button');row.type='button';row.className='item';const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');const illustrated=id&&['garden','plaza','queue','carousel','ferris_wheel','coaster','splash','lemonade','burger','restaurant','balloon_shop','restroom','tree','flower','bench'].includes(id);icon.setAttribute('class',illustrated?'item-art':'icon');icon.setAttribute('aria-hidden','true');const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href',illustrated?'#art-'+id:'#i-'+c.icon);icon.append(use);const text=document.createElement('div'),strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=name;small.textContent=subtitle;text.append(strong,small);
  let art=icon;if(id&&['scenery','carnival'].includes(M.items[id]?.cat)&&S.preview){let src=sceneryThumbs.get(id);if(!src){const cv=document.createElement('canvas');cv.width=128;cv.height=80;try{S.preview({id,x:0,z:0,rot:0},cv);src=cv.toDataURL();sceneryThumbs.set(id,src)}catch{}}if(src){art=document.createElement('img');art.className='scenery-thumb';art.src=src;art.alt='';art.draggable=false}}
  row.append(art,text);
  if(id){
   const labels=M.buildingTags(id).join(' › ');
   const tags=document.createElement('small');
   tags.className='item-tags';tags.textContent=labels;text.append(tags);
   row.title=name+' · '+subtitle+' · '+labels;
   row.dataset.build=id;row.setAttribute('aria-pressed','false');
   row.addEventListener('click',()=>choose(id));
  }else row.disabled=true;
  return row;
 }
 function renderCategory(){
  const c=M.catalogue[category],tabs=$('scenery-tabs'),list=$('catalogue');tabs.hidden=!c.groups;tabs.replaceChildren();list.replaceChildren();
  let ids=c.ids||[];
  if(c.groups){const group=c.groups.find(g=>g.key===sceneryGroup)||c.groups[0];sceneryGroup=group.key;ids=group.ids;
   for(const g of c.groups){const btn=document.createElement('button');btn.type='button';btn.className='scenery-tab';btn.setAttribute('aria-pressed',String(g.key===group.key));btn.title=g.title+' · '+g.ids.length+' assets';const icon=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS('http://www.w3.org/2000/svg','use');icon.setAttribute('aria-hidden','true');use.setAttribute('href','#scenery-'+g.icon);icon.append(use);const label=document.createElement('span');label.textContent=g.title;btn.append(icon,label);btn.addEventListener('click',()=>{if(sceneryGroup===g.key)return;clearTool();sceneryGroup=g.key;renderCategory();updateGhost();syncViewport();invalidate()});tabs.append(btn)}
  }
  $('category-note').textContent=c.groups?ids.length+' assets · Grass or paving':c.ids?'Choose an item to build':'Coming in a future update';
  for(const id of ids){const i=M.items[id];list.append(makeItem(c,id,i.name,'$'+i.cost.toLocaleString('en-US')+' · '+i.w+'×'+i.h+' tiles'))}for(const name of c.future||[])list.append(makeItem(c,null,name,'Coming later'));
 }
 function setCategory(key){closeStructure();clearTool();category=key;for(const b of document.querySelectorAll('[data-cat]'))b.setAttribute('aria-pressed',String(b.dataset.cat===key));$('category-panel').hidden=!key;if(!key){syncViewport();return}const c=M.catalogue[key];$('category-panel').dataset.category=key;$('category-title').textContent=c.title;renderCategory();updateGhost();syncViewport();invalidate()}
 function tileAt(p){if(!p)return null;const w=S.pick(p.x,p.y);return w?{x:Math.floor(w.x/M.TILE),z:Math.floor(w.z/M.TILE)}:null}
 function resumeTrack(b){if(!inPark||!b||!state.builds.includes(b)||!T.resumeTile(b,M.items[b.id])||trackEdit||moving||removing||patrolDraft||(selected&&!isPath()))return false;setCategory(null);beginTrack(b);toast(M.items[b.id].name+' · Continue your track');return true}
 function beginTrack(b){
  clearTool();closeStructure();trackEdit=b;pathDrag=null;lastPointer=null;
  $('track-undo').hidden=false;$('pan-mode').setAttribute('aria-pressed','false');
  canvas.classList.add('building');syncPlacement();updateGhost();invalidate();
 }
 function undoPoint(){
  if(trackEdit&&M.undoTrack(trackEdit)){rebuild();return}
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
 function commitTrack(p){
  const b=trackEdit,plan=M.addTrack(state,b,tileAt(p));
  if(!plan.ok){toast(plan.reason);updateGhost();invalidate();return}
  if(b.route.complete){setCategory('paths');choose('queue');toast('Circuit complete · Connect the queue and exit')}
  rebuild();
 }
 function target(p,t=tileAt(p)){if(!t)return null;if(!selected)return t;if(M.usesFrontage(selected))return M.shopPlacement(state,selected,t,rotation,occupied,manualRotation);const f=M.footprint(selected,0,0,rotation);return {x:t.x-Math.floor(f.w/2),z:t.z-Math.floor(f.h/2),rot:rotation}}
 function updateGhost(){syncMobileControls();$('access-legend').hidden=!inPark||!(isQueue()||M.items[selected]?.ports||category==='rides');ghost=null;if(moving){paintMovePreview();return}if(trackEdit){trackGhost(tileAt(lastPointer));return}if(!inPark||(!selected&&!removing)){statusText(baseStatus());return}
 if(isLand()){
  const t=tileAt(lastPointer);
  if(!t&&!pathDrag?.plots){statusText('Buy land · $'+M.items.land.cost+' per 3 × 3 plot · '+(landMode==='brush'?'Drag to paint a shape':'Drag a rectangle'));return}
  const plan=pathDrag?.plots?M.landSelection(state,pathDrag.plots.values()):M.landPlan(state,pathDrag?.start||t,t);
  ghost={land:true,ok:plan.ok,plots:plan.plots};
  statusText(plan.ok?plan.plots.length+' plot'+(plan.plots.length===1?'':'s')+' · $'+plan.cost.toLocaleString('en-US')+' · Release to buy':plan.reason+(plan.plots.length?' · '+plan.plots.length+' plots · $'+plan.cost.toLocaleString('en-US'):''),!plan.ok);
  return;
 }
 const t=target(lastPointer,mobilePreview()?mobileTile||tileAt(lastPointer):tileAt(lastPointer));
 if(removing){
  if(pathDrag?.demolition&&t&&(pathDrag.start.x!==t.x||pathDrag.start.z!==t.z)){
   const selection=M.demolitionSelection(state,pathDrag.start,t),plan=M.demolitionPlan(state,selection.objects);
   ghost={demolition:true,f:selection.f,extras:selection.objects.filter(b=>M.items[b.id].cat!=='paths').map(b=>M.footprint(b.id,b.x,b.z,b.rot))};
   statusText(plan.ok?plan.paths+' path tiles · '+plan.objects+' objects · Release to review':plan.reason,!plan.ok);return;
  }
  const b=demolitionTarget(lastPointer);
  if(b){ghost={demolition:true,f:M.footprint(b.id,b.x,b.z,b.rot)};statusText('Remove '+M.items[b.id].name+' · '+(M.items[b.id].cat==='paths'?'Click to remove':'Click to review')+' · Drag for area');return}
  statusText('Bulldozer · Click an object or drag a rectangle');return;
 }
 const i=M.items[selected];if(!t){statusText(i.name+' · $'+i.cost.toLocaleString('en-US')+(isQueue()?(phone.matches||touchUI.matches?' / tile · Drag blue handle · Elsewhere pan':' / tile · Start at blue ride entrance or queue end'):isPath()?' / tile · Drag a rectangle':mobilePreview()?' · Tap or drag to preview · Place to build':i.ports?' · Blue IN / orange OUT · Scroll/R rotates':i.cat==='shops'?' · Move near paving to snap':i.cat==='scenery'?' · Tap grass or public paving':' · Tap grass to build'));return}
 if(isPath()){const a=pathDrag?.start||t,end=pathDrag?pathEnd(lastPointer,pathDrag):t,r=pathPlan(a,end);
  if(isQueue()&&!pathDrag){const q=M.queueStart(state,t,occupied);const busy=queueBusy(q);ghost={ok:!!q&&!busy,f:{x:t.x,z:t.z,w:1,h:1},queue:true,tiles:[t]};statusText(q?(busy?'Close ride and let guests finish before extending queue':q.complete?'Connected · drag to extend the free end':'Drag from here in a straight line'):'Start at blue ride entrance or free queue end',!q||busy);return}
  ghost=r.f?{ok:r.ok,f:r.f,path:!isQueue(),queue:isQueue(),tiles:r.tiles}:null;statusText(r.ok?r.count+' tile'+(r.count===1?'':'s')+' · $'+r.cost.toLocaleString('en-US')+' · '+(isQueue()?r.reason:'Release to build'):r.reason,!r.ok);return}
 const r=M.check(state,selected,t.x,t.z,t.rot,occupied);
 const paving=M.usesFrontage(selected)&&M.shopPaving(state,t,occupied);
 ghost={ok:r.ok,f:M.footprint(selected,t.x,t.z,t.rot),ports:i.ports?M.ports(selected,t.x,t.z,t.rot):undefined,shop:paving?M.shopFront(t):null,facing:M.placementFacing(selected,M.footprint(selected,t.x,t.z,t.rot),t.rot),rot:t.rot};
 statusText(i.name+' · $'+i.cost.toLocaleString('en-US')+' · '+(r.ok&&paving?(i.walkIn?'Door faces the path':'Counter faces the path'):r.reason)+(i.ports?' · Blue IN / orange OUT':'')+(!phone.matches&&M.wheelRotates(selected)?' · Scroll rotates · Shift+scroll zooms':''),!r.ok);
 }
 function build(p,touch=false,tile=tileAt(p)){lastPointer=p;if(patrolDraft){pickPatrolPoint(p);return}if(moving){commitMove(p,touch,tile);return}if(trackEdit){commitTrack(p);return}const t=target(p,tile);if(!t)return;if(removing){requestDemolition([demolitionTarget(p)].filter(Boolean),false);return}if(!selected){inspectAt(p);return}if(isPath()||isLand())return;const r=M.place(state,selected,t.x,t.z,t.rot);if(r.ok){const item=M.items[selected];rebuild();if(item.track){beginTrack(r.build);return}if(item.ports?.some(p=>p.role==='entrance')){lastPointer=null;setCategory('paths');choose('queue');toast(M.constructing(r.build)?item.name+' construction started · You can lay the queue now':item.name+' built · Drag queue from blue entrance')}else toast(item.name+(M.constructing(r.build)?' construction started':' built'))}else{updateGhost();invalidate();toast(r.reason)}}
 function demolitionTarget(p){
  if(!p)return null;
  const structure=S.hitStructure(p.x,p.y,state.builds);
  if(structure)return structure;
  const t=tileAt(p),n=t?M.removalIndex(state,t.x,t.z,occupied):undefined;
  return n===undefined?null:state.builds[n];
 }
 function demolitionSafety(plan){
  if(!plan.ok)return plan.reason;
  if(plan.removed.some(b=>crew.protects(b)))return 'Let staff leave the lounge before demolishing it or its access';
  if(!visitors.canRemoveBatch(state.builds,plan.removed))return 'Guests are using these objects or need the selected paths to reach the exit';
  return '';
 }
 function applyDemolition(plan){
  const reason=demolitionSafety(plan);if(reason){toast(reason);return false}
  if(selectedStructure&&plan.removed.includes(selectedStructure))closeStructure();
  state.builds=plan.builds;pathFX.clear();fx=null;lastPointer=null;rebuild();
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
 function commitPath(start,end){if(!start||!end||!isPath())return;const queue=isQueue();if(queue){const preview=pathPlan(start,end);if(!preview.ok){toast(preview.reason);updateGhost();invalidate();return}}const r=queue?M.placeQueue(state,start,end):M.placePaths(state,selected,start,end);if(!r.ok){toast(r.reason);updateGhost();invalidate();return}pathFX.add(r.tiles,performance.now(),settings.pathMotion);lastPointer=null;rebuild();toast((queue?'Laid queue · ':'Laid ')+r.count+' tile'+(r.count===1?'':'s')+' · $'+r.cost.toLocaleString('en-US')+(queue&&r.reason==='Connect to public path'?' · Connected':''))}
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
    node.title=label;node.setAttribute('aria-label',label);
    $('ride-world-markers').append(node);rideMarkers.set(key,node);
   }
   if(trackOwner)node.trackOwner=trackOwner;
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
  for(const b of buildingProjects){const stage=M.constructionStatus(b,state.minutes);if(!stage)continue;const f=M.footprint(b.id,b.x,b.z,b.rot),item=M.items[b.id];marker(M.ownerKey(b)+':build',(f.x+f.w/2)*2,Math.max(3.1,(item.height||3.2)+.5),(f.z+f.h/2)*2,item.name+' construction time remaining',constructionETA(stage))}
  for(const [key,node] of rideMarkers)if(!visible.has(key)){node.remove();rideMarkers.delete(key)}
 }
 // Thought history is independent of visible DOM nodes: panning away or
 // exceeding the bubble cap never retriggers an unchanged thought.
 const thoughtHistory=new Map(),THOUGHT_HOLD=2400,THOUGHT_LIFETIME=3000;
 function clearThoughts(){for(const e of thoughtNodes.values())e.remove();thoughtNodes.clear();thoughtHistory.clear()}
 function paintThoughts(now){
  const mode=settings.thoughtDisplay;
  if(!inPark||!S.available||mode==='hidden'){if(thoughtNodes.size||thoughtHistory.size)clearThoughts();return}
  const changedOnly=mode==='change';
  const box=canvas.getBoundingClientRect(),live=new Set(),seen=changedOnly?new Set():null,max=phone.matches?12:24;
  let shown=0;
  for(const g of visitors.guests){
   let opacity=1;
   if(changedOnly){
    seen.add(g.id);let previous=thoughtHistory.get(g.id);
    if(!previous||previous.thought!==g.thought){previous={thought:g.thought,until:now+THOUGHT_LIFETIME};thoughtHistory.set(g.id,previous)}
    const remaining=previous.until-now;
    if(remaining<=0)continue;
    if(settings.motion&&!reduced)opacity=Math.min(1,remaining/(THOUGHT_LIFETIME-THOUGHT_HOLD));
   }
   if(g.externalDelay>0||(g.stage==='shopInside'&&g.shopSeat==null))continue;
   const t=V.thoughts[g.thought];if(!t)continue;
   const head=g.rideBasis?g.rideBasis.up:[0,1,0],h=g.stage==='riding'&&!g.accessibleSeat?1.30*g.scale:g.mobility==='wheelchair'?1.65:1.70*g.scale+.25;
   const p=S.project(g.x+head[0]*h,(g.y||0)+head[1]*h,g.z+head[2]*h);
   if(!p||p.x<box.left+12||p.x>box.right-12||p.y<box.top+15||p.y>box.bottom-15)continue;
   if(p.span>70&&g.id%3!==0&&g.id!==selectedGuest)continue;if(shown>=max&&g.id!==selectedGuest)continue;shown++;live.add(g.id);
   let e=thoughtNodes.get(g.id);if(!e){e=document.createElement('div');e.className='guest-thought';$('guest-thoughts').append(e);thoughtNodes.set(g.id,e)}
   if(e.dataset.thought!==g.thought){e.dataset.thought=g.thought;e.dataset.color=t.color;e.textContent=t.icon;e.title=t.label}
   const transform='translate('+Math.round(p.x)+'px,'+Math.round(p.y)+'px) translate(-50%,-100%)';
   if(e.style.transform!==transform)e.style.transform=transform;
   const alpha=String(Math.round(opacity*100)/100);if(e.style.opacity!==alpha)e.style.opacity=alpha;
  }
  for(const [id,e] of thoughtNodes)if(!live.has(id)){e.remove();thoughtNodes.delete(id)}
  if(seen)for(const id of thoughtHistory.keys())if(!seen.has(id))thoughtHistory.delete(id);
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
 function paintGuestDetail(){
  const g=visitors.guests.find(x=>x.id===selectedGuest);if(!g){if(selectedGuest!==null)closeGuest();return}
  $('visitor-name').textContent=g.name+' · '+g.age+' years';
  $('visitor-profile').textContent=g.ageGroup+' · '+(g.gender==='male'?'Male':'Female')+' · '+g.accessibility;
  $('visitor-thought').textContent=V.thoughts[g.thought].icon+'  '+V.thoughts[g.thought].label;
  $('visitor-destination').textContent=visitors.destinationRoute(g).label;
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
  $('staff-name').textContent=worker.name+' · '+worker.age;
  $('staff-profile').textContent=worker.role+' · '+worker.stars+'/5 stars · '+ParkStaff.walkingPace(worker).toFixed(2)+' units/s';
  $('staff-needs').textContent='Hunger '+Math.round(worker.hunger)+'% · Happiness '+Math.round(worker.mood)+'% · Stamina '+Math.round(worker.stamina)+'%';
  $('staff-task').textContent=patrolDraft?(patrolDraft.first===null?'Tap the first patrol point on a path':'Tap the second patrol point on a connected path'):
   worker.rest?({approach:'Walking to lounge',enter:'Entering lounge',resting:'Resting in lounge',exit:'Returning to work'}[worker.rest.phase]):
   worker.routes?'Patrolling':worker.record.patrol?'Patrol disconnected':worker.target===null&&worker.node===null?'Waiting for paving':'Walking the paths';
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
  if(worker.stage==='staffResting')$('staff-marker').hidden=true;
  else placeStaffMarker('staff-marker',worker.x,worker.z);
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
  else toast('Choose a different path tile connected to this mechanic and the first point');
  paintStaff();invalidate();
 }
 // Recruitment UI roles are presentation-only until their simulation is implemented.
 const recruitmentRoles=[
  {id:'mechanic',name:'Mechanic',icon:'⚙',description:'Keep attractions running and maintain park equipment.'},
  {id:'janitor',name:'Janitor',icon:'✦',description:'Keep paths, facilities and public spaces clean.'},
  {id:'security',name:'Security',icon:'⬟',description:'Help maintain a safe and orderly park.'},
  {id:'medic',name:'Medic',icon:'✚',description:'Provide first aid and visitor care.'},
  {id:'scientist',name:'Scientist',icon:'⚗',description:'Research new attractions and improvements.'},
  {id:'entertainer',name:'Entertainer',icon:'★',description:'Bring energy and enjoyment to visitors.'}
 ];
 const recruitmentPortraits={
  maya:{hair:'#302337',light:'#d99e77',skin:'#b9815d',shirt:'#397f89',bg:'#345d72',style:'long'},
  lucas:{hair:'#252d39',light:'#edbb98',skin:'#d7a07b',shirt:'#436d9d',bg:'#3c587c',style:'short'},
  sam:{hair:'#3b2a25',light:'#c18c68',skin:'#a06b4c',shirt:'#437f79',bg:'#315f60',style:'curl'}
 };
 let recruitmentRole='mechanic';
 function recruitmentElement(tag,cls,value){
  const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=value;return el;
 }
 function recruitmentPortrait(id){
  const p=recruitmentPortraits[id]||recruitmentPortraits.sam;
  const el=recruitmentElement('div','recruitment-portrait');
  el.setAttribute('aria-hidden','true');
  const back=p.style==='long'?'<path d="M24 46Q19 12 48 10Q78 10 73 47L79 77H19Z" fill="'+p.hair+'"/>':'';
  const hair=p.style==='long'?'<path d="M26 43Q19 17 42 12Q68 5 73 34L66 43Q62 24 48 23Q36 37 26 43Z" />':p.style==='curl'?'<path d="M24 39Q16 30 25 21Q23 11 37 12Q43 3 54 12Q68 7 72 20Q83 24 72 39L66 31Q52 38 40 24L30 39Z"/>':'<path d="M25 39Q18 21 32 14Q53 3 70 17Q80 27 71 39L65 30Q47 32 36 23L29 39Z"/>';
  const glasses=id==='lucas'?'<g fill="none" stroke="#394755" stroke-width="1.8"><rect x="30" y="40" width="15" height="10" rx="3"/><rect x="51" y="40" width="15" height="10" rx="3"/><path d="M45 44H51"/></g>':'';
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
  setRecruitmentRole('mechanic');
  if(!recruitmentDialog.open)recruitmentDialog.showModal();
  invalidate();
 }
 function paintRecruitment(){
  const role=recruitmentRoles.find(r=>r.id===recruitmentRole);
  const list=$('recruitment-list');list.replaceChildren();
  const candidates=Object.entries(M.staffCandidates);
  const available=candidates.filter(([id])=>!crew.workers.some(worker=>worker.record.id===id)).length;
  $('recruitment-role-title').textContent=role.name+' applicants';
  $('recruitment-role-description').textContent=role.description;
  $('recruitment-available').textContent=role.id==='mechanic'?available+' available':'Coming soon';
  $('recruitment-budget').textContent='$'+Math.floor(state.cash).toLocaleString('en-US');
  list.classList.toggle('recruitment-unavailable',role.id!=='mechanic');
  if(role.id!=='mechanic'){
   const empty=recruitmentElement('div','recruitment-empty'),icon=recruitmentElement('span','recruitment-empty-icon',role.icon);
   icon.setAttribute('aria-hidden','true');
   empty.append(icon,recruitmentElement('h4','',role.name+' recruitment is coming soon'),recruitmentElement('p','','This role will become available in a future staff update.'));list.append(empty);return;
  }
  for(const [id,candidate] of candidates){
   const card=recruitmentElement('article','recruitment-applicant'),header=recruitmentElement('div','recruitment-applicant-head'),identity=recruitmentElement('div','recruitment-identity');
   const name=recruitmentElement('h4','',candidate.name),age=recruitmentElement('p','',candidate.age+' years old · Mechanic');
   identity.append(name,age);header.append(recruitmentPortrait(id),identity);
   const rating=recruitmentElement('div','recruitment-rating');
   const stars=recruitmentElement('span','recruitment-stars','★'.repeat(candidate.stars)+'☆'.repeat(5-candidate.stars));stars.setAttribute('aria-hidden','true');
   rating.append(stars,recruitmentElement('span','',candidate.stars+'/5 skill'));
   const stats=recruitmentElement('dl','recruitment-stats');
   for(const [label,value] of [['Walking pace',candidate.pace+' units/s'],['Hunger',candidate.hunger+'%'],['Condition','Rested']]){
    stats.append(recruitmentElement('dt','',label),recruitmentElement('dd','',value));
   }
   const hired=crew.workers.some(worker=>worker.record.id===id);
   const button=recruitmentElement('button','primary recruitment-hire',hired?'Already hired':state.cash<candidate.cost?'Need $'+candidate.cost:'Hire · $'+candidate.cost);
   button.type='button';button.disabled=hired||state.cash<candidate.cost;
   button.setAttribute('aria-label',hired?candidate.name+' already hired':state.cash<candidate.cost?'Not enough cash to hire '+candidate.name:'Hire '+candidate.name+' for $'+candidate.cost);
   button.addEventListener('click',()=>{
    const result=crew.hire(selectedStructure,id);
    $('recruitment-status').textContent=result.ok?candidate.name+' hired. Start the clock to see them walk.':result.reason;
    if(result.ok){paintClock();paintRecruitment();invalidate();$('recruitment-close').focus();}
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
  selectedStructure=null;$('structure-panel').hidden=true;document.querySelector('.bottom-tools').hidden=false;document.querySelector('.camera-tools').hidden=false;$('build-status').hidden=false;syncViewport();invalidate();
 }
 function inspectStructure(p){
  let b=S.hitStructure(p.x,p.y,state.builds);
  if(!b){
   const tile=tileAt(p);
   const ground=tile&&M.inside(tile.x,tile.z)?state.builds[occupied.get(M.tileKey(tile))]:null;
   if(M.items[ground?.id]?.cat==='paths')b=ground;
  }
  if(!b){if(selectedStructure)closeStructure();return}
  selectStructure(b);
  if(M.items[b.id]?.recruitment&&!M.constructing(b))openRecruitment();
 }
 function selectStructure(b){
  clearTool();category=null;$('category-panel').hidden=true;selectedStructure=b;$('structure-panel').hidden=false;document.querySelector('.bottom-tools').hidden=true;document.querySelector('.camera-tools').hidden=true;$('build-status').hidden=true;paintStructure(true);syncViewport();invalidate();
 }
 function canEditStructure(b){
  if(crew.protects(b)){toast('Let staff leave the lounge before editing it or its access');return false}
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
  canvas.classList.add('building');syncPlacement();updateGhost();invalidate();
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
  statusText((plan.ok?place+reset:plan.reason)+(!phone.matches&&M.wheelRotates(b.id)?' · Scroll rotates · Shift+scroll zooms':''),!plan.ok);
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
  state.builds=plan.builds;pathFX.clear();fx=null;clearTool();rebuild();
  if(i.track){beginTrack(b);toast(i.name+' moved · Draw a new circuit and queue');return}
  selectStructure(b);
  toast(i.name+' moved'+(i.ride?' · Build a new queue':''));
 }
 function trashStructure(){if(selectedStructure)requestDemolition([selectedStructure],false)}
 function paintLounge(lounge){
  const list=$('lounge-occupants');
  $('lounge-capacity').textContent=lounge.occupants.length+' / '+lounge.capacity+' inside';
  $('lounge-empty').hidden=!!lounge.occupants.length;
  const present=new Set(lounge.occupants);
  for(const [worker,row] of loungeRows)if(!present.has(worker)){row.item.remove();loungeRows.delete(worker);}
  for(const worker of lounge.occupants){
   let row=loungeRows.get(worker);
   if(!row){
    const item=document.createElement('li'),name=document.createElement('strong');
    const info=document.createElement('span'),button=document.createElement('button');
    name.textContent=worker.name;button.type='button';button.textContent='Send back';
    button.setAttribute('aria-label','Send '+worker.name+' back to work');
    button.onclick=()=>{
     if(crew.eject(worker)){
      paintStructure();paintStaff();invalidate();
      $('structure-close').focus({preventScroll:true});
     }
    };
    item.append(name,info,button);list.append(item);
    row={item,info};loungeRows.set(worker,row);
   }
   row.info.textContent='Stamina '+Math.round(worker.stamina)+'% · Happiness '+Math.round(worker.mood)+'%';
  }
 }
 function paintCarnival(game,force){
  const playing=game.players.length,waiting=game.waiting.length,def=game.def;
  $('carnival-status').textContent=M.isDown(game.build)?
   (game.evacuating?'Closing · finishing the session':'Closed'):
   !game.ready?'Connect the front to gate-connected plaza paving':
   ParkCarnival.condition(game)<def.maintenance.threshold?'Maintenance needed':
   playing?'Game in progress':waiting?'Waiting to start':'Ready for players';
  $('carnival-counts').textContent=playing+' / '+def.capacity+' playing · '+waiting+' / '+ParkCarnival.limit(game)+' waiting or on their way';
  $('carnival-stats').textContent=game.sessions+' games · $'+game.revenue+' revenue · '+Math.round(ParkCarnival.condition(game))+'% condition';
  $('carnival-staffing').textContent=def.staffRequired?def.staffRequired+' staff required':'Self-service';
  $('carnival-open').textContent=game.build.open===false?'Open game':'Close game';
  $('carnival-service').textContent='Service · $'+def.maintenance.cost;
  $('carnival-service').disabled=!!playing||ParkCarnival.condition(game)>=100||state.cash<def.maintenance.cost;
  if(force||document.activeElement!==$('carnival-wait'))$('carnival-wait').value=ParkCarnival.limit(game);
 }
 function currentCarnival(){
  return selectedStructure&&visitors.carnival.games.get(M.ownerKey(selectedStructure));
 }
 // Shared, compact slider presentation for every revenue-generating building.
 const priceControls=['ride-price','carnival-price','shop-price'];
 function paintPrice(b){
  const item=M.items[b.id],id=item.ride?'ride-price':item.carnival?'carnival-price':item.service?'shop-price':null;
  for(const key of priceControls)$(key+'-control').hidden=key!==id||M.defaultGuestPrice(b)===null;
  if(!id||M.defaultGuestPrice(b)===null)return;
  const value=M.guestPrice(b);
  $(id).value=String(value);$(id+'-value').textContent=value?'$'+value:'Free';
  $(id).setAttribute('aria-valuetext',value?'$'+value:'Free');
  $(id+'-reset').disabled=value===M.defaultGuestPrice(b);
  $(id+'-reset').title='Restore default ($'+M.defaultGuestPrice(b)+')';
  if(id==='shop-price')$(id+'-control').querySelector('label').textContent=item.service.indoor?'Visit fee':'Price per '+(item.service.unit||'item');
 }
 function paintStructure(force=false){
  const b=selectedStructure;if(!b)return;
  const i=M.items[b.id],r=visitors.rides.rides.get(M.ownerKey(b));
  paintPrice(b);
  if(force){
   if(S.preview)S.preview(b,$('structure-preview'));
   const tags=$('structure-tags');
   tags.replaceChildren(...M.buildingTags(b.id).map(label=>{
    const chip=document.createElement('li');
    chip.textContent=label;
    return chip;
   }));
   tags.hidden=!tags.children.length;
  }
  const game=visitors.carnival.games.get(M.ownerKey(b));
  const construction=M.constructionStatus(b,state.minutes);
  const serviceState=i.service?visitors.facilities.get(M.ownerKey(b)):null;
  const stateName=M.buildingState(b,r||game||(serviceState?{ready:serviceState.available}:null)),indicator=$('building-state');
   const maintainable=M.maintainable(b),reasons=M.downReasons(b);
   $('building-maintenance').hidden=!maintainable;
   if(maintainable){
    $('building-condition').textContent=M.condition(b).toFixed(1)+'%';
    $('building-down-reasons').textContent=reasons.map(reason=>({manual:'Manual closure',breakdown:'Breakdown',hazard:'Hazard'}[reason])).join(' · ')||'No shutdown reasons';
    $('building-manual').hidden=!!r||!!game;
    $('building-manual').textContent=b.open===false?'Open building':'Close building';
    $('building-repair').hidden=!!game;
    $('building-repair').textContent='Repair · 
  indicator.dataset.state=stateName;
  indicator.textContent={active:'Active',closing:M.isDown(b)?'Closing':'Reopening',closed:'Closed',hazard:'Hazard closure',
   broken:'Broken down',construction:'Under construction',setup:'Awaiting access'}[stateName];
  $('structure-name').textContent=i.name;$('structure-size').textContent=i.w+' × '+i.h+' tiles';
  $('recruitment-open').hidden=!i.recruitment||M.constructing(b);
  $('ride-controls').hidden=!r;$('structure-basic').hidden=!!r||!!game;
  $('carnival-controls').hidden=!game;
  if(game){
   $('shop-visit-controls').hidden=true;$('lounge-inspector').hidden=true;
   paintCarnival(game,force);if(construction)$('carnival-status').textContent='Under construction · '+constructionETA(construction);return;
  }
  const shop=visitors.shops.shops.get(M.ownerKey(b));
  const indoor=i.service?.indoor;
  $('shop-visit-controls').hidden=!indoor;
  const lounge=crew.loungeInfo(b);
  $('lounge-inspector').hidden=!lounge;
  if(i.amenity){
   const facility=visitors.facilities.get(M.ownerKey(b));
   $('structure-basic').textContent=facility?.available?facility.occupied+' / '+facility.capacity+' seated · '+facility.reserved+' on their way':'Connect the bench front to a public path';
   return;
  }
  if(lounge){
   $('structure-basic').textContent=construction?'Under construction · '+constructionETA(construction):lounge.connected?'Staff rest area':'Connect the lounge entrance to a public path';
   paintLounge(lounge);return;
  }
  if(indoor&&shop){
   const capacity=visitors.shops.capacity(shop),duration=visitors.shops.duration(shop);
   const project=M.constructionStatus(b,state.minutes);
   const occupied=shop.indoorGuests.length;
   $('structure-basic').textContent=project?'Under construction · '+constructionETA(project):
    !shop.access?'Face the entrance toward a path connected to the park gate':
    M.isDown(b)?'Closed':occupied>=capacity?(visitors.shops.queueCapacity(shop)&&shop.line.length<visitors.shops.queueCapacity(shop)?'Full · Waiting area available':'Full · Visitors will choose another activity'):(Object.keys(shop.def.effects||{}).length?'Open for service':'Open for browsing');
   const waiting=visitors.shops.queueCapacity(shop);
   $('shop-occupancy').textContent=occupied+' / '+capacity+' occupied'+(waiting?' · '+shop.line.length+' / '+waiting+' waiting · '+shop.served+' served':'');
   if(shop.def.slots?.length){const seated=shop.indoorGuests.filter(g=>g.shopSeat!=null).length;$('shop-occupancy').textContent+=' · '+seated+' / '+shop.def.slots.length+' terrace · '+shop.served+' served';}
   if(force){
    $('visitCapacity').max=shop.def.maxCapacity??M.visitLimits.visitCapacity[1];
    $('visitSeconds').title=shop.def.durationRange?'Default random '+shop.def.durationRange.map(v=>v*2).join('–')+' park minutes; editing sets a fixed duration':'Visit duration in simulation seconds';
    $('visitCapacity').value=capacity;
    $('visitSeconds').value=duration;
   }
   return;
  }
  if(i.service){
   $('structure-basic').textContent=construction?'Under construction · '+constructionETA(construction):shop?.access?'$'+M.guestPrice(b)+' per '+shop.def.unit+' · '+shop.line.length+' / '+shop.def.capacity+' in line · '+shop.served+' served · $'+shop.revenue+' revenue':'Face the counter toward a path connected to the park gate';
   return;
  }
  if(!r){const project=M.constructionStatus(b,state.minutes);if(i.recruitment&&project){$('structure-basic').textContent='Building Recruitment Centre · '+constructionETA(project);return}$('structure-basic').textContent=i.ride?.operational===false?'Construction preview · Ride not operating yet. Build its queue and exit using the normal tools. Cost: $'+i.cost.toLocaleString('en-US'):'Construction cost: $'+i.cost.toLocaleString('en-US');return}
  $('track-resume').hidden=!b.route||b.route.complete;
  const project=M.constructionStatus(b,state.minutes);
  $('ride-status').textContent=stateName==='closing'?
   (r.phase==='running'?'Finishing current ride':'Clearing the queue'):
   stateName==='closed'?'Closed':stateName==='broken'?'Broken down':stateName==='hazard'?'Hazard closure':project?(project.shell<1?'Building structure':M.items[b.id].construction?.style==='assembly'?'Installing ride components':'Installing track')+' · '+constructionETA(project):
   b.route&&!b.route.complete?'Track incomplete':!r.ready?(r.warnings.length>1?'Connect queue and exit':r.warnings[0]?.label||'Connect ride access'):
   r.def.wheel?(r.phase==='running'?'Indexing next gondola':'Boarding / unloading gondola'):r.phase==='running'?'Running':'Boarding / waiting';
  $('ride-capacity').textContent=r.riders.length+' / '+r.def.slots.length;$('ride-queue').textContent=r.queue.length+' / '+r.queueCapacity;
  $('ride-condition').textContent=Math.round(r.condition)+'%';$('seat-meter').style.width=(100*r.riders.length/r.def.slots.length)+'%';$('queue-meter').style.width=(100*r.queue.length/Math.max(1,r.queueCapacity))+'%';$('condition-meter').style.width=r.condition+'%';$('ride-status').dataset.state=stateName==='active'?(r.phase==='running'?'running':'loading'):stateName;$('ride-cycles').textContent=String(r.cycles);$('ride-revenue').textContent='$'+r.revenue.toLocaleString('en-US');
  $('ride-open').textContent=b.open===false?'Open ride':'Close ride';$('ride-open').setAttribute('aria-pressed',String(b.open!==false));
 }
 for(const [key,[min,max]] of Object.entries(M.visitLimits)){
  const input=$(key);
  input.min=min;input.max=max;
  input.addEventListener('change',()=>{
   if(!selectedStructure)return;
   M.setVisitSetting(selectedStructure,key,input.valueAsNumber);
   const shop=visitors.shops.shops.get(M.ownerKey(selectedStructure));
   if(shop)input.value=key==='visitCapacity'?visitors.shops.capacity(shop):visitors.shops.duration(shop);
   paintStructure();
  });
 }
 $('building-manual').onclick=()=>{const b=selectedStructure;if(b&&M.setDownReason(b,'manual',b.open!==false)){paintStructure();invalidate()}};
 $('building-repair').onclick=()=>{const b=selectedStructure;if(b&&!$('building-repair').disabled&&M.repairBuilding(b,state)){paintClock();paintStructure();invalidate()}};
 $('structure-close').onclick=closeStructure;
 $('structure-move').onclick=beginMove;
 $('structure-trash').onclick=trashStructure;
 $('track-resume').onclick=()=>{if(selectedStructure?.route&&!selectedStructure.route.complete)beginTrack(selectedStructure)};
 $('track-undo').onclick=undoPoint;
 $('land-mode').onclick=()=>{if(!isLand())return;pathDrag=null;landMode=landMode==='rectangle'?'brush':'rectangle';landModeUI();lastPointer=null;updateGhost();invalidate()};
 for(const id of priceControls){
  const input=$(id);input.max=M.PRICE_MAX;
  input.addEventListener('input',()=>{if(selectedStructure&&!$(id+'-control').hidden&&M.setGuestPrice(selectedStructure,input.valueAsNumber))paintStructure()});
  $(id+'-reset').onclick=()=>{if(selectedStructure&&!$(id+'-control').hidden&&M.resetGuestPrice(selectedStructure))paintStructure()};
 }
 $('carnival-open').onclick=()=>{
  const game=currentCarnival();if(!game)return;
  M.setDownReason(game.build,'manual',game.build.open!==false);
  game.evacuating=M.isDown(game.build)&&!!(game.players.length||game.exiting.length||game.waiting.some(e=>e.arrival));
  paintStructure();invalidate();
 };
 $('carnival-service').onclick=()=>{
  const game=currentCarnival();
  if(game&&visitors.carnival.service(game,state)){paintClock();paintStructure();invalidate()}
 };
 $('carnival-wait').onchange=()=>{
  const game=currentCarnival(),value=$('carnival-wait').valueAsNumber;
  if(game&&Number.isFinite(value)){
   game.build.waitLimit=Math.max(1,game.waiting.length,Math.min(8,Math.round(value)));
  }
  paintStructure(true);
 };
 $('ride-open').onclick=()=>{
  if(!selectedStructure)return;
  const r=visitors.rides.rides.get(M.ownerKey(selectedStructure));
  visitors.setRideOpen(r,selectedStructure.open===false);
  paintStructure();invalidate();
 };
 function openSettings(){audioEnabled.checked=audioSettings.enabled;audioVolume.value=String(Math.round(audioSettings.volume*100));$('audio-volume-value').textContent=audioVolume.value+'%';q.value=String(settings.quality);motion.checked=settings.motion;pathMotion.checked=settings.pathMotion;thoughtDisplay.value=settings.thoughtDisplay;settingsDialog.showModal()}
 function applySettings(){const before=settings.thoughtDisplay;settings=M.prefs({quality:+q.value,motion:motion.checked,pathMotion:pathMotion.checked,thoughtDisplay:thoughtDisplay.value},reduced);if(before!==settings.thoughtDisplay)clearThoughts();if(!M.write(store,M.PREF,settings))toast('Settings applied for this session only');invalidate()}
 function mobilePreview(){return (touchUI.matches||touchSeen)&&placementActive()&&!trackEdit&&!removing&&!patrolDraft&&(!!moving||!!selected&&!isPath()&&!isLand())}
 function syncMobileControls(){
  const touch=(touchUI.matches||touchSeen)&&placementActive(),preview=mobilePreview();
  document.body.classList.toggle('touch-placement',touch);
  $('mobile-place').hidden=!preview;$('mobile-place').disabled=!mobileTile;
  $('mobile-pan').hidden=!touch;$('mobile-pan').setAttribute('aria-pressed',String(mobilePan));
  $('mobile-pan').textContent=mobilePan?'Move camera ✓':'Move camera';
  if(touch)$('pan-mode').textContent=preview?'Cancel':'Done';
  else if(placementActive())$('pan-mode').textContent=moving?'× Cancel move':'✓ Done';
 }
 function positionMobile(p){const t=tileAt(p);if(t)mobileTile=t;lastPointer=null;updateGhost();invalidate()}
 function resetPointerGesture(){gesture=false;pinchDistance=0;touchLocked=false;canvas.classList.remove('dragging')}
 // Shortest signed twist across the ±π seam.
 function touchTwist(before,after){const a=Math.atan2(before[1].y-before[0].y,before[1].x-before[0].x),b=Math.atan2(after[1].y-after[0].y,after[1].x-after[0].x);return Math.atan2(Math.sin(b-a),Math.cos(b-a))}
 function cameraChange(fn){if(!inPark||!S.available)return;pathDrag=null;fn();updateGhost();invalidate()}
 function rotateBuild(step=1){if(trackEdit||removing||patrolDraft||(moving?M.items[moving.build.id].cat==='paths':!selected||isPath()||isLand()))return false;rotation=((ghost?.rot??rotation)+(step===-1?3:1))%4;manualRotation=true;updateGhost();invalidate();return true}
 $('staff-close').onclick=closeStaff;
 $('staff-patrol').onclick=()=>{if(selectedStaff){patrolDraft=patrolDraft?null:{first:null};paintStaff();invalidate();}};
 $('staff-clear-patrol').onclick=()=>{if(selectedStaff){delete selectedStaff.record.patrol;selectedStaff.routes=null;paintStaff();invalidate();}};
 $('recruitment-open').onclick=openRecruitment;
 $('recruitment-close').onclick=()=>recruitmentDialog.close();
 $('visitor-close').addEventListener('click',closeGuest);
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
 q.addEventListener('change',applySettings);motion.addEventListener('change',applySettings);pathMotion.addEventListener('change',applySettings);thoughtDisplay.addEventListener('change',applySettings);$('done-settings').addEventListener('click',()=>settingsDialog.close());$('reset-settings').addEventListener('click',()=>{audioEnabled.checked=true;audioVolume.value='55';applyAudioSettings();q.value=phone.matches?'0.75':'1';motion.checked=!reduced;pathMotion.checked=!reduced;thoughtDisplay.value='always';applySettings()});
 $('return-menu').addEventListener('click',()=>menuDialog.showModal());$('stay').addEventListener('click',()=>menuDialog.close());$('leave').addEventListener('click',()=>{menuDialog.close();showTitle()});$('save-leave').onclick=()=>openSave(true);
 for(const b of document.querySelectorAll('[data-speed]'))b.addEventListener('click',()=>{state.speed=+b.dataset.speed;paintClock();invalidate()});
 for(const b of document.querySelectorAll('[data-cat]'))b.addEventListener('click',()=>setCategory(category===b.dataset.cat?null:b.dataset.cat));$('close-panel').addEventListener('click',()=>{const key=category;setCategory(null);document.querySelector('[data-cat="'+key+'"]')?.focus()});
 $('mobile-view').onclick=()=>{
  const button=$('mobile-view');
  const expanded=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!expanded));
  syncViewport();
 };
 $('pan-mode').onclick=()=>{const wasPlacement=placementActive();clearTool();if(wasPlacement){const button=selectedStructure?$('structure-close'):category?document.querySelector('[data-cat="'+category+'"]'):$('pan-mode');button?.focus({preventScroll:true})}};$('cam-left').onclick=()=>cameraChange(()=>S.rotate(-Math.PI/8));$('cam-right').onclick=()=>cameraChange(()=>S.rotate(Math.PI/8));$('cam-in').onclick=()=>cameraChange(()=>S.zoom(.8));$('cam-out').onclick=()=>cameraChange(()=>S.zoom(1.25));$('cam-home').onclick=()=>cameraChange(()=>S.fit(state.parcels));$('cam-overview').onclick=()=>cameraChange(()=>S.overview());$('build-rotate').onclick=()=>rotateBuild();
 $('mobile-pan').onclick=()=>{if(!active()||pointers.size)return;mobilePan=!mobilePan;pathDrag=null;lastPointer=null;updateGhost();invalidate()};
 $('mobile-place').onclick=()=>{if(!active()||pointers.size||!mobilePreview()||!mobileTile)return;build(null,false,mobileTile);updateGhost();invalidate()};
 $('bulldoze').onclick=()=>{if(!S.available)return;const next=!removing;closeStaff();setCategory(null);removing=next;$('pan-mode').setAttribute('aria-pressed',String(!next));$('bulldoze').setAttribute('aria-pressed',String(next));canvas.classList.toggle('building',next);syncPlacement();updateGhost();invalidate()};
 function point(e){return {x:e.clientX,y:e.clientY}}
 function active(){return inPark&&S.available&&!settingsDialog.open&&!menuDialog.open&&!saveDialog.open&&!recruitmentDialog.open&&!demolitionDialog.open}
 canvas.addEventListener('contextmenu',e=>{if(inPark)e.preventDefault()});
 canvas.addEventListener('auxclick',e=>{if(active()&&e.button===1)e.preventDefault()});
 function placementWheel(e){
  if(!active())return;e.preventDefault();
  if(!e.deltaY)return;
  const id=moving?.build.id??selected;
  const rotate=!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!trackEdit&&!removing&&!patrolDraft&&M.wheelRotates(id)&&!pointers.size;
  // Refresh snapped frontage at the current pointer before applying a manual turn.
  lastPointer=point(e);
  if(rotate){updateGhost();rotateBuild(e.deltaY>0?1:-1);return}
  cameraChange(()=>S.zoom(Math.exp(Math.max(-300,Math.min(300,e.deltaY))*.0015)));
 }
 canvas.addEventListener('wheel',placementWheel,{passive:false});
 canvas.addEventListener('pointerdown',e=>{
  if(!active()||e.button>2)return;e.preventDefault();
  if(!pointers.size){gesture=e.button!==0||e.altKey;pinchDistance=0;touchLocked=false;pathDrag=null}
  const p=point(e),touch=e.pointerType==='touch',record={...p,startX:p.x,startY:p.y,button:e.button,touch,queuePan:false};
  pointers.set(e.pointerId,record);try{canvas.setPointerCapture(e.pointerId)}catch{}
   if(touch)touchSeen=true;else if(!touchLocked)mobileTile=null;
   if(pointers.size>1){gesture=true;touchLocked=true;pathDrag=null;const a=[...pointers.values()];pinchDistance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);lastPointer=null;updateGhost();invalidate();return}
   if(touch&&mobilePan&&placementActive()){gesture=true;lastPointer=null;updateGhost();invalidate();return}
   // A stationary first contact may be the start of a pinch, not a placement tap.
   if(touch&&mobilePreview()){lastPointer=null;updateGhost();invalidate();return}
  else if(removing&&!gesture&&e.button===0){const start=tileAt(p);if(start)pathDrag={start,pointerId:e.pointerId,demolition:true}}
  else if((isPath()||isLand())&&!gesture&&e.button===0){
   let start=tileAt(p);
   if(touch&&isQueue()){start=touchQueueStart(p,start);record.queuePan=!start}
   if(start){pathDrag={start,pointerId:e.pointerId,touchQueue:touch&&isQueue()};if(isLand()&&landMode==='brush'){pathDrag.plots=new Map();extendLandStroke(pathDrag,start)}}
  }
  lastPointer=record.queuePan||gesture?null:p;updateGhost();invalidate()
 });
 canvas.addEventListener('pointermove',e=>{
  if(!active())return;const p=point(e),old=pointers.get(e.pointerId);
   if(e.pointerType==='touch'&&!old)return;
   if(touchLocked&&old){
    const before=[...pointers.values()];pointers.set(e.pointerId,{...old,...p,moved:true});
    if(pointers.size===2){const a=[...pointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinchDistance>4&&d>4){S.zoom(pinchDistance/d);S.rotate(touchTwist(before,a))}pinchDistance=d;S.pan((a[0].x+a[1].x-before[0].x-before[1].x)/2,(a[0].y+a[1].y-before[0].y-before[1].y)/2)}
    lastPointer=null;canvas.classList.add('dragging');updateGhost();invalidate();return;
   }
   if(old?.touch&&mobilePan&&placementActive()){pointers.set(e.pointerId,{...old,...p,moved:true});S.pan(p.x-old.x,p.y-old.y);lastPointer=null;canvas.classList.add('dragging');updateGhost();invalidate();return}
   if(old?.touch&&mobilePreview()){const moved=old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>8;pointers.set(e.pointerId,{...old,...p,moved});if(moved)positionMobile(p);return}
   if(e.pointerType!=='touch')mobileTile=null;
   lastPointer=p;
   if(old){
   const dx=p.x-old.x,dy=p.y-old.y;
   pointers.set(e.pointerId,{...old,...p,moved:old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>(old.touch?8:5)});
   if(!pathDrag){
    const wasGesture=gesture;if(Math.hypot(p.x-old.startX,p.y-old.startY)>(old.touch?8:5))gesture=true;
    if(gesture){if(old.button===1)S.pan(dx,dy);else if(old.button===2){if(old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>5){S.rotate((old.moved?dx:p.x-old.startX)*.008)}}else if(e.altKey)S.rotate(dx*.008);else if(old.touch&&!wasGesture)S.pan(p.x-old.startX,p.y-old.startY);else S.pan(dx,dy)}
   }
   canvas.classList.toggle('dragging',gesture);
   if((old.touch&&(gesture||old.queuePan))||old.button===1||old.button===2)lastPointer=null;
  }
  if(pathDrag?.pointerId===e.pointerId&&pathDrag.plots&&!gesture)extendLandStroke(pathDrag,tileAt(p));
  updateGhost();invalidate()
 });
 function finish(e,cancel=false){
  const old=pointers.get(e.pointerId);if(!old)return;pointers.delete(e.pointerId);
   if(touchLocked){pathDrag=null;lastPointer=null;if(!pointers.size)resetPointerGesture();else if(pointers.size===2){const a=[...pointers.values()];pinchDistance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}updateGhost();invalidate();return}
   if(old.touch&&(mobilePan&&placementActive()||mobilePreview())){if(!cancel&&active()&&!mobilePan&&mobilePreview())positionMobile(point(e));if(!pointers.size)resetPointerGesture();lastPointer=null;updateGhost();invalidate();return}
   if(!cancel&&old.button===2&&!old.moved&&active()&&Math.hypot(e.clientX-old.startX,e.clientY-old.startY)<=5&&(trackEdit||moving||selected||removing||patrolDraft)){gesture=true;pathDrag=null;lastPointer=null;if(trackEdit){undoPoint();updateGhost();invalidate()}else if(patrolDraft){patrolDraft=null;paintStaff();invalidate()}else setCategory(null)}
  else if(!cancel&&!gesture&&!pointers.size&&old.button===0&&!old.moved&&active()&&Math.hypot(e.clientX-old.startX,e.clientY-old.startY)<=(old.touch?8:5)&&equipRideAccess(point(e))){pathDrag=null;}
  else if(pathDrag?.pointerId===e.pointerId){
   const drag=pathDrag,start=drag.start;pathDrag=null;
   if(!cancel&&!gesture&&!pointers.size&&active()){
    const end=pathEnd(point(e),drag);
    if(drag.demolition){if(end&&(old.moved||end.x!==start.x||end.z!==start.z)){const selection=M.demolitionSelection(state,start,end);requestDemolition(selection.objects,true)}else build(point(e),old.touch);}
    else {
    // A tap on an existing endpoint is a harmless no-op; a fresh entrance can lay one tile.
    if(!(drag.touchQueue&&end&&end.x===start.x&&end.z===start.z&&M.queueStart(state,start,occupied)?.chain.length))(isLand()?commitLand:commitPath)(start,end,drag);
    }
   }else{updateGhost();invalidate()}
  }else if(!cancel&&!gesture&&!pointers.size&&old.button===0&&!old.queuePan&&active())build(point(e),e.pointerType==='touch');
  if(!pointers.size)resetPointerGesture()
  if(e.pointerType==='touch'){lastPointer=null;updateGhost();invalidate()}
 }
 canvas.addEventListener('pointerup',e=>finish(e));canvas.addEventListener('pointercancel',e=>finish(e,true));canvas.addEventListener('lostpointercapture',e=>finish(e,true));canvas.addEventListener('pointerleave',()=>{if(!pointers.size){lastPointer=null;updateGhost();invalidate()}});
 document.addEventListener('keydown',e=>{if(!inPark||settingsDialog.open||menuDialog.open||saveDialog.open||recruitmentDialog.open||demolitionDialog.open||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='escape'){if(patrolDraft){patrolDraft=null;paintStaff();invalidate()}else if(selectedStaff)closeStaff();else if(selectedStructure)closeStructure();else if(trackEdit||moving||selected||removing)clearTool();else if(selectedGuest!==null)closeGuest();else if(category)setCategory(null);else menuDialog.showModal();return}
 if(!S.available)return;const moves={arrowleft:[35,0],a:[35,0],arrowright:[-35,0],d:[-35,0],arrowup:[0,35],w:[0,35],arrowdown:[0,-35],s:[0,-35]};if(moves[k]){e.preventDefault();cameraChange(()=>S.pan(...moves[k]))}else if(k==='q'||k==='e'){e.preventDefault();cameraChange(()=>S.rotate(k==='q'?-.13:.13))}else if(k==='+'||k==='='){e.preventDefault();cameraChange(()=>S.zoom(.87))}else if(k==='-'){e.preventDefault();cameraChange(()=>S.zoom(1.15))}else if(k==='r')rotateBuild()});
 function frame(now){raf=0;if(document.hidden){stopParkAudio();last=0;return}const dt=last?Math.min((now-last)/1000,.35):0;last=now;const paused=settingsDialog.open||menuDialog.open||saveDialog.open||recruitmentDialog.open||demolitionDialog.open,run=!paused&&(!inPark||state.speed>0);
 if(inPark&&run){visitors.setCap(phone.matches?20:36);visitors.tick(dt*state.speed);crew.tick(dt*state.speed);if(crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||now-lastGuestPaint>=500){dirty=true}if(now-lastGuestPaint>=500){lastGuestPaint=now;paintGuests();paintStructure();paintStaff();if(selectedGuest!==null)paintGuestDetail()}const previousMinutes=state.minutes;state.minutes+=dt*2*state.speed;if(settings.pathMotion&&audio.ready()&&buildingProjects.length){const cues=ParkAudio.trackCues(buildingProjects,M,ParkCoaster,previousMinutes,state.minutes);if(cues.length){const rect=canvas.getBoundingClientRect();for(const cue of cues)audio.enqueueCue(cue,now,S,rect)}}if(buildingProjects.length){dirty=true;if(M.finishConstruction(buildingProjects,state.minutes)){rebuild();paintStructure()}}const m=Math.floor(state.minutes);if(m!==lastMinute){M.tickWear(state.builds,m-lastMinute);lastMinute=m;paintClock();dirty=true}}
 const pathCues=pathFX.takeCues(now);
 if(inPark&&!paused&&!loadDialog.open&&audio.ready()&&pathCues.length){const rect=canvas.getBoundingClientRect();for(const group of pathCues){const cue=ParkAudio.pathCue(group,S,rect);if(cue)audio.enqueueCue(cue,now,S,rect)}}
 updateParkAudio(now,run,paused||loadDialog.open);
 if(!inPark&&run&&settings.motion){angle=(angle+dt*.15)%(Math.PI*2);dirty=true}
 const hadFX=!!fx;fx=inPark?pathFX.frame(now,settings.pathMotion):null;if(fx||hadFX)dirty=true;
 const flowing=inPark&&run&&settings.motion&&!reduced&&S.waterAnimating?.();
 if(inPark&&run&&(S.hoardingAnimating?.()||flowing))dirty=true;
 if(dirty){lastTriangles=S.draw(!inPark,angle,settings.quality,state.builds,ghost,editMode(),revision,fx,worldPeople(),settings.motion&&!reduced,visitors.rides.rides,selectedStructure,state.minutes,visitors.transport?.vehicles||[],state.parcels,isLand(),visitors.carnival.games,settings.pathMotion)||0;renderCount++;paintRideMarkers();paintThoughts(now);paintStaffMarkers();if(selectedGuest!==null)paintGuestRoute(now,run);dirty=false}
 // Paused parks still expire visible thought bubbles without redrawing WebGL.
 else if(inPark&&settings.thoughtDisplay==='change'&&thoughtNodes.size)paintThoughts(now);
 if(inPark){if(!perfStart)perfStart=now;if(now-perfStart>=800){$('perf-fps').textContent=Math.round(renderCount*1000/Math.max(1,now-perfStart))+' FPS';$('perf-tris').textContent=lastTriangles.toLocaleString('en-US')+' tris';renderCount=0;perfStart=now}}
 const wallMotion=inPark&&run&&S.hoardingAnimating?.();
 if(fx||wallMotion||flowing&&!phone.matches||(!inPark&&run&&settings.motion)||inPark&&run&&(crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||buildingProjects.length)&&!phone.matches)raf=requestAnimationFrame(frame);
 else if(inPark)wake=setTimeout(()=>{wake=0;raf=requestAnimationFrame(frame)},run&&(flowing||crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||buildingProjects.length)?17:180);
 else last=0;
 }
 function ensureFrame(){if(wake){clearTimeout(wake);wake=0}if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
 for(const d of [settingsDialog,menuDialog,saveDialog,loadDialog,recruitmentDialog])d.addEventListener('close',invalidate);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopParkAudio();pathFX.discardCues();if(raf)cancelAnimationFrame(raf);if(wake)clearTimeout(wake);raf=0;wake=0;last=0}else invalidate()});
 window.addEventListener('resize',()=>{syncViewport();invalidate()});
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>syncViewport());for(const selector of ['.topbar','.clock','.bottom'])observer.observe(document.querySelector(selector))}
 document.querySelector('.game-updates').open=!phone.matches;
 refreshLoad();ensureFrame();
})();
+M.repairCost(b);
    $('building-repair').disabled=!!construction||!!(r&&(r.queue.length||r.riders.length||r.evacuating))||M.condition(b)>=100&&!b.breakdown||state.cash<M.repairCost(b);
   }
  indicator.dataset.state=stateName;
  indicator.textContent={active:'Active',closing:b.open===false?'Closing':'Reopening',closed:'Closed',
   broken:'Broken down',construction:'Under construction',setup:'Awaiting access'}[stateName];
  $('structure-name').textContent=i.name;$('structure-size').textContent=i.w+' × '+i.h+' tiles';
  $('recruitment-open').hidden=!i.recruitment||M.constructing(b);
  $('ride-controls').hidden=!r;$('structure-basic').hidden=!!r||!!game;
  $('carnival-controls').hidden=!game;
  if(game){
   $('shop-visit-controls').hidden=true;$('lounge-inspector').hidden=true;
   paintCarnival(game,force);if(construction)$('carnival-status').textContent='Under construction · '+constructionETA(construction);return;
  }
  const shop=visitors.shops.shops.get(M.ownerKey(b));
  const indoor=i.service?.indoor;
  $('shop-visit-controls').hidden=!indoor;
  const lounge=crew.loungeInfo(b);
  $('lounge-inspector').hidden=!lounge;
  if(i.amenity){
   const facility=visitors.facilities.get(M.ownerKey(b));
   $('structure-basic').textContent=facility?.available?facility.occupied+' / '+facility.capacity+' seated · '+facility.reserved+' on their way':'Connect the bench front to a public path';
   return;
  }
  if(lounge){
   $('structure-basic').textContent=construction?'Under construction · '+constructionETA(construction):lounge.connected?'Staff rest area':'Connect the lounge entrance to a public path';
   paintLounge(lounge);return;
  }
  if(indoor&&shop){
   const capacity=visitors.shops.capacity(shop),duration=visitors.shops.duration(shop);
   const project=M.constructionStatus(b,state.minutes);
   const occupied=shop.indoorGuests.length;
   $('structure-basic').textContent=project?'Under construction · '+constructionETA(project):
    !shop.access?'Face the entrance toward a path connected to the park gate':
    b.open===false?'Closed':occupied>=capacity?(visitors.shops.queueCapacity(shop)&&shop.line.length<visitors.shops.queueCapacity(shop)?'Full · Waiting area available':'Full · Visitors will choose another activity'):(Object.keys(shop.def.effects||{}).length?'Open for service':'Open for browsing');
   const waiting=visitors.shops.queueCapacity(shop);
   $('shop-occupancy').textContent=occupied+' / '+capacity+' occupied'+(waiting?' · '+shop.line.length+' / '+waiting+' waiting · '+shop.served+' served':'');
   if(shop.def.slots?.length){const seated=shop.indoorGuests.filter(g=>g.shopSeat!=null).length;$('shop-occupancy').textContent+=' · '+seated+' / '+shop.def.slots.length+' terrace · '+shop.served+' served';}
   if(force){
    $('visitCapacity').max=shop.def.maxCapacity??M.visitLimits.visitCapacity[1];
    $('visitSeconds').title=shop.def.durationRange?'Default random '+shop.def.durationRange.map(v=>v*2).join('–')+' park minutes; editing sets a fixed duration':'Visit duration in simulation seconds';
    $('visitCapacity').value=capacity;
    $('visitSeconds').value=duration;
   }
   return;
  }
  if(i.service){
   $('structure-basic').textContent=construction?'Under construction · '+constructionETA(construction):shop?.access?'$'+M.guestPrice(b)+' per '+shop.def.unit+' · '+shop.line.length+' / '+shop.def.capacity+' in line · '+shop.served+' served · $'+shop.revenue+' revenue':'Face the counter toward a path connected to the park gate';
   return;
  }
  if(!r){const project=M.constructionStatus(b,state.minutes);if(i.recruitment&&project){$('structure-basic').textContent='Building Recruitment Centre · '+constructionETA(project);return}$('structure-basic').textContent=i.ride?.operational===false?'Construction preview · Ride not operating yet. Build its queue and exit using the normal tools. Cost: $'+i.cost.toLocaleString('en-US'):'Construction cost: $'+i.cost.toLocaleString('en-US');return}
  $('track-resume').hidden=!b.route||b.route.complete;
  const project=M.constructionStatus(b,state.minutes);
  $('ride-status').textContent=stateName==='closing'?
   (r.phase==='running'?'Finishing current ride':'Clearing the queue'):
   stateName==='closed'?'Closed':project?(project.shell<1?'Building structure':M.items[b.id].construction?.style==='assembly'?'Installing ride components':'Installing track')+' · '+constructionETA(project):
   b.route&&!b.route.complete?'Track incomplete':!r.ready?(r.warnings.length>1?'Connect queue and exit':r.warnings[0]?.label||'Connect ride access'):
   r.def.wheel?(r.phase==='running'?'Indexing next gondola':'Boarding / unloading gondola'):r.phase==='running'?'Running':'Boarding / waiting';
  $('ride-capacity').textContent=r.riders.length+' / '+r.def.slots.length;$('ride-queue').textContent=r.queue.length+' / '+r.queueCapacity;
  $('ride-condition').textContent=Math.round(r.condition)+'%';$('seat-meter').style.width=(100*r.riders.length/r.def.slots.length)+'%';$('queue-meter').style.width=(100*r.queue.length/Math.max(1,r.queueCapacity))+'%';$('condition-meter').style.width=r.condition+'%';$('ride-status').dataset.state=stateName==='active'?(r.phase==='running'?'running':'loading'):stateName;$('ride-cycles').textContent=String(r.cycles);$('ride-revenue').textContent='$'+r.revenue.toLocaleString('en-US');
  $('ride-open').textContent=b.open===false?'Open ride':'Close ride';$('ride-open').setAttribute('aria-pressed',String(b.open!==false));
 }
 for(const [key,[min,max]] of Object.entries(M.visitLimits)){
  const input=$(key);
  input.min=min;input.max=max;
  input.addEventListener('change',()=>{
   if(!selectedStructure)return;
   M.setVisitSetting(selectedStructure,key,input.valueAsNumber);
   const shop=visitors.shops.shops.get(M.ownerKey(selectedStructure));
   if(shop)input.value=key==='visitCapacity'?visitors.shops.capacity(shop):visitors.shops.duration(shop);
   paintStructure();
  });
 }
 $('structure-close').onclick=closeStructure;
 $('structure-move').onclick=beginMove;
 $('structure-trash').onclick=trashStructure;
 $('track-resume').onclick=()=>{if(selectedStructure?.route&&!selectedStructure.route.complete)beginTrack(selectedStructure)};
 $('track-undo').onclick=undoPoint;
 $('land-mode').onclick=()=>{if(!isLand())return;pathDrag=null;landMode=landMode==='rectangle'?'brush':'rectangle';landModeUI();lastPointer=null;updateGhost();invalidate()};
 for(const id of priceControls){
  const input=$(id);input.max=M.PRICE_MAX;
  input.addEventListener('input',()=>{if(selectedStructure&&!$(id+'-control').hidden&&M.setGuestPrice(selectedStructure,input.valueAsNumber))paintStructure()});
  $(id+'-reset').onclick=()=>{if(selectedStructure&&!$(id+'-control').hidden&&M.resetGuestPrice(selectedStructure))paintStructure()};
 }
 $('carnival-open').onclick=()=>{
  const game=currentCarnival();if(!game)return;
  game.build.open=game.build.open===false;
  game.evacuating=!game.build.open&&!!(game.players.length||game.exiting.length||game.waiting.some(e=>e.arrival));
  paintStructure();invalidate();
 };
 $('carnival-service').onclick=()=>{
  const game=currentCarnival();
  if(game&&visitors.carnival.service(game,state)){paintClock();paintStructure();invalidate()}
 };
 $('carnival-wait').onchange=()=>{
  const game=currentCarnival(),value=$('carnival-wait').valueAsNumber;
  if(game&&Number.isFinite(value)){
   game.build.waitLimit=Math.max(1,game.waiting.length,Math.min(8,Math.round(value)));
  }
  paintStructure(true);
 };
 $('ride-open').onclick=()=>{
  if(!selectedStructure)return;
  const r=visitors.rides.rides.get(M.ownerKey(selectedStructure));
  visitors.setRideOpen(r,selectedStructure.open===false);
  paintStructure();invalidate();
 };
 function openSettings(){audioEnabled.checked=audioSettings.enabled;audioVolume.value=String(Math.round(audioSettings.volume*100));$('audio-volume-value').textContent=audioVolume.value+'%';q.value=String(settings.quality);motion.checked=settings.motion;pathMotion.checked=settings.pathMotion;thoughtDisplay.value=settings.thoughtDisplay;settingsDialog.showModal()}
 function applySettings(){const before=settings.thoughtDisplay;settings=M.prefs({quality:+q.value,motion:motion.checked,pathMotion:pathMotion.checked,thoughtDisplay:thoughtDisplay.value},reduced);if(before!==settings.thoughtDisplay)clearThoughts();if(!M.write(store,M.PREF,settings))toast('Settings applied for this session only');invalidate()}
 function mobilePreview(){return (touchUI.matches||touchSeen)&&placementActive()&&!trackEdit&&!removing&&!patrolDraft&&(!!moving||!!selected&&!isPath()&&!isLand())}
 function syncMobileControls(){
  const touch=(touchUI.matches||touchSeen)&&placementActive(),preview=mobilePreview();
  document.body.classList.toggle('touch-placement',touch);
  $('mobile-place').hidden=!preview;$('mobile-place').disabled=!mobileTile;
  $('mobile-pan').hidden=!touch;$('mobile-pan').setAttribute('aria-pressed',String(mobilePan));
  $('mobile-pan').textContent=mobilePan?'Move camera ✓':'Move camera';
  if(touch)$('pan-mode').textContent=preview?'Cancel':'Done';
  else if(placementActive())$('pan-mode').textContent=moving?'× Cancel move':'✓ Done';
 }
 function positionMobile(p){const t=tileAt(p);if(t)mobileTile=t;lastPointer=null;updateGhost();invalidate()}
 function resetPointerGesture(){gesture=false;pinchDistance=0;touchLocked=false;canvas.classList.remove('dragging')}
 // Shortest signed twist across the ±π seam.
 function touchTwist(before,after){const a=Math.atan2(before[1].y-before[0].y,before[1].x-before[0].x),b=Math.atan2(after[1].y-after[0].y,after[1].x-after[0].x);return Math.atan2(Math.sin(b-a),Math.cos(b-a))}
 function cameraChange(fn){if(!inPark||!S.available)return;pathDrag=null;fn();updateGhost();invalidate()}
 function rotateBuild(step=1){if(trackEdit||removing||patrolDraft||(moving?M.items[moving.build.id].cat==='paths':!selected||isPath()||isLand()))return false;rotation=((ghost?.rot??rotation)+(step===-1?3:1))%4;manualRotation=true;updateGhost();invalidate();return true}
 $('staff-close').onclick=closeStaff;
 $('staff-patrol').onclick=()=>{if(selectedStaff){patrolDraft=patrolDraft?null:{first:null};paintStaff();invalidate();}};
 $('staff-clear-patrol').onclick=()=>{if(selectedStaff){delete selectedStaff.record.patrol;selectedStaff.routes=null;paintStaff();invalidate();}};
 $('recruitment-open').onclick=openRecruitment;
 $('recruitment-close').onclick=()=>recruitmentDialog.close();
 $('visitor-close').addEventListener('click',closeGuest);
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
 q.addEventListener('change',applySettings);motion.addEventListener('change',applySettings);pathMotion.addEventListener('change',applySettings);thoughtDisplay.addEventListener('change',applySettings);$('done-settings').addEventListener('click',()=>settingsDialog.close());$('reset-settings').addEventListener('click',()=>{audioEnabled.checked=true;audioVolume.value='55';applyAudioSettings();q.value=phone.matches?'0.75':'1';motion.checked=!reduced;pathMotion.checked=!reduced;thoughtDisplay.value='always';applySettings()});
 $('return-menu').addEventListener('click',()=>menuDialog.showModal());$('stay').addEventListener('click',()=>menuDialog.close());$('leave').addEventListener('click',()=>{menuDialog.close();showTitle()});$('save-leave').onclick=()=>openSave(true);
 for(const b of document.querySelectorAll('[data-speed]'))b.addEventListener('click',()=>{state.speed=+b.dataset.speed;paintClock();invalidate()});
 for(const b of document.querySelectorAll('[data-cat]'))b.addEventListener('click',()=>setCategory(category===b.dataset.cat?null:b.dataset.cat));$('close-panel').addEventListener('click',()=>{const key=category;setCategory(null);document.querySelector('[data-cat="'+key+'"]')?.focus()});
 $('mobile-view').onclick=()=>{
  const button=$('mobile-view');
  const expanded=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!expanded));
  syncViewport();
 };
 $('pan-mode').onclick=()=>{const wasPlacement=placementActive();clearTool();if(wasPlacement){const button=selectedStructure?$('structure-close'):category?document.querySelector('[data-cat="'+category+'"]'):$('pan-mode');button?.focus({preventScroll:true})}};$('cam-left').onclick=()=>cameraChange(()=>S.rotate(-Math.PI/8));$('cam-right').onclick=()=>cameraChange(()=>S.rotate(Math.PI/8));$('cam-in').onclick=()=>cameraChange(()=>S.zoom(.8));$('cam-out').onclick=()=>cameraChange(()=>S.zoom(1.25));$('cam-home').onclick=()=>cameraChange(()=>S.fit(state.parcels));$('cam-overview').onclick=()=>cameraChange(()=>S.overview());$('build-rotate').onclick=()=>rotateBuild();
 $('mobile-pan').onclick=()=>{if(!active()||pointers.size)return;mobilePan=!mobilePan;pathDrag=null;lastPointer=null;updateGhost();invalidate()};
 $('mobile-place').onclick=()=>{if(!active()||pointers.size||!mobilePreview()||!mobileTile)return;build(null,false,mobileTile);updateGhost();invalidate()};
 $('bulldoze').onclick=()=>{if(!S.available)return;const next=!removing;closeStaff();setCategory(null);removing=next;$('pan-mode').setAttribute('aria-pressed',String(!next));$('bulldoze').setAttribute('aria-pressed',String(next));canvas.classList.toggle('building',next);syncPlacement();updateGhost();invalidate()};
 function point(e){return {x:e.clientX,y:e.clientY}}
 function active(){return inPark&&S.available&&!settingsDialog.open&&!menuDialog.open&&!saveDialog.open&&!recruitmentDialog.open&&!demolitionDialog.open}
 canvas.addEventListener('contextmenu',e=>{if(inPark)e.preventDefault()});
 canvas.addEventListener('auxclick',e=>{if(active()&&e.button===1)e.preventDefault()});
 function placementWheel(e){
  if(!active())return;e.preventDefault();
  if(!e.deltaY)return;
  const id=moving?.build.id??selected;
  const rotate=!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&!trackEdit&&!removing&&!patrolDraft&&M.wheelRotates(id)&&!pointers.size;
  // Refresh snapped frontage at the current pointer before applying a manual turn.
  lastPointer=point(e);
  if(rotate){updateGhost();rotateBuild(e.deltaY>0?1:-1);return}
  cameraChange(()=>S.zoom(Math.exp(Math.max(-300,Math.min(300,e.deltaY))*.0015)));
 }
 canvas.addEventListener('wheel',placementWheel,{passive:false});
 canvas.addEventListener('pointerdown',e=>{
  if(!active()||e.button>2)return;e.preventDefault();
  if(!pointers.size){gesture=e.button!==0||e.altKey;pinchDistance=0;touchLocked=false;pathDrag=null}
  const p=point(e),touch=e.pointerType==='touch',record={...p,startX:p.x,startY:p.y,button:e.button,touch,queuePan:false};
  pointers.set(e.pointerId,record);try{canvas.setPointerCapture(e.pointerId)}catch{}
   if(touch)touchSeen=true;else if(!touchLocked)mobileTile=null;
   if(pointers.size>1){gesture=true;touchLocked=true;pathDrag=null;const a=[...pointers.values()];pinchDistance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);lastPointer=null;updateGhost();invalidate();return}
   if(touch&&mobilePan&&placementActive()){gesture=true;lastPointer=null;updateGhost();invalidate();return}
   // A stationary first contact may be the start of a pinch, not a placement tap.
   if(touch&&mobilePreview()){lastPointer=null;updateGhost();invalidate();return}
  else if(removing&&!gesture&&e.button===0){const start=tileAt(p);if(start)pathDrag={start,pointerId:e.pointerId,demolition:true}}
  else if((isPath()||isLand())&&!gesture&&e.button===0){
   let start=tileAt(p);
   if(touch&&isQueue()){start=touchQueueStart(p,start);record.queuePan=!start}
   if(start){pathDrag={start,pointerId:e.pointerId,touchQueue:touch&&isQueue()};if(isLand()&&landMode==='brush'){pathDrag.plots=new Map();extendLandStroke(pathDrag,start)}}
  }
  lastPointer=record.queuePan||gesture?null:p;updateGhost();invalidate()
 });
 canvas.addEventListener('pointermove',e=>{
  if(!active())return;const p=point(e),old=pointers.get(e.pointerId);
   if(e.pointerType==='touch'&&!old)return;
   if(touchLocked&&old){
    const before=[...pointers.values()];pointers.set(e.pointerId,{...old,...p,moved:true});
    if(pointers.size===2){const a=[...pointers.values()],d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);if(pinchDistance>4&&d>4){S.zoom(pinchDistance/d);S.rotate(touchTwist(before,a))}pinchDistance=d;S.pan((a[0].x+a[1].x-before[0].x-before[1].x)/2,(a[0].y+a[1].y-before[0].y-before[1].y)/2)}
    lastPointer=null;canvas.classList.add('dragging');updateGhost();invalidate();return;
   }
   if(old?.touch&&mobilePan&&placementActive()){pointers.set(e.pointerId,{...old,...p,moved:true});S.pan(p.x-old.x,p.y-old.y);lastPointer=null;canvas.classList.add('dragging');updateGhost();invalidate();return}
   if(old?.touch&&mobilePreview()){const moved=old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>8;pointers.set(e.pointerId,{...old,...p,moved});if(moved)positionMobile(p);return}
   if(e.pointerType!=='touch')mobileTile=null;
   lastPointer=p;
   if(old){
   const dx=p.x-old.x,dy=p.y-old.y;
   pointers.set(e.pointerId,{...old,...p,moved:old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>(old.touch?8:5)});
   if(!pathDrag){
    const wasGesture=gesture;if(Math.hypot(p.x-old.startX,p.y-old.startY)>(old.touch?8:5))gesture=true;
    if(gesture){if(old.button===1)S.pan(dx,dy);else if(old.button===2){if(old.moved||Math.hypot(p.x-old.startX,p.y-old.startY)>5){S.rotate((old.moved?dx:p.x-old.startX)*.008)}}else if(e.altKey)S.rotate(dx*.008);else if(old.touch&&!wasGesture)S.pan(p.x-old.startX,p.y-old.startY);else S.pan(dx,dy)}
   }
   canvas.classList.toggle('dragging',gesture);
   if((old.touch&&(gesture||old.queuePan))||old.button===1||old.button===2)lastPointer=null;
  }
  if(pathDrag?.pointerId===e.pointerId&&pathDrag.plots&&!gesture)extendLandStroke(pathDrag,tileAt(p));
  updateGhost();invalidate()
 });
 function finish(e,cancel=false){
  const old=pointers.get(e.pointerId);if(!old)return;pointers.delete(e.pointerId);
   if(touchLocked){pathDrag=null;lastPointer=null;if(!pointers.size)resetPointerGesture();else if(pointers.size===2){const a=[...pointers.values()];pinchDistance=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)}updateGhost();invalidate();return}
   if(old.touch&&(mobilePan&&placementActive()||mobilePreview())){if(!cancel&&active()&&!mobilePan&&mobilePreview())positionMobile(point(e));if(!pointers.size)resetPointerGesture();lastPointer=null;updateGhost();invalidate();return}
   if(!cancel&&old.button===2&&!old.moved&&active()&&Math.hypot(e.clientX-old.startX,e.clientY-old.startY)<=5&&(trackEdit||moving||selected||removing||patrolDraft)){gesture=true;pathDrag=null;lastPointer=null;if(trackEdit){undoPoint();updateGhost();invalidate()}else if(patrolDraft){patrolDraft=null;paintStaff();invalidate()}else setCategory(null)}
  else if(!cancel&&!gesture&&!pointers.size&&old.button===0&&!old.moved&&active()&&Math.hypot(e.clientX-old.startX,e.clientY-old.startY)<=(old.touch?8:5)&&equipRideAccess(point(e))){pathDrag=null;}
  else if(pathDrag?.pointerId===e.pointerId){
   const drag=pathDrag,start=drag.start;pathDrag=null;
   if(!cancel&&!gesture&&!pointers.size&&active()){
    const end=pathEnd(point(e),drag);
    if(drag.demolition){if(end&&(old.moved||end.x!==start.x||end.z!==start.z)){const selection=M.demolitionSelection(state,start,end);requestDemolition(selection.objects,true)}else build(point(e),old.touch);}
    else {
    // A tap on an existing endpoint is a harmless no-op; a fresh entrance can lay one tile.
    if(!(drag.touchQueue&&end&&end.x===start.x&&end.z===start.z&&M.queueStart(state,start,occupied)?.chain.length))(isLand()?commitLand:commitPath)(start,end,drag);
    }
   }else{updateGhost();invalidate()}
  }else if(!cancel&&!gesture&&!pointers.size&&old.button===0&&!old.queuePan&&active())build(point(e),e.pointerType==='touch');
  if(!pointers.size)resetPointerGesture()
  if(e.pointerType==='touch'){lastPointer=null;updateGhost();invalidate()}
 }
 canvas.addEventListener('pointerup',e=>finish(e));canvas.addEventListener('pointercancel',e=>finish(e,true));canvas.addEventListener('lostpointercapture',e=>finish(e,true));canvas.addEventListener('pointerleave',()=>{if(!pointers.size){lastPointer=null;updateGhost();invalidate()}});
 document.addEventListener('keydown',e=>{if(!inPark||settingsDialog.open||menuDialog.open||saveDialog.open||recruitmentDialog.open||demolitionDialog.open||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='escape'){if(patrolDraft){patrolDraft=null;paintStaff();invalidate()}else if(selectedStaff)closeStaff();else if(selectedStructure)closeStructure();else if(trackEdit||moving||selected||removing)clearTool();else if(selectedGuest!==null)closeGuest();else if(category)setCategory(null);else menuDialog.showModal();return}
 if(!S.available)return;const moves={arrowleft:[35,0],a:[35,0],arrowright:[-35,0],d:[-35,0],arrowup:[0,35],w:[0,35],arrowdown:[0,-35],s:[0,-35]};if(moves[k]){e.preventDefault();cameraChange(()=>S.pan(...moves[k]))}else if(k==='q'||k==='e'){e.preventDefault();cameraChange(()=>S.rotate(k==='q'?-.13:.13))}else if(k==='+'||k==='='){e.preventDefault();cameraChange(()=>S.zoom(.87))}else if(k==='-'){e.preventDefault();cameraChange(()=>S.zoom(1.15))}else if(k==='r')rotateBuild()});
 function frame(now){raf=0;if(document.hidden){stopParkAudio();last=0;return}const dt=last?Math.min((now-last)/1000,.35):0;last=now;const paused=settingsDialog.open||menuDialog.open||saveDialog.open||recruitmentDialog.open||demolitionDialog.open,run=!paused&&(!inPark||state.speed>0);
 if(inPark&&run){visitors.setCap(phone.matches?20:36);visitors.tick(dt*state.speed);crew.tick(dt*state.speed);if(crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||now-lastGuestPaint>=500){dirty=true}if(now-lastGuestPaint>=500){lastGuestPaint=now;paintGuests();paintStructure();paintStaff();if(selectedGuest!==null)paintGuestDetail()}const previousMinutes=state.minutes;state.minutes+=dt*2*state.speed;if(settings.pathMotion&&audio.ready()&&buildingProjects.length){const cues=ParkAudio.trackCues(buildingProjects,M,ParkCoaster,previousMinutes,state.minutes);if(cues.length){const rect=canvas.getBoundingClientRect();for(const cue of cues)audio.enqueueCue(cue,now,S,rect)}}if(buildingProjects.length){dirty=true;if(M.finishConstruction(buildingProjects,state.minutes)){rebuild();paintStructure()}}const m=Math.floor(state.minutes);if(m!==lastMinute){lastMinute=m;paintClock();dirty=true}}
 const pathCues=pathFX.takeCues(now);
 if(inPark&&!paused&&!loadDialog.open&&audio.ready()&&pathCues.length){const rect=canvas.getBoundingClientRect();for(const group of pathCues){const cue=ParkAudio.pathCue(group,S,rect);if(cue)audio.enqueueCue(cue,now,S,rect)}}
 updateParkAudio(now,run,paused||loadDialog.open);
 if(!inPark&&run&&settings.motion){angle=(angle+dt*.15)%(Math.PI*2);dirty=true}
 const hadFX=!!fx;fx=inPark?pathFX.frame(now,settings.pathMotion):null;if(fx||hadFX)dirty=true;
 const flowing=inPark&&run&&settings.motion&&!reduced&&S.waterAnimating?.();
 if(inPark&&run&&(S.hoardingAnimating?.()||flowing))dirty=true;
 if(dirty){lastTriangles=S.draw(!inPark,angle,settings.quality,state.builds,ghost,editMode(),revision,fx,worldPeople(),settings.motion&&!reduced,visitors.rides.rides,selectedStructure,state.minutes,visitors.transport?.vehicles||[],state.parcels,isLand(),visitors.carnival.games,settings.pathMotion)||0;renderCount++;paintRideMarkers();paintThoughts(now);paintStaffMarkers();if(selectedGuest!==null)paintGuestRoute(now,run);dirty=false}
 // Paused parks still expire visible thought bubbles without redrawing WebGL.
 else if(inPark&&settings.thoughtDisplay==='change'&&thoughtNodes.size)paintThoughts(now);
 if(inPark){if(!perfStart)perfStart=now;if(now-perfStart>=800){$('perf-fps').textContent=Math.round(renderCount*1000/Math.max(1,now-perfStart))+' FPS';$('perf-tris').textContent=lastTriangles.toLocaleString('en-US')+' tris';renderCount=0;perfStart=now}}
 const wallMotion=inPark&&run&&S.hoardingAnimating?.();
 if(fx||wallMotion||flowing&&!phone.matches||(!inPark&&run&&settings.motion)||inPark&&run&&(crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||buildingProjects.length)&&!phone.matches)raf=requestAnimationFrame(frame);
 else if(inPark)wake=setTimeout(()=>{wake=0;raf=requestAnimationFrame(frame)},run&&(flowing||crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||buildingProjects.length)?17:180);
 else last=0;
 }
 function ensureFrame(){if(wake){clearTimeout(wake);wake=0}if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
 for(const d of [settingsDialog,menuDialog,saveDialog,loadDialog,recruitmentDialog])d.addEventListener('close',invalidate);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopParkAudio();pathFX.discardCues();if(raf)cancelAnimationFrame(raf);if(wake)clearTimeout(wake);raf=0;wake=0;last=0}else invalidate()});
 window.addEventListener('resize',()=>{syncViewport();invalidate()});
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>syncViewport());for(const selector of ['.topbar','.clock','.bottom'])observer.observe(document.querySelector(selector))}
 document.querySelector('.game-updates').open=!phone.matches;
 refreshLoad();ensureFrame();
})();

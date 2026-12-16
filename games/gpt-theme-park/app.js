'use strict';
(()=>{
 const $=id=>document.getElementById(id),M=ParkModel,S=ParkScene,canvas=$('world'),store={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
 const cameraCompass=ParkCameraCompass.create({root:$('camera-hud'),button:$('camera-compass'),zoomLabel:$('camera-zoom-level'),getHeading:()=>S.getCameraHeading?.(),getZoomPercent:()=>S.getZoomPercent?.(),isOverviewCrowd:()=>S.isOverviewCrowd?.(),onReset:()=>{if(active()&&!loadDialog.open&&!insightMaximize.active)cameraChange(()=>{S.resetHeading();if(phone.matches)S.entrance();else S.fit(state.parcels)})}});
 const V=ParkVisitors,T=ParkTrack;let trackEdit=null,moving=null,addonParent=null,buildingProjects=[],eyedropper=false;const rideMarkers=new Map();let visitors=V.create(),securityOffices=null,securityCameras=null,cameraAssignment=null,lastGuestPaint=0,selectedStructure=null,renderCount=0,perfStart=0,lastTriangles=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,phone=matchMedia('(max-width:760px) and (orientation:portrait)');
 let settings=M.prefs(M.read(store,M.PREF)||(phone.matches?{quality:.75}:null),reduced),state=M.defaults(),inPark=false,category=null,selected=null,rotation=0,manualRotation=false,removing=false,ghost=null,lastPointer=null,revision=0,occupied=new Map(),toastTimer=0,lastMinute=-1;
 let transportUI=null;
 let crew=ParkStaff.create(state,Math.random,{getDeveloperTuning:()=>settings.developerTuning,onRetrofitComplete,onRetention:notifyRetention,groundMess:()=>visitors.groundMess,wasteFacilities:()=>visitors}),patrolDraft=null;
 const patrolOverlay=ParkPatrolOverlay.create({doc:document,svg:$('staff-patrol-overlay'),scene:S,canvas,color:patrolColor});
 const cameraLinkOverlay=ParkCameraLinkOverlay.create({doc:document,svg:$('camera-link-overlay'),scene:S,canvas,tile:M.TILE,footprint:M.footprint,items:M.items,officeCapacity:b=>({assigned:securityCameras?.assigned(b)??0,capacity:securityOffices?.info(b)?.capacity??M.items[b.id]?.securityOffice?.cameraCapacity})});
 function patrolColor(worker){return ParkStaffPatrol.color(M.staffRoles[worker.roleId]);}
 const recruitmentDialog=$('recruitment-dialog');
 const assignmentSelection=ParkAssignmentSelection.create(()=>crew,(id,x,z,rot)=>({...M.footprint(id,x,z,rot),height:M.items[id]?.height}));
 const assignmentPromptDialog=$('assignment-prompt-dialog');
 const confirmation=ParkConfirmationDialog.create({
  dialog:assignmentPromptDialog,title:$('assignment-prompt-title'),name:$('assignment-prompt-name'),message:$('assignment-prompt-message'),
  detail:$('assignment-prompt-detail'),yes:$('assignment-prompt-yes'),no:$('assignment-prompt-no')
 });
 const assignmentPrompt=ParkAssignmentSelection.createPrompt({
  confirmation,
  getTargets:worker=>crew.assignmentTargets(worker),
  onSelect:(worker,returnTo)=>startAssignment(worker,returnTo),
  onSkip:worker=>{
   $('recruitment-status').textContent=worker.name+(worker.record.assignment?' retains their assignment.':' will choose a ride automatically.');
   $('recruitment-close').focus({preventScroll:true});invalidate();
  }
 });
 const settingsPanel=ParkSettingsDialog.create({$,M,S,store,phone,reduced,getSettings:()=>settings,setSettings:value=>{settings=value},
  getAudioSettings:()=>audioSettings,applyAudioSettings,soundtrack:()=>soundtrack,clearThoughts,toast,invalidate});
 const {dialog:settingsDialog,openSettings}=settingsPanel,menuDialog=$('menu-dialog'),guideDialog=$('guide-dialog'),leaveDialog=$('leave-dialog'),status=$('build-status');
 const saveDialog=$('save-dialog'),loadDialog=$('load-dialog'),demolitionDialog=$('demolition-dialog');
 let audioSettings=ParkAudio.prefs(M.read(store,ParkAudio.PREF));
 const audio=ParkAudio.create(window.AudioContext||window.webkitAudioContext,audioSettings),audioEnabled=$('audio-enabled'),audioVolume=$('audio-volume');
 const soundtrack=ParkSoundtrackUI.connect({document,store,model:M,audio,master:()=>audioSettings});
 let lastAudioScan=-Infinity,audioEmitters=[],carnivalAudioSeen=new WeakMap(),carnivalAudioCamera=null;
 function applyAudioSettings(){audioSettings=ParkAudio.prefs({enabled:audioEnabled.checked,volume:+audioVolume.value/100});audio.configure(audioSettings);$('audio-volume-value').textContent=Math.round(audioSettings.volume*100)+'%';M.write(store,ParkAudio.PREF,audioSettings);if(audioSettings.enabled)audio.unlock();soundtrack.masterChanged();invalidate()}
 function stopParkAudio(){audio.stopAll(true);lastAudioScan=-Infinity;audioEmitters=[];carnivalAudioSeen=new WeakMap();carnivalAudioCamera=null}
 function updateParkAudio(now,run,blocked){
  if(blocked||!inPark||!S.available||!audio.ready()){stopParkAudio();return}
  const camera=run&&settings.immersiveDetail>0?S.immersiveAudioCamera?.():null;
  if(camera!==carnivalAudioCamera){carnivalAudioCamera=camera;carnivalAudioSeen=new WeakMap();lastAudioScan=-Infinity;}
  if(!run){lastAudioScan=-Infinity;audioEmitters=[]}
  else if(now-lastAudioScan>=100){lastAudioScan=now;const rect=canvas.getBoundingClientRect();audioEmitters=ParkAudio.constructionEmitters(buildingProjects,M,S,rect,state.minutes);
   if(camera){const nearby=ParkAudio.carnivalAmbience(visitors.carnival.games,camera,rect,carnivalAudioSeen);audioEmitters.push(...nearby.emitters);for(const cue of nearby.cues)audio.enqueueCue(cue,now,S,rect)}
  }
  // Path placement is a real-time UI animation even with the park clock stopped.
  audio.update(now,audioEmitters,true,sound=>run?(!sound.startsWith('carnival_')||!!camera):sound.startsWith('path_')||sound==='research_discovery');
 }
 function unlockAudio(){audio.unlock();soundtrack.unlock()}
 document.addEventListener('pointerdown',unlockAudio,{capture:true,passive:true});document.addEventListener('keydown',unlockAudio,{capture:true});
 const mapDialogs=ParkMapDialogs.create({$,M,store,document,saveDialog,loadDialog,menuDialog,getPark:()=>({...state,population:ParkPopulationSave.capture(visitors,crew.workers,M)}),showPark,showTitle,toast});
 const {refreshLoad,openSave}=mapDialogs;
 const pointers=new Map();let mobileTile=null,mobilePan=false,touchSeen=false,pathDrag=null,fx=null,lastLayout='';const pathFX=ParkPathFX.create(),growthFX=ParkSceneryGrowth.create();let growthFrame=null,scenerySeed=null;let landMode='rectangle';
 function landModeUI(){$('land-mode').textContent=landMode==='rectangle'?'▧ Rectangle':'✎ Brush';$('land-mode').setAttribute('aria-pressed',String(landMode==='brush'))}
 function extendLandStroke(d,t){if(!d?.plots)return;if(!t||!M.inside(t.x,t.z)){d.last=null;return}M.landStroke(d.plots,d.last||t,t);d.last=t}
 const baseStatus=()=>phone.matches?'Drag to pan · Pinch to zoom · Twist to orbit':'Middle-drag to pan · Right-drag to orbit · Scroll to zoom';
 function editMode(){return !!cameraAssignment||assignmentSelection.active||coasterEditor.active||!!trackEdit||!!moving||!!selected||removing||['paths','rides','play','shops','attractions','scenery','facilities'].includes(category)}
 function isLand(){return selected==='land'}
 function isPath(){return !!selected&&M.items[selected].cat==='paths'}
 function isQueue(){return selected==='queue'}
 function queueBusy(q){const r=q&&visitors.rides.rides.get(M.ownerKey(q.ride));return !!(r&&(r.queue.length||r.riders.length||r.unloading?.length||crew.protectsQueue(r.build)))}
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
 function extendQueueAt(p){
  if(cameraAssignment||assignmentSelection.active||trackEdit||coasterEditor.active||moving||removing||eyedropper||patrolDraft||(selected&&!isQueue()))return false;
  const t=tileAt(p);if(!t)return false;
  const q=M.queueStart(state,t,occupied);
  if(!q?.chain.length)return false;
  if(pathAnchor&&(pathAnchor.start.x!==t.x||pathAnchor.start.z!==t.z))return false;
  if(queueBusy(q)){toast('Close ride and let guests finish before extending queue');return true;}
  if(!isQueue()){setCategory('paths');choose('queue');}
  if(!isQueue())return true;
  pathAnchor={start:{x:q.tail.x,z:q.tail.z},touchQueue:false};
  lastPointer=null;updateGhost();invalidate();return true;
 }
 function equipRideAccess(p,touch=false){
  if(cameraAssignment||assignmentSelection.active||trackEdit||coasterEditor.active||moving||removing||eyedropper||patrolDraft||(selected&& !isPath()))return false;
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
  const tool=port.kind==='queue'||port.kind==='entrance'||port.role==='entrance'?'queue':port.kind==='exit'||port.role==='exit'?'plaza':null;
  if(!tool)return false;
  // Queue shortcuts select the actual entrance/tail, not the raised warning's screen tile.
  // Exit shortcuts likewise anchor plaza paving at the actual exit tile.
  if(selected!==tool){setCategory('paths');choose(tool)}
  if(selected!==tool)return true;
  if(tool==='queue'){
   const q=M.queueStart(state,port,occupied);
   if(q&&!queueBusy(q))pathAnchor={start:{x:q.tail.x,z:q.tail.z},touchQueue:touch};
  }else if(M.owned(state,port.x,port.z)){
   pathAnchor={start:{x:port.x,z:port.z},touchQueue:false};
  }
  lastPointer=null;updateGhost();invalidate();
  return true;
 }
 // Priority preserves temporary relocation and track sessions over the catalogue selection.
 const placementTools=ParkPlacementTools.create([
  {id:'camera-assignment',matches:()=>!!cameraAssignment,preview:previewCameraAssignment,commit:pickCameraOffice,cancel:()=>finishCameraAssignment(false),doneLabel:'Cancel assignment',doneTitle:'Leave unassigned or retain the existing office'},
  {id:'staff-assignment',matches:()=>assignmentSelection.active,preview:previewAssignment,commit:pickAssignment,
   cancel:()=>finishAssignment(false),doneLabel:'Skip · Automatic',doneTitle:'Skip manual assignment and return'},
  {id:'relocation',matches:()=>!!moving,preview:paintMovePreview,commit:commitMove,
   rotate:()=>M.items[moving.build.id].cat!=='paths',middleRotation:()=>moving.build.id,pinnedTouch:()=>true,
   doneLabel:'× Cancel move',doneTitle:'Cancel move'},
  {id:'pillar-track',matches:()=>coasterEditor.active,preview:()=>coasterEditor.move(coasterTarget()),
   commit:(p,touch,tile)=>coasterEditor.worldClick(p,touch,tile),
   directDrag:true,dragStart:(p,touch)=>coasterEditor.directStart(p,touch),
   dragMove:(drag,tile,p)=>coasterEditor.directMove(drag,p),
   dragCommit:()=>invalidate(),dragCancel:drag=>coasterEditor.directCancel(drag),
   cancel:source=>source==='done'?clearTool():coasterEditor.cancelEdit(),
   pinnedTouch:()=>true,doneLabel:'Finish Editing',doneTitle:'Finish editing and keep paid track',ownConfirm:true},
  {id:'custom-track',matches:()=>!!trackEdit,preview:()=>trackGhost(tileAt(lastPointer)),commit:commitTrack,undo:undoPoint,controls:['track-undo']},
  {id:'eyedropper',matches:()=>eyedropper,preview:previewEyedropper,commit:pickEyedropper,doneLabel:'× Cancel pick',doneTitle:'Cancel eyedropper'},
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
  staffHub.setSuppressed(active);
  if(active&&(insight==='cleanliness'||insight==='parkmap'))showInsight(null);
  if(active)closeGuest();
  lastPointer=null;pathDrag=null;
  syncViewport();
  if(active)pan.focus({preventScroll:true});
 }
 function syncViewport(){personInspector.layout();if(inPark)cameraCompass.layout(document.querySelector('.bottom'),$('placement-hud'),window.innerWidth,window.innerHeight);if(!inPark||!phone.matches){document.body.style.removeProperty('--world-top');document.body.style.removeProperty('--world-height');lastLayout='';return}const top=Math.ceil(document.querySelector('.clock').getBoundingClientRect().bottom+4),bottom=Math.floor(placementActive()?window.innerHeight-6:document.querySelector('.bottom').getBoundingClientRect().top-4),height=Math.max(90,bottom-top),key=top+':'+height;if(key===lastLayout)return;lastLayout=key;document.body.style.setProperty('--world-top',top+'px');document.body.style.setProperty('--world-height',height+'px');lastPointer=null;pathDrag=null;updateGhost();invalidate()}

 const titleAnimations=ParkMenuAnimations.create({canvas,screen:$('title-screen'),button:$('title-animation-next'),caption:$('title-scene-caption'),scene:S,invalidate});
 const frames=ParkFrameLoop.create({document,phone,S,getSettings:()=>settings,isInPark:()=>inPark,
  titleBlocked:()=>settingsDialog.open||guideDialog.open||loadDialog.open||leaveDialog.open||menuDialog.open,
  updateTitle:(dt,moving)=>titleAnimations.update(dt,moving),
  stopParkAudio,frame,requestAnimationFrame,cancelAnimationFrame,setTimeout,clearTimeout});
 const {ensureFrame}=frames;
 function invalidate(){frames.invalidate()}
 function toast(text){$('toast').textContent=text;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,3000)}
 let insight=null;
 const insightNames=['facility','happiness','staff','cleanliness','security','finance','parkmap'];
 const insightMaximize=ParkInsightMaximize.create({$,doc:document,rail:document.querySelector('.park-insights'),names:insightNames,onChange:invalidate});
 const financePanel=ParkFinancePanel.create({$,doc:document,getPark:()=>inPark?state:null,getDemand:()=>M.utilities?.snapshot?.(),getBilling:()=>M.utilities?.billingSnapshot?.(),getBreakdown:()=>M.utilities?.demandBreakdown?.()});
 const securityPanel=ParkSecurityPanel.create({$,getData:()=>inPark?{workers:crew.workers,builds:state.builds,items:M.items,incidents:visitors.securityIncidents,offices:securityOffices,cameras:securityCameras,open:gateAdmission?.isOpen()===true}:null,onLocate:id=>{const worker=crew.workers.find(w=>w.id===id);if(worker)locateStaff(worker,true);}});
 const parkMap=ParkMapPanel.create({$,M,presets:ParkTrackPresets,getPark:()=>inPark?state:null,onLocate:b=>{if(!state.builds.includes(b))return;const f=M.footprint(b.id,b.x,b.z,b.rot);showInsight(null);closeGuest();closeStaff();selectStructure(b);if(f)S.focusAt((f.x+f.w/2)*M.TILE,(f.z+f.h/2)*M.TILE,settings.motion&&!reduced);invalidate();}});
 const guardCoverage={bands:null,tile:M.TILE,points:[]},guardPointPool=[],guardSample={};
 function visibleGuardCoverage(){
  const mode=ParkPatrolOverlay.guardMode(insight==='security',staffSelection());
  if(!mode||!active()||placementActive()||patrolDraft||loadDialog.open||insightMaximize.active||document.querySelector('dialog[open]'))return null;
  const service=visitors.securityIncidents?.coverage;if(!service)return null;
  guardCoverage.bands=service.visualBands;const points=guardCoverage.points;let count=0;
  function add(worker){
   if(worker?.roleId!=='security'||!service.guardView(worker,guardSample).active)return;
   const point=guardPointPool[count]??(guardPointPool[count]={x:0,z:0});
   point.x=(guardSample.x+.5)*M.TILE;point.z=(guardSample.z+.5)*M.TILE;points[count++]=point;
  }
  if(mode==='all'){for(const worker of crew.workers)add(worker);}else add(staffSelection());
  points.length=count;return count?guardCoverage:null;
 }
 const cameraCoverageRows=[],cameraCoveragePool=[];
 function visibleCameraCoverage(){
  const selectedCamera=M.items[selectedStructure?.id]?.securityCamera?selectedStructure:null;
  const mode=ParkPatrolOverlay.cctvMode(insight==='security',selectedCamera);
  if(!mode||!securityCameras||!active()||placementActive()||patrolDraft||loadDialog.open||insightMaximize.active||document.querySelector('dialog[open]'))return null;
  const rows=securityCameras.coverageView(mode==='selected'?selectedCamera:null,cameraCoverageRows,cameraCoveragePool);
  return rows.length?rows:null;
 }
 const personInspector=ParkPersonInspector.create({
  document,viewport:window,isInPark:()=>inPark,invalidate,
  cards:{
   guest:{kind:'guest',prefix:'visitor',needsPrefix:'',identity:ParkPersonVisitorSections.identity,resolve:id=>visitors.guests.find(g=>g.id===id)},
   staff:{kind:'staff',prefix:'staff',needsPrefix:'staff-',identity:ParkPersonStaffSections.identity,resolve:worker=>crew.workers.includes(worker)?worker:null}
  },
  paintPOV:(kind,person)=>walkingPOV?.paint(kind,person),
  onClose:kind=>{
   $('guest-route').setAttribute('hidden','');
   if(kind==='staff'){
    patrolDraft=null;
    $('staff-marker').hidden=true;
    parkMap.refreshLayer('entertainer');
   }
  }
 });
 const guestKey=()=>personInspector.key('guest'), staffSelection=()=>personInspector.key('staff');
 ParkPersonVisitorSections.register(personInspector,{document,getVisitors:()=>visitors});
 personInspector.register(ParkMedicInspector.create({inspector:personInspector,getMedical:()=>visitors.medical}));
 ParkPersonStaffSections.register(personInspector,{
  model:M,getCrew:()=>crew,getMinute:()=>state.minutes,getPatrol:()=>patrolDraft,setPatrol:draft=>{patrolDraft=draft},
  togglePatrol:()=>{
   if(patrolDraft)patrolDraft=null;
   else{clearTool();patrolDraft={points:[],plan:null};}
   paintStaff();invalidate();
  },
  undoPatrol:undoPatrolPoint,assign:worker=>startAssignment(worker,null),
  changed:kind=>{paintStaff();if(kind==='patrol')paintStaffRoster();else paintStructure(true);invalidate();},toast
 });
 const entertainerCoverage={};
 function selectedEntertainment(){
  const service=visitors.entertainment,worker=staffSelection();
  const view=service?.coverage(worker,entertainerCoverage);
  if(!view)return null;
  const {plans,revision}=crew.patrolOverview();
  view.plan=plans.get(worker);view.planRevision=revision;
  view.planned=entertainmentPanel.planned()&&!!view.plan;
  view.color=entertainmentPanel.color;view.opacity=entertainmentPanel.opacity;
  if(view.active){view.x=(view.x+.5)*M.TILE;view.z=(view.z+.5)*M.TILE;}
  view.worldRadius=view.radius*M.TILE;
  return view;
 }
 const entertainmentPanel=ParkEntertainmentPanel.create({inspector:personInspector,model:M,view:selectedEntertainment,
  getService:()=>visitors.entertainment,getMinute:()=>state.minutes,
  onChange:()=>{paintStaff();parkMap.refreshLayer('entertainer');invalidate();}});
 personInspector.register(entertainmentPanel.section);
 parkMap.register({id:'entertainer',label:'Selected entertainer',
  revision(){const view=selectedEntertainment();return view?
   [staffSelection().id,view.active,view.x,view.z,view.radius,view.planned,view.planRevision].join('|'):'';},
  read:entertainmentPanel.mapGroups});
 let lastFinancePaint=-Infinity,lastSecurityPaint=-Infinity;
 function openFinance(){if(!inPark)return;if(gateInspector.active)closeStructure();showInsight('finance');$('finance-toggle').focus({preventScroll:true});}
 const cleanlinessPanel=ParkCleanlinessPanel.create({$,getCleanliness:()=>parkCleanliness,getWorkers:()=>crew.workers,getCleaningJobs:()=>crew.workers.filter(w=>w.roleId==='janitor'&&w.job&&!w.pendingDismissal).length});
 const guestInsights=ParkGuestInsightsPanel.create({$,onTab:()=>paintInsights(visitors.stats(false,true)),onDemand:()=>showInsight('facility'),onRating:()=>openGate('rating')});
 let staffScope=null,staffRole='all',staffRestOnly=false,staffRoleKey='';const staffRows=new Map();
 const staffDashboard=ParkOperationsPanel.create({$,doc:document,getData:()=>parkOperations?.snapshot().staff,onTab:()=>paintStaffRoster(),onCleanliness:()=>showInsight('cleanliness'),onLocate:row=>{if(row.build&&state.builds.includes(row.build)){const f=M.footprint(row.build.id,row.build.x,row.build.z,row.build.rot);showInsight(null);closeGuest();closeStaff();selectStructure(row.build);if(f)S.focusAt((f.x+f.w/2)*M.TILE,(f.z+f.h/2)*M.TILE,settings.motion&&!reduced);invalidate()}else if(row.worker&&crew.workers.includes(row.worker))locateStaff(row.worker,true);else if(Number.isInteger(row.entry)&&visitors.network.paths.has(row.entry)){insightMaximize.restore(false);const pt=M.tilePosition(row.entry);S.focusAt((pt.x+.5)*M.TILE,(pt.z+.5)*M.TILE,settings.motion&&!reduced);invalidate()}}});
 const staffHub=ParkStaffManagementHub.create({doc:document,root:$('staff-hub-roles'),toggle:$('staff-toggle'),roles:M.staffRoles,
  onChoose(category){if(placementActive())return;if(category.panel==='staff')openStaffRoster(null,category.id);else showInsight(category.panel);}});
 const staffWorldMarkers=ParkStaffWorldMarkers.create({doc:document,svg:$('staff-world-markers'),scene:S,canvas,roles:M.staffRoles,visible:ParkCrowdRenderer.visibleGuest});
 function showInsight(next,focus=false){
  if((next==='cleanliness'||next==='parkmap')&&placementActive())return;
  const previous=insight;
  if(next!==previous)insightMaximize.restore(false);
  insight=next;
  if(previous==='parkmap'&&next!=='parkmap')parkMap.close();
  if(next!=='staff'){staffDashboard.reset();staffScope=null;staffRole='all';staffRestOnly=false;staffRows.clear();$('staff-roster').replaceChildren()}
  for(const name of insightNames){
   $(name+'-window').hidden=name!==next;
   $(name+'-toggle').setAttribute('aria-expanded',String(name===next));
  }
  staffHub.sync(next,staffRole);staffWorldMarkers.hide();
  if(next==='happiness'&&previous!=='happiness')guestInsights.reset();
  if(next==='cleanliness')cleanlinessPanel.paint();
  else if(next==='finance')financePanel.paint();
  else if(next==='security')securityPanel.paint();
  else if(next==='parkmap')parkMap.open();
  else if(next)paintInsights(visitors.stats(false,next==='happiness'));
  else if(focus&&previous)$(staffHub.isStaffPanel(previous)?'staff-toggle':previous+'-toggle').focus({preventScroll:true});
  if(next!=='staff')patrolOverlay.hide();
  invalidate();
 }
 for(const name of insightNames){
  if(!staffHub.isStaffPanel(name))$(name+'-toggle').onclick=()=>{if(name==='finance'&&insight!=='finance')openFinance();else showInsight(insight===name?null:name)};
  $(name+'-window').querySelector('[data-insight-close]').onclick=()=>showInsight(null,true);
 }
 $('staff-toggle').onclick=()=>{if(placementActive())return;if(staffHub.open)showInsight(null,true);else openStaffRoster();};
 function openStaffRoster(scope=null,roleId='all'){
  if(!inPark)return;
  staffScope=scope;staffRole=roleId==='all'?'all':M.staffRoles[roleId]?.name??'all';staffRestOnly=false;
  $('staff-rest-only').checked=false;
  staffDashboard.select(scope||roleId!=='all'?'employees':'overview',false);
  showInsight('staff');
 }
 function locateStaff(worker,center=false){
  if(!crew.workers.includes(worker))return;
  const point=center?ParkStaff.location(worker):null;
  if(center&&!point)return;
  if(insight!=='staff')showInsight(null);else insightMaximize.restore(false);clearTool();selectStaff(worker);
  if(point)S.focusAt(point.x,point.z,settings.motion&&!reduced);
  invalidate();
 }
 function notifyRetention(worker,event){
  toast(event==='resigned'?worker.name+' has resigned':worker.name+' is considering resignation · improve staff happiness');
 }
 function paintStaffRoster(){
  if(insight==='cleanliness'){cleanlinessPanel.paint();return;}
  if(insight!=='staff')return;
  if(staffScope&&!state.builds.includes(staffScope))staffScope=null;
  if(staffDashboard.tab!=='employees'){staffDashboard.paint();return;}
  const data=ParkStaff.roster(crew.workers,staffScope,staffRole,staffRestOnly);
  const roleNames=[...new Set([...staffHub.categories.filter(c=>c.id!=='all').map(c=>c.name),...data.roles])].sort();
  const roles=roleNames.join('|');
  if(staffRoleKey!==roles){
   staffRoleKey=roles;const field=$('staff-role');
   field.replaceChildren(...['all',...roleNames].map(role=>{const o=document.createElement('option');o.value=role;o.textContent=role==='all'?'All':role;return o}));
  }
  if(staffRole!=='all'&&!roleNames.includes(staffRole)){staffRole='all';return paintStaffRoster()}
  $('staff-role').value=staffRole;
  const policy=$('staff-maintenance-policy'),id=M.maintenance.policyId(state);
  if(policy.value!==id)policy.value=id;
  $('staff-scope-label').textContent=staffScope?M.items[staffScope.id].name+' · Staff activity':'All park employees';
  $('staff-all').hidden=!staffScope;
  $('staff-total').textContent=data.total;$('staff-working').textContent=data.working;$('staff-resting').textContent=data.resting;
  const wages=crew.payrollInfo();$('staff-idle').textContent=wages.suspended?'Payroll paused · insufficient funds':data.idle?data.idle+' waiting for access':'';
  $('staff-payroll').textContent='$'+wages.daily.toLocaleString('en-US')+'/park day · $'+wages.paid.toLocaleString('en-US')+' paid total';
  $('staff-empty').hidden=!!data.rows.length;$('staff-empty').textContent=data.total?'No employees match this filter.':staffScope?'No staff using this facility.':'No employees hired yet. Visit a Recruitment Centre.';
  let atRisk=0;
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
    item.append(name,info,meter,energy,gps);list.append(item);row={item,name,info,meter,energy,gps};staffRows.set(worker,row);
   }
   const patrol=worker.record.patrol;
   row.name.toggleAttribute('data-patrol',!!patrol);row.name.style.setProperty('--patrol-color',patrolColor(worker));
   row.name.title=patrol?patrol.length+' patrol points'+(worker.routes?'':' · disconnected'):'';
   const stamina=Math.max(0,Math.min(100,Math.round(worker.stamina)));
   row.info.textContent=worker.role+' · $'+M.staffDailyWage(worker.record.id,worker.stars)+'/day'+' · '+ParkStaff.activity(worker);
   row.meter.value=stamina;row.energy.textContent=stamina+'% stamina · '+Math.round(worker.mood)+'% happiness · '+Math.round(worker.boredom)+'% boredom';row.gps.disabled=!ParkStaff.location(worker);
   const training=crew.trainingInfo(worker);
   if(training)row.info.textContent+=' · '+training.name+' · '+training.percent+'% · '+training.status;
   const factor=ParkStaff.moodFactors(worker,state.minutes);
   if(factor)row.info.textContent+=' · '+factor;
   const retention=crew.retentionInfo(worker),status=crew.retentionStatus(worker);
   if(retention.warning)atRisk++;
   if(status)row.info.textContent+=' · '+status;
   row.item.toggleAttribute('data-retention-warning',retention.warning||retention.leaving);
  }
  $('staff-retention-summary').hidden=!atRisk;
  $('staff-retention-summary').textContent=atRisk+' shown employee'+(atRisk===1?'':'s')+' at risk of resignation';
 }
 const maintenancePolicyField=$('staff-maintenance-policy');
 for(const [id,policy] of Object.entries(M.maintenance.policies)){
  const option=document.createElement('option');option.value=id;
  option.textContent=policy.threshold===null?policy.label+' · repairs only':policy.label+' · '+policy.threshold+'%';
  maintenancePolicyField.append(option);
 }
 maintenancePolicyField.onchange=()=>{if(crew.setMaintenancePolicy(maintenancePolicyField.value)){paintStaffRoster();paintStructure();invalidate();}};
 $('staff-role').onchange=()=>{staffRole=$('staff-role').value;staffHub.sync(insight,staffRole);paintStaffRoster();invalidate()};
 $('staff-rest-only').onchange=()=>{staffRestOnly=$('staff-rest-only').checked;paintStaffRoster()};
 $('staff-all').onclick=()=>{openStaffRoster();staffDashboard.select('employees')};
 $('recruitment-roster').onclick=()=>{recruitmentDialog.close();openStaffRoster();staffDashboard.select('employees')};
 function paintInsights(stats){
  if(insight==='finance')financePanel.paint();
  if(insight==='security')securityPanel.paint();
  if(insight==='staff')paintStaffRoster();
  if(insight==='cleanliness')cleanlinessPanel.paint();
  if(insight==='happiness'){
   $('guest-rating').textContent=stats.mood===null?'—':stats.mood+'%';
   $('departure-rating').textContent=stats.finalMood===null?'—':stats.finalMood+'%';
   const meter=$('happiness-meter');
   meter.hidden=stats.mood===null;
   meter.value=stats.mood??0;
   $('happiness-guests').textContent=stats.inside?stats.inside+(stats.inside===1?' guest in the park':' guests in the park'):'No guests in the park';
   guestInsights.paint(stats,guestInsights.tab==='activities'?visitors.facilities.demandSummary():[]);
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
 const {paintGuests,paintClock,setWeatherRunning,resetCashFeedback}=ParkHudDisplay.create({$,M,S,document,getPark:()=>state,getVisitors:()=>visitors,getRating:()=>parkRating,
  animate:()=>inPark&&!reduced&&settings.motion,paintInsights,includeInsights:()=>insight==='happiness',onWeather:weather=>visitors.setWeather(weather)});
 let parkOperations=null,parkStatistics=null,parkMilestones=null,parkResearch=null,parkRating=null,gateAdmission=null,lastOperatingSample=0;
 let parkCleanliness=ParkCleanliness.create(M);
 const gateTarget=ParkGate.target(M);
 const gateInspector=ParkGateInspector.create({$,onFinance:openFinance,getContext:()=>gateAdmission?{name:document.querySelector('.park-title strong').textContent,stats:parkStatistics.snapshot(),finance:days=>ParkFinance.snapshot(state,days),operations:()=>parkOperations.snapshot(),connected:!!gateAdmission.accessFor().length,gate:gateAdmission,visitors,rating:parkRating.snapshot(),state}:null,onClose:()=>{closeStructure();$('park-rating').focus({preventScroll:true})},onPrice:value=>gateAdmission.setPrice(value),onOperatingChange:open=>{gateAdmission.setOpen(open);invalidate()},onLayout:()=>{syncViewport();invalidate()}});
 $('park-rating').addEventListener('click',()=>{if(active()&&!placementActive())openGate('rating')});
 function guestPayment(fee,category){ParkFinance.change(state,ParkFinance.guestCategory(fee,category),fee);parkStatistics.guestPayment(fee,category);evaluateMilestones();paintClock()}
 function evaluateMilestones(){
  const earned=parkMilestones.evaluate();
  syncResearchProgress();
  if(!earned.length)return;
  toast(earned.map(goal=>goal.title+(goal.funding?' · +$'+goal.funding.toLocaleString('en-US'):'')).join(' · '));
  paintClock();
 }
 function refreshOperatingStatistics(utilitySampled=false){
  if(utilitySampled!==true)M.utilities.sample();
  securityOffices?.sample();securityCameras?.sample();
  if(cameraAssignment&&refreshCameraAssignment(true)){previewCameraAssignment();invalidate();}
  parkStatistics.refreshFacilities(visitors.facilities.all());
  lastOperatingSample=state.minutes;
  evaluateMilestones();
 }
 const placementChanges=ParkPlacementChanges.create();
 placementChanges.revisions.coaster=0;
 // Only a park replacement invalidates every static chunk; ordinary revisions
 // trigger dependency comparison rather than a forced geometry regeneration.
 placementChanges.revisions.layout=0;
 // Compare paid immutable route identities only on committed changes.
 // Collision environment revision remains independent of mesh revision.
 let coasterDrafts=new Map();
 function syncCoasterRevision(){
  const next=new Map();
  for(const b of state.builds)if(b.coasterRoute?.pillars.length)next.set(b,b.coasterRoute);
  if(next.size!==coasterDrafts.size||[...next].some(([b,route])=>coasterDrafts.get(b)!==route)){
   coasterDrafts=next;placementChanges.revisions.coaster++;
  }
 }
 function placementEvent(kind,fn){const prof=debug?.profiler;return prof?prof.measurePlacement(kind,fn):fn()}
 function placementStage(kind,fn){const prof=debug?.profiler;return prof?prof.placementStage(kind,fn):fn()}
 function rebuild(kind='full'){
  assetHover.clear();
  M.linked.sync(state.builds);
  const scope=placementChanges.advance(kind);
  syncCoasterRevision();
  if(scope.rides||kind==='building')buildingProjects=state.builds.filter(M.constructing);
  visitors.updateNetwork(state.builds,scope,placementStage,state);
  securityOffices?.sync(state.builds,visitors.network);securityCameras?.sync(state.builds);
  placementStage('statistics',()=>{M.utilities.sync(state.builds);refreshOperatingStatistics(true)});
  if(scope.facilities){placementStage('staff',()=>crew.sync(state.builds,visitors.network,visitors.rides.rides,{shops:visitors.shops.shops,carnival:visitors.carnival.games}));paintGuests()}
  else if(insight==='cleanliness')cleanlinessPanel.paint();
  occupied=placementStage('occupancy',()=>M.occupancy(state));revision++;if(insight==='parkmap')parkMap.refresh();
  placementStage('ui',()=>{paintClock();updateGhost();invalidate()});
 }
 function showPark(s,name=null){
  setParkUpdates(false);assignmentPrompt.reset();assignmentSelection.reset();
  const park=M.normalize(s);
  if(!park){toast('This saved park could not be loaded');return}
  cctvPanel.close();walkingPOV?.stop(false);visitorPlay.reset();researchNotice.clear();catalogueGlow.reset();showInsight(null);stopParkAudio();resetThoughts();mapDialogs.setCurrentMap(name);renderCount=0;perfStart=0;
  visitors.influence?.dispose();
  transportUI?.reset();state=park;cameraAssignment=null;cameraLinkOverlay.clear();ParkFinance.enable(state);M.utilities.bind(state);financePanel.reset();placementChanges.revisions.layout++;debug?.reset(true);researchUnread.refresh();parkResearch=ParkResearchWork.create(state,M);
  parkStatistics=ParkStatistics.create(state,M.items);
   parkOperations=ParkFinance.createMetrics();parkOperations.register('statistics',()=>parkStatistics.snapshot());parkOperations.register('payroll',()=>crew.payrollInfo());parkOperations.register('staff',()=>ParkOperations.summarize({M,crew,construction:buildingProjects,cleanliness:parkCleanliness.snapshot(),minutes:state.minutes}));
  gateAdmission=ParkGate.create(state,{map:M.MAP,onPayment:guestPayment,onTurnaway:()=>parkStatistics.ticketTurnaway()});
  parkRating=ParkRating.create(state);
  parkCleanliness=ParkCleanliness.create(M);
  parkRating.register({id:'cleanliness',label:'Park cleanliness',weight:parkCleanliness.ratingWeight,read:()=>parkCleanliness.snapshot().score});
  parkMilestones=ParkMilestones.create(ParkMilestoneDefinitions,M,state,parkStatistics);
  closeStaff();S.clearCoasterAnimation?.();inPark=true;soundtrack.setScreen('game');pathFX.clear();fx=null;growthFX.clear();growthFrame=null;
  visitors=V.create({
   getDeveloperTuning:()=>settings.developerTuning,
   park:state,utilities:M.utilities,cleanliness:parkCleanliness,securityOptions:{},enableEntertainment:true,vehicleArrivals:true,vehicleLimit:ParkTransport.physicalLimit,
   arrivalDemand:{starterPending:state.introCoachPending===true,onStarterComplete:()=>{delete state.introCoachPending},getRatingScore:()=>parkRating.snapshot().score,getAttractiveness:()=>parkStatistics.attractiveness(),progressiveCadence:true},
   medicalOptions:{onIncident:({guest})=>toast(guest.name+' needs first aid')},
   onThoughtChange:thoughtBubbles.changed,onVisitorRemoved:thoughtBubbles.removed,
   onVisitorDeparture:mood=>parkRating.recordDeparture(mood),
   gateAdmission,onPayment:guestPayment,
   onGateCrossing(entered){parkStatistics.gateCrossed(entered);if(entered)evaluateMilestones();}
  });
  securityOffices=ParkSecurityOffices.create(M);
  securityCameras=ParkSecurityCameras.create(M,securityOffices,visitors.securityIncidents.coverage,{clock:()=>ParkCalendar.toSimulationSeconds(state.minutes)});
  crew=ParkStaff.create(state,Math.random,{getDeveloperTuning:()=>settings.developerTuning,onRetrofitComplete,onRetention:notifyRetention,onJobPresentation:staffStatus.event,
   groundMess:()=>visitors.groundMess,wasteFacilities:()=>visitors,jobProviders:[visitors.securityResponse,visitors.medical.provider,visitors.facilities.medical.staffProvider],
   influence:visitors.influence});
  closeGuest();closeStructure();lastGuestPaint=0;document.body.classList.add('park-active');
  $('title-screen').hidden=true;$('park-screen').hidden=false;setCategory(null);syncViewport();
  if(phone.matches)S.entrance();else S.fit(state.parcels);
  lastPointer=null;rebuild();
  if(state.population){visitors.restorePopulation(state.population.guests);crew.restorePopulation(state.population.staff);delete state.population;}
  parkStatistics.restorePopulation(visitors.stats().inside);paintGuests();
  lastMinute=Math.floor(state.minutes);
  $('return-menu').focus({preventScroll:true});invalidate();
 }
 function showTitle(){cctvPanel.close();visitors.influence?.dispose();transportUI?.reset();resetCashFeedback();setParkUpdates(false);setWeatherRunning(false);assignmentPrompt.reset();walkingPOV?.stop(false);debug?.reset();researchNotice.clear();catalogueGlow.reset();assetHover.clear();S.cancelFocus?.();showInsight(null);stopParkAudio();inPark=false;S.clearCoasterAnimation?.();soundtrack.setScreen('menu');closeStaff();closeStructure();pathFX.clear();fx=null;growthFX.clear();growthFrame=null;closeGuest();resetThoughts();clearRideMarkers();document.body.classList.remove('park-active');clearTool();syncViewport();$('park-screen').hidden=true;$('title-screen').hidden=false;refreshLoad();$('new-park').focus({preventScroll:true});invalidate()}
 function statusText(text,invalid=false){status.textContent=text;status.classList.toggle('invalid',invalid)}
 let editingCoaster=null;
 function clearTool(){if(editingCoaster){visitors.rides.endTrackEdit(editingCoaster);editingCoaster=null}assignmentSelection.reset();cameraAssignment=null;cameraLinkOverlay.clear();scenerySeed=null;mobileTile=null;mobilePan=false;demolition.reset();coasterEditor.clear();trackEdit=null;moving=null;addonParent=null;$('access-legend').hidden=true;selected=null;removing=false;eyedropper=false;document.body.classList.remove('eyedropper-active');$('eyedropper-tool').setAttribute('aria-pressed','false');rotation=0;manualRotation=false;ghost=null;pathDrag=null;pathAnchor=null;landModeUI();$('pan-mode').setAttribute('aria-pressed','true');canvas.classList.remove('building');$('bulldoze').setAttribute('aria-pressed','false');for(const b of document.querySelectorAll('[data-build]'))b.setAttribute('aria-pressed','false');syncPlacement();syncMobileControls();statusText(baseStatus());invalidate()}
 function choose(id){if(M.items[id]?.linkedAddon)return;if(!M.assetAvailability(state,id).available){if(researchView.assetHidden(state,id))openResearch();else researchPanel.openAsset(id);invalidate();return}closeStaff();if(!S.available){toast('3D rendering is unavailable on this device');return}if(selected===id){clearTool();return}if(trackEdit||coasterEditor.active||eyedropper)clearTool();if(buildShortcuts.remember(id)&&category==='recent')renderCategory();selected=id;scenerySeed=null;mobileTile=null;mobilePan=false;removing=false;rotation=0;manualRotation=false;pathDrag=null;pathAnchor=null;landModeUI();$('pan-mode').setAttribute('aria-pressed','false');$('bulldoze').setAttribute('aria-pressed','false');for(const b of document.querySelectorAll('[data-build]'))b.setAttribute('aria-pressed',String(b.dataset.build===id));canvas.classList.add('building');syncPlacement();if(mobilePreview())seedMobileTile();updateGhost();invalidate()}
 const sceneryThumbs=ParkAssetThumbnails.create({model:M,preview:S.preview,document}),groupSelections=new Map();
 const lockedCards=ParkLockedCards.create(document);
 let favorites=M.normalizeFavorites(M.read(store,M.FAVORITES));
 const buildShortcuts=ParkBuildShortcuts.create({model:M,store,hidden:id=>researchView.assetHidden(state,id),resolve:structureAt});
 const categoryInfo=key=>key==='favorites'?{title:'Favorites',ids:favorites}:buildShortcuts.category(key)||M.catalogue[key];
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
   const prestige=M.assetPrestige(id);
   if(prestige){const chip=document.createElement('small');chip.className='asset-prestige';chip.textContent=prestige;text.append(chip);subtitle+=' · '+prestige;}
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
  const c=categoryInfo(category),tabs=$('scenery-tabs'),list=$('catalogue');$('build-search-field').hidden=!c.search;tabs.hidden=!c.groups;tabs.replaceChildren();list.replaceChildren();
  let ids=c.ids||[],future=c.future||[];
  if(c.groups){const group=c.groups.find(g=>g.key===groupSelections.get(category))||c.groups.find(g=>g.key===c.defaultGroup)||c.groups[0];groupSelections.set(category,group.key);ids=group.ids;future=group.future||[];
   for(const g of c.groups){const btn=document.createElement('button');btn.type='button';btn.className='scenery-tab';btn.setAttribute('aria-pressed',String(g.key===group.key));btn.title=g.title+' · '+g.ids.length+' assets'+(g.future?.length?' · '+g.future.length+' planned':'');const icon=document.createElementNS('http://www.w3.org/2000/svg','svg'),use=document.createElementNS('http://www.w3.org/2000/svg','use');icon.setAttribute('aria-hidden','true');use.setAttribute('href','#'+(g.symbol||'scenery-'+g.icon));icon.append(use);const label=document.createElement('span');label.textContent=g.title;btn.append(icon,label);btn.addEventListener('click',()=>{if(groupSelections.get(category)===g.key)return;clearTool();groupSelections.set(category,g.key);renderCategory();updateGhost();syncViewport();invalidate()});tabs.append(btn);catalogueGlow.group(category,g.key,btn)}
  }
  $('category-note').textContent=c.note??(category==='favorites'?ids.length+' / '+M.FAVORITE_LIMIT+' saved':c.groups?(future.length?ids.length+' assets · '+future.length+' planned':ids.length?ids.length+' assets':'Coming in a future update'):c.ids?'Choose an item to build':'Coming in a future update');
  if(c.empty&&!ids.length){const empty=document.createElement('p');empty.className='favorites-empty';empty.textContent=c.empty;list.append(empty)}
  if(category==='favorites'&&!ids.length){const empty=document.createElement('p');empty.className='favorites-empty';empty.textContent='Tap the star on any build item to save it here.';list.append(empty)}
  if(c.groups&&!ids.length&&!future.length){const empty=document.createElement('p');empty.className='favorites-empty';empty.textContent='No assets in this category yet.';list.append(empty)}
  for(const id of ids){const i=M.items[id];list.append(makeItem(M.catalogue[i.catalogueCategory??i.cat]||c,id,i.name,'$'+i.cost.toLocaleString('en-US')+' · '+i.w+'×'+i.h+' tiles'))}for(const name of future)list.append(makePlaceholder(c,name));
 }
 function setCategory(key){lockedCards.hide();closeStructure();clearTool();category=key;for(const b of document.querySelectorAll('[data-cat]'))b.setAttribute('aria-pressed',String(b.dataset.cat===key));$('category-panel').hidden=!key;if(!key){syncViewport();return}const c=categoryInfo(key);$('category-panel').dataset.category=key;$('category-title').textContent=c.title;renderCategory();updateGhost();syncViewport();invalidate();if(c.search)$('build-search-input').focus({preventScroll:true})}
 function tileAt(p){if(!p)return null;const w=S.pick(p.x,p.y);return w?{x:Math.floor(w.x/M.TILE),z:Math.floor(w.z/M.TILE)}:null}
 function coasterTarget(){return mobilePreview()?mobileTile:tileAt(lastPointer)}
 const coasterEditor=ParkCoasterEditor.create({
  root:$('coaster-editor'),model:M,getPark:()=>state,target:coasterTarget,getRuntime:()=>visitors.rides,
  overlay:{svg:$('coaster-validation-overlay'),scene:S,canvas},
  refresh(point){
   if(point)lastPointer=null;
   if(point&&mobilePreview())mobileTile={x:Math.floor(point.x/M.TILE),z:Math.floor(point.z/M.TILE)};
   invalidate();
  },
  changed(sections=[]){
   // The editor supplies the exact successfully committed section identities.
   // Revisions remain independent of cosmetic animation and save/load.
   syncCoasterRevision();
   syncEditedCoaster();
   if(settings.pathMotion&&sections.length)S.animateCoasterSections?.(sections);
   paintClock();invalidate();
  },notify:toast,finish:clearTool
 });
 function syncEditedCoaster(){
  const r=visitors.rides.rides.get(M.ownerKey(editingCoaster));
  if(editingCoaster.coasterRoute.closed||r?.circuit||r?.circuitIssue!=='Complete the custom circuit')
   visitors.rides.sync(state.builds,visitors.network,state,editingCoaster);
 }
 function beginCoaster(b){
  if(visitors.rides.editBlocked(b)){toast('Wait for guests to exit and active work to finish');return}
  setCategory(null);lastPointer=null;
  if(!visitors.rides.beginTrackEdit(b))return;
  editingCoaster=b;
  coasterEditor.open(b);
  canvas.classList.add('building');
  $('pan-mode').setAttribute('aria-pressed','false');
  syncPlacement();if(mobilePreview())seedMobileTile();updateGhost();statusText(mobilePreview()?'Tap a pillar · Drag a diamond · Two fingers move camera':'Click a pillar or track · Drag a diamond · Apply to save');
  invalidate();
 }
 function resumeTrack(b){if(!inPark||!b||!state.builds.includes(b)||!T.resumeTile(b,M.items[b.id])||trackEdit||coasterEditor.active||moving||removing||patrolDraft||(selected&&!isPath()))return false;setCategory(null);beginTrack(b);toast(M.items[b.id].name+' · Continue your track');return true}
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
 function currentPathHint(){return ParkPlacementCursorHint.pathPlacementHint(isQueue(),!!pathAnchor,phone.matches||touchSeen||touchUI.matches)}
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
 function previewEyedropper(){
  const id=buildShortcuts.pick(lastPointer);
  statusText(id?'Pick '+M.items[id].name+' · Equip build tool':'Eyedropper · Click or tap an existing asset');
 }
 function pickEyedropper(p){
  const id=buildShortcuts.pick(p);
  if(!id){toast('Choose a placed, discovered buildable asset');return}
  setCategory(null);choose(id);
 }
 function previewDemolition(){
  const t=tileAt(lastPointer);
  if(pathDrag&&t&&(pathDrag.start.x!==t.x||pathDrag.start.z!==t.z)){
   const selection=M.demolitionSelection(state,pathDrag.start,t),plan=M.demolitionPlan(state,selection.objects);
   ghost={demolition:true,f:selection.f,extras:(plan.ok?plan.removed:selection.objects).filter(b=>M.items[b.id].cat!=='paths').map(b=>M.footprint(b.id,b.x,b.z,b.rot))};
   statusText(plan.ok?plan.paths+' path tiles · '+plan.objects+' objects · Release to review':plan.reason,!plan.ok);return;
  }
  const b=demolitionTarget(lastPointer);
  if(b){const group=M.linked.group(state.builds,b);
   ghost={demolition:true,f:M.footprint(b.id,b.x,b.z,b.rot),extras:group[0]===b?group.slice(1).map(child=>M.footprint(child.id,child.x,child.z,child.rot)):[]};statusText('Remove '+M.items[b.id].name+' · '+(M.items[b.id].cat==='paths'?'Click to remove':'Click to review')+' · Drag for area');return}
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
  const r=addonParent?M.checkAddon(state,addonParent,selected,t.x,t.z,t.rot,occupied):M.check(state,selected,t.x,t.z,t.rot,occupied);
  const paving=M.usesFrontage(selected)&&M.shopPaving(state,t,occupied);
  ghost={ok:r.ok,f:M.footprint(selected,t.x,t.z,t.rot),ports:i.ports?M.ports(selected,t.x,t.z,t.rot):undefined,shop:paving?M.shopFront(t):null,facing:M.placementFacing(selected,M.footprint(selected,t.x,t.z,t.rot),t.rot),rot:t.rot};
  if(addonParent)ghost.preview={id:selected,x:t.x,z:t.z,rot:t.rot};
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
 // Best-effort starter paving uses the same paid model transactions as manual placement.
 function seedRideAccess(b){
  const ports=M.buildingPorts(b),entry=ports.find(p=>p.role==='entrance'),exit=ports.find(p=>p.role==='exit');
  if(!entry)return null;
  const queue=M.placeQueue(state,entry,entry);
  let plaza=null;
  if(exit){
   const existing=state.builds[M.occupancy(state).get(M.tileKey(exit))];
   if(!M.publicPath(existing?.id))plaza=M.placePaths(state,'plaza',exit,exit);
  }
  const tiles=[...(queue.ok?queue.tiles:[]),...(plaza?.ok?plaza.tiles:[])];
  if(tiles.length)pathFX.add(tiles,performance.now(),settings.pathMotion);
  return {entry,queue,plaza,tiles,cost:(queue.ok?queue.cost:0)+(plaza?.ok?plaza.cost:0)};
 }
 function commitBuilding(p,touch,tile){return placementEvent('building',()=>commitBuildingImpl(p,touch,tile))}
 function commitBuildingImpl(p,touch,tile){
  const t=target(p,tile);if(!t)return;
  const item=M.items[selected],parent=addonParent,r=placementStage('commit',()=>parent?M.placeAddon(state,parent,selected,t.x,t.z,t.rot):M.place(state,selected,t.x,t.z,t.rot));
  if(!r.ok){updateGhost();invalidate();toast(r.reason);return}
  // End single-building placement, but preserve the catalogue and its group.
  // clearTool restores the existing footer without rebuilding or closing its cards.
  if(item.cat!=='scenery')clearTool();
  else if(scenerySeed!==null)M.setSceneryVariation(r.build,M.sceneryVariation(selected,scenerySeed,r.build.x,r.build.z));
  growthFX.add(r.build,item,performance.now(),settings.pathMotion);
  const access=!parent&&item.ports?.some(p=>p.role==='entrance')?placementStage('commit',()=>seedRideAccess(r.build)):null;
  // One network/scene synchronization for the building and any successfully paved tiles.
  rebuild(access?.tiles.length?'full':ParkPlacementChanges.building(item));
  if(parent)selectStructure(parent);
  let next='';
  if(access){
   setCategory('paths');choose('queue');
   if(isQueue()){
    const q=M.queueStart(state,access.entry,occupied);
    if(q&&!queueBusy(q))pathAnchor={start:{x:q.tail.x,z:q.tail.z},touchQueue:touch};
    lastPointer=null;updateGhost();invalidate();
   }
   next=access.queue.ok?' · Queue ready to extend':' · Queue starter not placed: '+access.queue.reason;
   if(access.plaza&&!access.plaza.ok)next+=' · Exit paving not placed';
   if(access.cost)next+=' · Starter paving 
  if(item.securityCamera)startCameraAssignment(r.build,p);
 }
 function demolitionTarget(p){
  if(!p)return null;
  const structure=S.hitStructure(p.x,p.y,state.builds);
  if(structure)return structure;
  const t=tileAt(p),n=t?M.removalIndex(state,t.x,t.z,occupied):undefined;
  return n===undefined?null:state.builds[n];
 }
 const demolition=ParkDemolition.connect({$,M,demolitionDialog,getPark:()=>state,getCrew:()=>crew,getVisitors:()=>visitors,
  commit(plan){
   if(selectedStructure&&plan.removed.includes(selectedStructure))closeStructure();
    state.builds=plan.builds;ParkSecurityCameras.clearRemoved(state.builds,plan.removed,M.items,M.ownerKey);pathFX.clear();fx=null;growthFX.clear();growthFrame=null;lastPointer=null;rebuild();
  },
  clearPointer:()=>{lastPointer=null},updateGhost,invalidate,toast
 });
 const {requestDemolition}=demolition;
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
 // Shared native confirmation: capture the current incident and park, never a stale quote.
 function openCriticalRepair(b){
  if(!inPark||!state.builds.includes(b)||!M.maintenance.awaitingApproval(b)||confirmation.active)return false;
  const park=state,info=M.maintenance.breakdownInfo(b),incident=info.incident,estimate=crew.repairInfo(b).minutes;
  const money=n=>'$'+n.toLocaleString('en-US');
  const commit=accept=>{
   if(state!==park)return {ok:false,reason:'This park is no longer active'};
   const result=M.maintenance.approveBreakdown(b,park,incident,accept);
   if(result.ok){refreshOperatingStatistics();paintClock();paintStructure(true);invalidate();}
   return result;
  };
  const opened=confirmation.open({title:'Critical Breakdown',name:M.items[b.id].name,
   message:'Repairs needed · '+info.mechanics+' mechanics · Approx. '+estimate+' park min of work (travel extra).',
   detail:'Replacement parts: '+money(info.quote)+' · Available cash: '+money(park.cash)+(park.cash<info.quote?' · Insufficient funds.':'')+' · Ride remains closed until repaired.',
   acceptLabel:'Accept · '+money(info.quote),declineLabel:'Deny / defer',acceptDisabled:park.cash<info.quote,focusDecline:true,
   onAccept:()=>commit(true),onDecline:()=>commit(false),onClosed:()=>{paintStructure(true);invalidate();}
  });
  if(opened)invalidate();
  return opened;
 }
 function clearRideMarkers(){for(const marker of rideMarkers.values())marker.remove();rideMarkers.clear()}
 function constructionETA(stage){
  return state.speed===0?'Paused':Math.ceil(ParkCalendar.toSimulationSeconds(stage.remaining)/state.speed)+'s';
 }
 function paintRideMarkers(){
  if(!inPark||!S.available){clearRideMarkers();return}
  const bounds=canvas.getBoundingClientRect(),visible=new Set();
  function marker(key,x,y,z,label,eta='',handle=false,trackOwner=null,repairOwner=null){
   const p=S.project(x,y,z);
   if(!p||p.x<bounds.left+12||p.x>bounds.right-12||p.y<bounds.top+22||p.y>bounds.bottom-10)return;
   visible.add(key);let node=rideMarkers.get(key);
   if(!node){
    node=document.createElement(trackOwner||repairOwner?'button':'span');
    if(trackOwner){node.type='button';node.className='ride-world-marker track-warning';node.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 3L5 21M17 3L19 21M5 6H19M5 12H19M3 18H21"/></svg>';node.addEventListener('click',()=>resumeTrack(node.trackOwner))}
    else if(repairOwner){node.type='button';node.className='ride-world-marker critical-repair-warning';node.innerHTML='<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 2L23 21H1Z" fill="#c73342" stroke="#ffe3df" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 8v6m0 3v.2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';node.addEventListener('click',()=>{if(active()&&!loadDialog.open&&!placementActive()&&!patrolDraft&&!insightMaximize.active)openCriticalRepair(node.repairOwner)})}
    else node.className=handle?'ride-world-marker queue-handle':eta?'ride-world-marker construction-marker':'ride-world-marker access-warning';
    node.markerLabel=label;node.title=label;node.setAttribute('aria-label',label);
    $('ride-world-markers').append(node);rideMarkers.set(key,node);
   }
   if(trackOwner)node.trackOwner=trackOwner;
   if(repairOwner)node.repairOwner=repairOwner;
   if(node.markerLabel!==label){node.markerLabel=label;node.title=label;node.setAttribute('aria-label',label)}
   const text=handle?'↔':eta||'!';
   if(!trackOwner&&!repairOwner&&node.textContent!==text)node.textContent=text;
   node.style.transform='translate('+Math.round(p.x)+'px,'+Math.round(p.y)+'px) translate(-50%,'+(handle?'-50%':'-100%')+')';
  }
  const handles=isQueue()&&(phone.matches||touchUI.matches)?queueHandles().filter(q=>!queueBusy(q)):[];
  const handleOwners=new Set(handles.map(q=>M.ownerKey(q.ride)));
  for(const q of handles){const t=q.tail;marker(M.ownerKey(q.ride)+':touch-handle',(t.x+.5)*M.TILE,.2,(t.z+.5)*M.TILE,'Drag here to build queue','',true)}
  const repairMarkersAllowed=active()&&!loadDialog.open&&!placementActive()&&!patrolDraft&&!insightMaximize.active;
  for(const r of visitors.rides.rides.values()){
   if(repairMarkersAllowed&&M.maintenance.awaitingApproval(r.build)){
    const b=r.build,f=M.footprint(b.id,b.x,b.z,b.rot);
    marker(r.id+':critical-repair',(f.x+f.w/2)*M.TILE,(M.items[b.id].height??3)+.8,(f.z+f.h/2)*M.TILE,'Critical Breakdown · '+M.items[b.id].name+' · Review repairs','',false,null,b);
   }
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
 const bubbleSurface=ParkThoughtBubbles.createSurface({document,host:$('guest-thoughts'),canvas,projector:rect=>S.projector(rect),poolLimit:38});
 // Anchor to the shared character proportions instead of an oversized fixed height.
 const bubbleHead=g=>ParkCharacterBody.eyeHeight(g)+.32*(g.scale||1);
 const thoughtBubbles=bubbleSurface.create({headHeight:bubbleHead});
 const staffStatus=ParkStaffStatusIcons.create(()=>crew.statusPolicy);
 const staffBubbles=bubbleSurface.create({thoughtId:staffStatus.thought,personVisible:ParkCrowdRenderer.visibleGuest,headHeight:bubbleHead,profilePrefix:'staffStatus',className:'staff-status-bubble',priority:true});
 function clearThoughts(channel){if(channel!=='staff')thoughtBubbles.clear();if(channel!=='visitor')staffBubbles.clear()}
 function resetThoughts(){clearThoughts();staffStatus.clear()}
 let framePose=null,poseProfiler=null,poseSamples=0,lastPoseMode='',poseOwner=null;
 function profiledMovementPose(g){
  if((poseSamples++&31)!==0)return visitors.movementPose(g);
  if(!poseProfiler)return visitors.movementPose(g);
  const mark=poseProfiler.mark(),p=visitors.movementPose(g);
  poseProfiler.end('interpolationSample',mark);poseProfiler.count('interpolationTimingSamples',1);
  return p;
 }
 function paintThoughts(now,prof){
  if(!inPark||!S.available){clearThoughts();return}
  const projection=bubbleSurface.frame(),cameraKey=S.bubbleCameraKey(),forcePosition=cameraKey===null;
   thoughtBubbles.paint({now,guests:visitors.guests,display:settings.thoughtDisplay,selected:guestKey(),max:phone.matches?12:24,motion:settings.motion&&!reduced,thoughtInfo:visitors.thoughtInfo,prof,pose:framePose,projection,cameraKey,forcePosition});
   const showStaff=settings.staffStatusIcons&&active()&&!placementActive()&&!patrolDraft&&!loadDialog.open&&!insightMaximize.active&&!document.querySelector('dialog[open]');
   staffBubbles.paint({now,guests:crew.workers,display:showStaff?'always':'hidden',selected:staffSelection()?.id??null,max:phone.matches?6:12,motion:settings.motion&&!reduced,thoughtInfo:ParkStaffStatusIcons.info,prof,projection,cameraKey,forcePosition});
 }
 function inspectAt(p){
  // Vacant/constructing security slots are intentional purchase targets even
  // when waiting visitors project onto the same screen pixels.
  const scanner=transportUI?.hit(p);
  if(scanner?.type==='security_checkpoint'&&M.infrastructure.status(state,scanner.id).state!=='completed'){closeStaff();closeGuest();closeStructure();showInsight(null);transportUI.select(scanner);return}
  let nearest=null,best=24;
  for(const g of worldPeople()){if(!ParkCrowdRenderer.visibleGuest(g))continue;const visual=framePose?framePose(g):g,q=S.project(visual.x,(visual.y||0)+1*visual.scale,visual.z);if(!q)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<best){best=d;nearest=g}}
  if(nearest?.role){selectStaff(nearest);return}
  closeStaff();
  if(!nearest||nearest.stage==='riding'){closeGuest();inspectStructure(p);return}
  if(selectedStructure||gateInspector.active||transportUI?.selected)closeStructure();
  personInspector.open('guest',nearest.id);
 }
 function worldPeople(){return crew.workers.length?visitors.guests.concat(crew.workers):visitors.guests}
 function closeGuest(){personInspector.close('guest');}
 function closeStaff(){personInspector.close('staff');}
 function selectStaff(worker){
  if(worker.roleId==='security'&&insight==='security')showInsight(null);
  closeGuest();closeStructure();patrolDraft=null;
  personInspector.open('staff',worker);
  parkMap.refreshLayer('entertainer');
 }
 function paintStaff(){
  if(!staffSelection())return;
  personInspector.paint();
  if(insight==='parkmap')parkMap.refreshLayer('entertainer');
 }
 function placeStaffMarker(id,x,z){
  const el=$(id),rect=canvas.getBoundingClientRect();
  const p=x===undefined||!S.available?null:S.project(x,.12,z);
  el.hidden=!p||p.x<rect.left||p.x>rect.right||p.y<rect.top||p.y>rect.bottom;
  if(!el.hidden){el.style.left=p.x+'px';el.style.top=p.y+'px';}
 }
 function paintStaffMarkers(){
  const worker=staffSelection();
  if(!worker||worker.hidden){$('staff-marker').hidden=true;return}
  const location=ParkStaff.location(worker);
  placeStaffMarker('staff-marker',location?.x,location?.z);
 }
 function pickPatrolPoint(p){
  const t=tileAt(p),key=t&&M.inside(t.x,t.z)?M.tileKey(t):null;
  if(key===null||!visitors.network.paths.has(key)){toast('Pick a public path tile');return}
  if(patrolDraft.points.length>=ParkStaffPatrol.maxPoints){toast('Patrol point limit reached · press Done');return}
  if(patrolDraft.points.includes(key)){toast('Choose a different path tile');return}
  const points=[...patrolDraft.points,key],plan=crew.previewPatrol(staffSelection(),points,patrolDraft.plan);
  if(!plan){toast('Choose a path connected to this employee and the patrol');return}
  patrolDraft={points,plan};paintStaff();invalidate();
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
 function startCameraAssignment(camera,point=null){
  if(!state.builds.includes(camera)||!M.items[camera.id]?.securityCamera)return;
  closeGuest();closeStaff();closeStructure();clearTool();showInsight(null);
  category=null;$('category-panel').hidden=true;
  for(const button of document.querySelectorAll('[data-cat]'))button.setAttribute('aria-pressed','false');
  cameraAssignment={camera,targets:new Set(),ghost:null,nextRefresh:0};
  refreshCameraAssignment(true);
  canvas.classList.add('building');syncPlacement();lastPointer=point;updateGhost();invalidate();
  if(!cameraAssignment.targets.size)toast('No operational Security Office with free slots. You can wait for construction or cancel and assign later.');
 }
 function refreshCameraAssignment(force=false,now=performance.now()){
  const draft=cameraAssignment;if(!draft)return false;
  if(!state.builds.includes(draft.camera)){clearTool();return false;}
  if(!force&&now<draft.nextRefresh)return false;
  draft.nextRefresh=now+250;
  const targets=securityCameras.targets(draft.camera);
  if(draft.ghost&&ParkCameraLinkOverlay.sameTargets(draft.targets,targets))return false;
  draft.targets=new Set(targets);
  draft.ghost={assignmentFootprints:targets.map(b=>({...M.footprint(b.id,b.x,b.z,b.rot),height:M.items[b.id].height}))};
  ghost=draft.ghost;
  return true;
 }
 function linkTargetAt(p,targets){
  if(!p||!targets)return null;
  const marked=cameraLinkOverlay.pick(p);
  if(marked&&targets.has(marked))return marked;
  let b=structureAt(p);const t=tileAt(p);
  if(!targets.has(b)&&t&&M.inside(t.x,t.z))b=state.builds[occupied.get(M.tileKey(t))];
  return targets.has(b)?b:null;
 }
 function cameraOfficeAt(p){return linkTargetAt(p,cameraAssignment?.targets);}
 function previewCameraAssignment(){
  if(!cameraAssignment)return;
  ghost=cameraAssignment.ghost;
  const count=cameraAssignment.targets.size;
  statusText(count?'CCTV link · '+count+' available office'+(count===1?'':'s')+' · '+((touchUI.matches||touchSeen)?'Tap a glowing office or link icon':'Click a glowing office or link icon')+' · Park running at selected speed':'CCTV link · No operational office with a free slot · Wait or cancel');
 }
 function pickCameraOffice(p){
  if(!cameraAssignment)return;
  refreshCameraAssignment(true);
  if(!cameraAssignment)return;
  const b=cameraOfficeAt(p);
  if(!b){previewCameraAssignment();toast('Choose a glowing Security Office with a free slot');invalidate();return;}
  const result=securityCameras.assign(cameraAssignment.camera,b);
  if(!result.ok){refreshCameraAssignment(true);previewCameraAssignment();toast(result.reason);invalidate();return;}
  finishCameraAssignment(true);
 }
 function finishCameraAssignment(assigned){
  const draft=cameraAssignment;if(!draft)return;
  clearTool();
  if(state.builds.includes(draft.camera))selectStructure(draft.camera);
  toast(assigned?'CCTV assigned to Security Office':draft.camera.securityOfficeKey?'Previous office assignment retained':'Camera unassigned · inactive');invalidate();
 }
 function startAssignment(worker,returnTo){
  if(!worker||!['ride_attendant','medic'].includes(worker.roleId))return false;
  // Clear unrelated selection before starting; no simulation tick occurs
  // between closing recruitment and arming the paused placement tool.
  closeGuest();closeStaff();closeStructure();clearTool();showInsight(null);
  category=null;$('category-panel').hidden=true;
  for(const button of document.querySelectorAll('[data-cat]'))button.setAttribute('aria-pressed','false');
  assignmentSelection.start(worker,returnTo);
  if(recruitmentDialog.open)recruitmentDialog.close();
  canvas.classList.add('building');syncPlacement();updateGhost();invalidate();
  return true;
 }
 function previewAssignment(){
  const draft=assignmentSelection.draft;if(!draft)return;
  ghost=draft.ghost;
  const target=draft.worker.roleId==='medic'?'Trauma Centre':'ride';
  statusText('Assign '+draft.worker.name+' · '+(draft.targets.size?'Select a highlighted '+target+' ('+draft.targets.size+' available)':'No reachable '+target+' with an available post')+(draft.worker.record.assignment?' · Cancel to retain assignment':' · Skip for automatic assignment'));
 }
 function pickAssignment(p){
  const draft=assignmentSelection.draft;
  if(!draft)return;
  const build=linkTargetAt(p,draft.targets);
  const result=assignmentSelection.pick(build);
  if(!result.ok){toast(result.reason);return}
  finishAssignment(true);
 }
 function finishAssignment(assigned){
  const draft=assignmentSelection.reset();if(!draft)return;
  clearTool();
  const message=assigned?draft.worker.name+' assigned to '+(M.items[draft.worker.record.assignment?.assetId]?.name??'ride'):
   draft.worker.name+(draft.worker.record.assignment?' retains their previous assignment':' will be assigned automatically');
  if(draft.returnTo?.recruitment&&state.builds.includes(draft.returnTo.recruitment)){
   selectStructure(draft.returnTo.recruitment);
   paintRecruitment();$('recruitment-status').textContent=message;
   if(!recruitmentDialog.open)recruitmentDialog.showModal();$('recruitment-close').focus();
  }else if(crew.workers.includes(draft.worker)){selectStaff(draft.worker);}
  paintStaffRoster();toast(message);invalidate();
 }
 function assignRideFromInspector(b,workerId){
  const worker=crew.workers.find(w=>w.record.id===workerId);
  if(!worker){toast('Select a hired ride attendant');return}
  const result=crew.assign(worker,b);toast(result.ok?worker.name+' assigned to '+M.items[b.id].name:result.reason);
  paintStructure(true);paintStaff();invalidate();
 }
 function clearRideAssignment(b){
  const worker=crew.assignedAttendant(b);
  if(worker&&crew.clearAssignment(worker)){toast(worker.name+' returned to automatic assignment');paintStructure(true);paintStaff();invalidate();}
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
   const existing=crew.workers.find(worker=>worker.record.id===id&&!worker.pendingDismissal),hired=!!existing;
   const button=recruitmentElement('button','primary recruitment-hire',hired?'Already hired':state.cash<candidate.cost?'Need $'+candidate.cost:'Hire · $'+candidate.cost);
   button.type='button';button.disabled=hired||state.cash<candidate.cost;
   button.setAttribute('aria-label',hired?candidate.name+' already hired':state.cash<candidate.cost?'Not enough cash to hire '+candidate.name:'Hire '+candidate.name+' for $'+candidate.cost);
   button.addEventListener('click',()=>{
    const centre=selectedStructure,result=crew.hire(centre,id);
    $('recruitment-status').textContent=result.ok?candidate.name+' hired. Daily wage $'+M.staffDailyWage(id)+'. Start the clock to see them walk.':result.reason;
    if(result.ok){
     // Present the decision before rebuilding the applicant cards. No
     // temporary selection or world mutation is needed until Yes.
     if(result.worker.roleId==='ride_attendant')assignmentPrompt.open(result.worker,{recruitment:centre});
     paintClock();paintRecruitment();paintStaffRoster();invalidate();
     if(!assignmentPrompt.active)$('recruitment-close').focus({preventScroll:true});
    }
   });
   if(hired)card.classList.add('recruitment-hired');
   card.append(header,rating,stats,button);
   if(existing?.roleId==='ride_attendant'){
    const assign=recruitmentElement('button','recruitment-hire',existing.record.assignment?'Reassign ride':'Assign ride');
    assign.type='button';assign.addEventListener('click',()=>assignmentPrompt.open(existing,{recruitment:selectedStructure}));
    card.append(assign);
   }
   list.append(card);
  }
 }
 // Single pointer-transparent overlay, projected with the 3D camera.
 // Roster refresh is selection-scoped and uses the existing 500ms HUD cadence.
 let routeBuilding=null,routeCrew=null,routeRefreshAt=-Infinity,inboundRouteWorkers=[];
 const extraRouteMarkers=[];
 function paintPersonRoute(now,run){
  const svg=$('guest-route'),staff=staffSelection(),g=staff??personInspector.selected('guest');
  if(!inPark||(!g&&!selectedStructure)){
   routeBuilding=null;routeCrew=null;inboundRouteWorkers=[];
   svg.setAttribute('hidden','');if(guestKey()!==null)closeGuest();return;
  }
  const routes=[],rect=canvas.getBoundingClientRect();
  if(g){
   routeBuilding=null;routeCrew=null;inboundRouteWorkers=[];
   const route=staff?crew.destinationRoute(g):visitors.destinationRoute(g);
   if(framePose&&!staff&&route.points.length){
    const visual=framePose(g);
    if(visual!==g)route.points[0]={x:visual.x,z:visual.z};
   }
   routes.push(route);
  }else{
   if(routeBuilding!==selectedStructure||routeCrew!==crew||now>=routeRefreshAt){
    routeBuilding=selectedStructure;routeCrew=crew;routeRefreshAt=now+500;
    inboundRouteWorkers=crew.inboundWorkers(selectedStructure);
   }
   // Live revalidation removes arrived or redirected workers between refreshes.
   for(const worker of inboundRouteWorkers){
    if(crew.destinationBuilding(worker)!==selectedStructure)continue;
    const route=crew.destinationRoute(worker);
    if(route.points.length>1)routes.push(route);
   }
  }
  if(!rect.width||!rect.height){svg.setAttribute('hidden','');return;}
  const fmt=n=>n.toFixed(1),xy=p=>fmt(p.x)+' '+fmt(p.y),motion=run&&settings.motion&&!reduced;
  let line='',arrows='',count=0,firstStart=null,firstEnd=null;
  const startMarker=$('guest-route-start'),endMarker=$('guest-route-end');
  function setMarker(marker,point){marker.setAttribute('cx',fmt(point.x));marker.setAttribute('cy',fmt(point.y));}
  function extraMarker(index,from,to){
   let pair=extraRouteMarkers[index];
   if(!pair){
    pair=['guest-route-end','guest-route-start'].map(id=>{
     const el=document.createElementNS('http://www.w3.org/2000/svg','use');
     el.setAttribute('href','#'+id);svg.append(el);return el;
    });
    extraRouteMarkers.push(pair);
   }
   for(const [el,point,origin] of [[pair[0],to,firstEnd],[pair[1],from,firstStart]]){
    el.style.display='';el.setAttribute('x',fmt(point.x-origin.x));el.setAttribute('y',fmt(point.y-origin.y));
   }
  }
  for(const route of routes){
   const pts=route.points.map(p=>{const q=S.project(p.x,.20,p.z);return q?{x:q.x-rect.left,y:q.y-rect.top}:{x:NaN,y:NaN}}).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
   if(!pts.length||!g&&pts.length<2)continue;
   const from=pts[0],to=pts.at(-1);
   line+='M '+pts.map(xy).join(' L ')+' ';
   if(!count){
    firstStart=from;firstEnd=to;setMarker(startMarker,from);setMarker(endMarker,to);
    endMarker.style.display=pts.length>1?'':'none';
   }else extraMarker(count-1,from,to);
   count++;
   const lengths=pts.slice(1).map((p,i)=>Math.hypot(p.x-pts[i].x,p.y-pts[i].y)),total=lengths.reduce((a,b)=>a+b,0),spacing=Math.max(24,total/160),phase=motion?(now*.035)%spacing:spacing/2;
   let offset=phase,base=0;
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
  }
  for(let i=Math.max(0,count-1);i<extraRouteMarkers.length;i++)for(const el of extraRouteMarkers[i])el.style.display='none';
  if(!count){svg.setAttribute('hidden','');return;}
  svg.removeAttribute('hidden');svg.style.left=rect.left+'px';svg.style.top=rect.top+'px';svg.style.width=rect.width+'px';svg.style.height=rect.height+'px';svg.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);
  $('guest-route-line').setAttribute('d',line);$('guest-route-shadow').setAttribute('d',line);
  $('guest-route-line').style.opacity=motion?String(.72+.23*Math.sin(now*.005)):'0.9';
  $('guest-route-arrows').setAttribute('d',arrows);
 }
 function closeStructure(){
  transportUI?.close();selectedStructure=null;if(!cameraAssignment&&!assignmentSelection.active)cameraLinkOverlay.clear();gateInspector.close();structureInspector.reset();$('structure-panel').hidden=true;document.querySelector('.bottom-tools').hidden=false;document.querySelector('.camera-tools').hidden=false;$('build-status').hidden=false;syncViewport();invalidate();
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
 function openGate(tab='overview'){
  if(!active()||placementActive())return;if(tab==='finances'){openFinance();return;}closeGuest();closeStaff();closeStructure();clearTool();category=null;$('category-panel').hidden=true;showInsight(null);
  document.querySelector('.bottom-tools').hidden=true;document.querySelector('.camera-tools').hidden=true;$('build-status').hidden=true;gateInspector.open(tab);syncViewport();invalidate();
 }
 function inspectStructure(p){
  const scanner=transportUI?.hit(p);
  if(scanner?.type==='security_checkpoint'){closeStructure();showInsight(null);transportUI.select(scanner);return}
  const hit=S.hitStructure(p.x,p.y,state.builds,gateTarget);if(hit===gateTarget){openGate();return}
  const b=hit||structureAt(p);
  if(!b){const site=transportUI?.hit(p);if(site){closeStructure();showInsight(null);transportUI.select(site);return}if(selectedStructure||gateInspector.active||transportUI?.selected)closeStructure();return}
  selectStructure(b);
  if(M.items[b.id]?.recruitment&&!M.constructing(b))openRecruitment();
 }
 function selectStructure(b){
  b=M.linked.group(state.builds,b)[0]??b;
  if(M.items[b.id]?.securityCamera&&insight==='security')showInsight(null);
  if(gateInspector.active)closeStructure();clearTool();category=null;$('category-panel').hidden=true;selectedStructure=b;$('structure-panel').hidden=false;document.querySelector('.bottom-tools').hidden=true;document.querySelector('.camera-tools').hidden=true;$('build-status').hidden=true;paintStructure(true);syncViewport();invalidate();
 }
 function beginAddon(parent,id){
  if(!state.builds.includes(parent)||!M.linked.forParent(parent.id).some(item=>item.id===id))return;
  const research=M.linked.researchStatus(state,id);
  if(!research.available){toast(research.reason);return;}
  closeStructure();clearTool();
  addonParent=parent;selected=id;
  canvas.classList.add('building');$('pan-mode').setAttribute('aria-pressed','false');
  syncPlacement();if(mobilePreview())seedMobileTile();updateGhost();invalidate();
 }
 function canEditStructure(b){
  const group=M.linked.group(state.builds,b);
  if(group.length>1){
   if(group.some(member=>crew.protects(member))||!visitors.canRemoveBatch(state.builds,group)){
    toast('Wait for staff and guests to finish using the linked buildings');return false;
   }
  }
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
  ghost={ok:plan.ok,f:plan.f,preview:plan.build,attachments:plan.attachments,paving:plan.paving,sceneryBase:plan.sceneryBase,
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
  M.moveStaffAssignments(state.staff,moving.build,b);
  ParkSecurityCameras.remapOffice(plan.builds,moving.build,b,M.items,M.ownerKey);
  state.builds=plan.builds;pathFX.clear();fx=null;growthFX.clear();growthFrame=null;clearTool();rebuild();
  if(i.track){beginTrack(b);toast(i.name+' moved · Draw a new circuit and queue');return}
  selectStructure(b);
  toast(i.name+' moved'+(i.ride?' · Build a new queue':''));
 }
 function trashStructure(){if(selectedStructure)requestDemolition([selectedStructure],false)}
 const cctvPanel=ParkCCTVPanel.create({$,scene:S,canvas,land:M.LAND,getRuntime:()=>({builds:state.builds,cameras:securityCameras,minutes:state.minutes}),invalidate});
 const structureInspector=ParkStructureInspector.create({
  document,model:M,carnival:ParkCarnival,getBuilding:()=>selectedStructure,
  getRuntime:()=>({state,visitors,crew,securityOffices,securityCameras}),preview:S.preview,constructionETA,
  actions:{motion:()=>settings.motion&&!reduced,invalidate,locateEngineeringStaff:worker=>locateStaff(worker,true),locateEngineeringBuild:b=>{
   if(!state.builds.includes(b))return;
   selectStructure(b);
   const f=M.footprint(b.id,b.x,b.z,b.rot);
   S.focusAt((f.x+f.w/2)*M.TILE,(f.z+f.h/2)*M.TILE,settings.motion&&!reduced);
  },openResearch,openUpgradeResearch,installUpgrade,beginAddon,removeAddon:child=>requestDemolition([child],false),refreshOperatingStatistics,paintClock,paintStaff,openRecruitment,openStaffRoster,beginTrack,assignRideFromInspector,clearRideAssignment,openCriticalRepair}
 });
 structureInspector.register({
  id:'security-camera-feeds',root:'security-camera-feeds',matches:({i})=>!!i.securityOffice,
  paint(){$('security-camera-feeds').disabled=!S.available;},
  bind(on){on('security-camera-feeds','click',({b})=>cctvPanel.open(b));}
 });
 structureInspector.register({
  id:'camera-office-assignment',root:'camera-assign-office',matches:({i})=>!!i.securityCamera,
  paint({b}){$('camera-assign-office').textContent=b.securityOfficeKey?'Change office':'Assign office';},
  bind(on){on('camera-assign-office','click',({b})=>startCameraAssignment(b));}
 });
 structureInspector.register({
  id:'build-more',root:'structure-build-more',matches:({b})=>buildShortcuts.eligible(b.id),
  paint({b},force){
   const button=$('structure-build-more'),name=M.items[b.id].name;
   if(force){button.title='Equip the '+name+' build tool';button.setAttribute('aria-label','Build more: '+name);}
   button.disabled=!M.assetAvailability(state,b.id).available;
  },
  bind(on){on('structure-build-more','click',({b})=>{
   if(!state.builds.includes(b)||!buildShortcuts.eligible(b.id))return;
   const id=b.id;setCategory(M.items[id].cat==='paths'?'paths':null);choose(id);
  });}
 });
 structureInspector.register({
  id:'pillar-track',root:'coaster-inspector',matches:({b})=>!!M.coaster.profile(b),
  paint({b}){
   const button=$('coaster-build');
   button.disabled=visitors.rides.editBlocked(b);
   button.title=button.disabled?'Wait for guests to exit and active work to finish':'';
   button.textContent=b.coasterRoute?.closed?'Edit Track':b.coasterRoute?.pillars.length?'Continue Track':'Build Track';
  },
  bind(on){on('coaster-build','click',({b})=>beginCoaster(b))}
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
 function paintStructure(force=false){structureInspector.paint(force);gateInspector.paint(force);}
 $('structure-close').onclick=closeStructure;
 $('structure-move').onclick=beginMove;
 $('structure-trash').onclick=trashStructure;
 $('track-undo').onclick=()=>currentTool()?.undo?.();
 $('land-mode').onclick=()=>{if(!isLand())return;pathDrag=null;landMode=landMode==='rectangle'?'brush':'rectangle';landModeUI();lastPointer=null;updateGhost();invalidate()};
 const settingsTabs=ParkGuide.tabs(settingsDialog),guideTabs=ParkGuide.tabs(guideDialog);
 const researchDialog=$('research-dialog'),researchView=ParkResearchView.create(ParkProgressionDefinitions,M);
 const catalogueGlow=ParkResearchPanel.createCatalogueGlow({catalogue:M.catalogue,hidden:researchView.assetHidden,root:$('park-screen'),motion:()=>settings.motion&&!reduced});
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
   return parkResearch.snapshot(team,capacity,state.speed===0,settings.developerTuning);
  },
  onOpen:()=>researchNotice.syncHost(),motion:()=>settings.motion&&!reduced,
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
 function markDiscoveriesViewed(){if(researchDialog.open&&$('research-tab-tree').getAttribute('aria-selected')==='true')researchUnread.viewed();}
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
  const before=state.progression,discovered=parkResearch.advance(minutes,crew.researchTeam,settings.developerTuning);
  if(!discovered.length)return;
  catalogueGlow.notify({...state,progression:before},state);
  for(const id of discovered){researchUnread.add(id);researchNotice.show(id);}
  syncResearchProgress();markDiscoveriesViewed();
 }
 function openResearch(){refreshOperatingStatistics();researchPanel.open();invalidate()}
 function openUpgradeResearch(id){refreshOperatingStatistics();researchPanel.openDiscovery(id);markDiscoveriesViewed();invalidate()}
 $('research-toggle').onclick=openResearch;
 ParkInsightMaximize.connectDialog({dialog:researchDialog,button:$('research-maximize'),title:'Research & Development',onChange:invalidate});
 $('research-close').onclick=()=>researchDialog.close();
 const assetViewer=ParkAssetViewer.create({document,model:M,preview:S.preview,thumbnails:sceneryThumbs,guide:guideDialog,
  allowed:id=>!researchView.assetHidden(inPark?state:null,id)});
 let guideBuilt=false,guideCodexProgress;
 function openGuide(){
  if(!guideBuilt){
   ParkGuide.render(guideDialog,M,V);
   guideBuilt=true;
  }
  if(inPark)refreshOperatingStatistics();
  const park=inPark?state:null,progress=park?.progression??null;
  if(guideCodexProgress!==progress){
   ParkAssetCodex.render($('guide-assets'),M,document,sceneryThumbs,{hidden:id=>researchView.assetHidden(park,id)},assetViewer.open);
   guideCodexProgress=progress;
  }
  ParkAssetCodex.updateRequirements($('guide-assets'),M,rule=>researchView.describe(rule,park),park);
  ParkMilestoneView.render($('guide-milestones'),inPark?parkStatistics:null,parkMilestones,ParkStatistics.metrics);
  guideDialog.showModal();invalidate();
 }
 function mobilePreview(){return (touchUI.matches||touchSeen)&&!patrolDraft&&!!currentTool()?.pinnedTouch?.()}
 function syncMobileControls(){
  const touch=(touchUI.matches||touchSeen)&&placementActive(),preview=mobilePreview();
  document.body.classList.toggle('touch-placement',touch);
  $('mobile-place').hidden=!preview||!!currentTool()?.ownConfirm;$('mobile-place').disabled=!mobileTile;
  $('mobile-pan').hidden=!touch;$('mobile-pan').setAttribute('aria-pressed',String(mobilePan));
  $('mobile-pan').textContent=mobilePan?'Move camera ✓':'Move camera';
  if(assignmentSelection.active)$('pan-mode').textContent=assignmentSelection.draft.worker.record.assignment?'Cancel · Keep assignment':'Skip · Automatic';
  else if(touch)$('pan-mode').textContent=currentTool()?.doneLabel??(preview?'Cancel':'Done');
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
 function cameraChange(fn){if(walkingPOV?.active||!inPark||!S.available)return;assetHover.clear();transportUI?.clearHover();pathDrag=null;fn();updateGhost();invalidate()}
 function rotateBuild(step=1){if(patrolDraft||!currentTool()?.rotate?.())return false;rotation=((ghost?.rot??rotation)+step%4+4)%4;manualRotation=true;updateGhost();invalidate();return true}
 function undoPatrolPoint(){if(!patrolDraft?.points.length)return false;const points=patrolDraft.points.slice(0,-1);patrolDraft={points,plan:points.length?crew.previewPatrol(staffSelection(),points,patrolDraft.plan):null};paintStaff();invalidate();return true;}
 $('recruitment-close').onclick=()=>recruitmentDialog.close();
 let freeSurface=null,freeSurfaceRevision=-1;
 const desktopPlay=matchMedia('(hover: hover) and (pointer: fine)');
 const canPlay=()=>desktopPlay.matches&&!phone.matches;
 const playButton=$('play-as-visitor');
 
 const visitorPlay=ParkVisitorPlay.create({
  providers:[ParkWaterBlasterPlay.create({model:M,carnival:ParkCarnival,getSimulation:()=>visitors.carnival,
   isOpen:()=>gateAdmission.isOpen(),isRunning:()=>state.speed>0&&debug?.diagnostics?.simulation!==false,
   pay:fee=>guestPayment(fee,'attraction')}),
   ParkStrengthTesterPlay.create({model:M,carnival:ParkCarnival,getSimulation:()=>visitors.carnival,
    isOpen:()=>gateAdmission.isOpen(),isRunning:()=>state.speed>0&&debug?.diagnostics?.simulation!==false,pay:fee=>guestPayment(fee,'attraction')}),
   ParkGardenRestaurantPlay.create({model:M,getShops:()=>visitors.shops,isOpen:()=>gateAdmission.isOpen()}),
   ParkUmbrellaShopPlay.create({model:M,getShops:()=>visitors.shops,isOpen:()=>gateAdmission.isOpen()}),
   ParkBalloonShopPlay.create({model:M,getShops:()=>visitors.shops,isOpen:()=>gateAdmission.isOpen()})],
  paint:ParkVisitorPlay.hud({root:$('visitor-play-hud'),wallet:$('visitor-play-wallet'),tickets:$('visitor-play-tickets'),
   name:$('visitor-play-name'),instructions:$('visitor-play-instructions'),result:$('visitor-play-result'),progress:$('visitor-play-progress')})
 });
 const walkingPOV=typeof ParkWalkingPOV==='undefined'?null:ParkWalkingPOV.connect({
  playButton,canPlay,visitorPlay,freeControls:$('free-pov-controls'),
  canFree:()=>inPark&&S.available&&!editMode()&&!eyedropper&&!patrolDraft&&!pointers.size&&!document.querySelector('dialog[open]'),
  prepareFree:()=>{setParkUpdates(false);S.cancelFocus?.();assetHover.clear();closeGuest();closeStaff();closeStructure();showInsight(null);},
  paths:()=>{
   if(freeSurfaceRevision!==revision){freeSurfaceRevision=revision;freeSurface=ParkFreeWalk.surface(M,state,occupied,owner=>visitors.rides.rides.get(owner)?.entryKey,ParkPathModels.queueCenterline);}
   return freeSurface;
  },
  sources:{
   guest:{button:$('visitor-pov'),selected:()=>personInspector.selected('guest'),
    find:id=>visitors.guests.find(g=>g.id===id),interiorLabel:()=> 'Guest is indoors'},
   staff:{button:$('staff-pov'),selected:()=>personInspector.selected('staff'),
    find:id=>crew.workers.find(w=>w.id===id),interiorLabel:ParkStaff.activity}
  },
  exitButton:$('walking-pov-exit'),lookButton:$('walking-pov-look'),screen:$('park-screen'),focusFallback:$('return-menu'),
  hud:$('walking-pov-hud'),name:$('walking-pov-name'),activity:$('walking-pov-activity'),scene:S,canvas,land:M.LAND,
  allowed:()=>active()&&!editMode()&&!patrolDraft&&!pointers.size&&!loadDialog.open,
  headBob:()=>settings.povHeadBob&&!reduced,
  invalidate,notify:toast,onEnter:()=>{setParkUpdates(false);assetHover.clear();showInsight(null)}
 });
 $('new-park').onclick=()=>showPark({...M.defaults(),speed:0,introCoachPending:true});
 mapDialogs.bind();
 settingsPanel.bind(audioEnabled,audioVolume);
 // The title menu remains the sole authored release-note source.
 function setParkUpdates(open,restoreFocus=false){
  const button=$('park-updates-toggle'),panel=$('park-updates'),body=$('park-updates-body');
  if(open&&!body.childElementCount){
   const source=document.querySelector('.game-updates .updates-body');
   body.replaceChildren(...Array.from(source.children,node=>node.cloneNode(true)));
  }
  panel.hidden=!open;
  button.setAttribute('aria-expanded',String(open));
  if(!open&&restoreFocus)button.focus({preventScroll:true});
 }
 $('park-updates-toggle').addEventListener('click',()=>setParkUpdates($('park-updates').hidden));
 $('park-updates-close').addEventListener('click',()=>setParkUpdates(false,true));
 function openPauseMenu(){if(!menuDialog.open){setParkUpdates(false);menuDialog.showModal();invalidate()}}
 $('return-menu').addEventListener('click',openPauseMenu);
 $('stay').addEventListener('click',()=>menuDialog.close());
 $('pause-settings').onclick=openSettings;
 $('park-guide-button').onclick=openGuide;
 $('title-guide').onclick=openGuide;
 $('guide-done').onclick=()=>guideDialog.close();
 $('pause-save').onclick=()=>openSave(false);
 $('pause-return').onclick=()=>leaveDialog.showModal();
 $('cancel-leave').onclick=()=>leaveDialog.close();
 $('leave').onclick=()=>{leaveDialog.close();menuDialog.close();showTitle()};
 $('save-leave').onclick=()=>{leaveDialog.close();openSave(true)};
 for(const b of document.querySelectorAll('[data-speed]'))b.addEventListener('click',()=>{state.speed=+b.dataset.speed;paintClock();researchPanel.live();invalidate()});
 for(const b of document.querySelectorAll('[data-cat]'))b.addEventListener('click',()=>setCategory(category===b.dataset.cat?null:b.dataset.cat));$('close-panel').addEventListener('click',()=>{const key=category;setCategory(null);document.querySelector('[data-cat="'+key+'"]')?.focus()});
 $('mobile-view').onclick=()=>{
  const button=$('mobile-view');
  const expanded=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!expanded));
  syncViewport();
 };
 $('pan-mode').onclick=()=>{const tool=currentTool();if(assignmentSelection.active){finishAssignment(false);return}cancelPlacement(tool,'done');if(tool){const button=selectedStructure?$('structure-close'):category?document.querySelector('[data-cat="'+category+'"]'):$('pan-mode');button?.focus({preventScroll:true})}};$('cam-left').onclick=()=>cameraChange(()=>S.rotate(-Math.PI/8));$('cam-right').onclick=()=>cameraChange(()=>S.rotate(Math.PI/8));$('cam-in').onclick=()=>cameraChange(()=>S.zoom(.8));$('cam-out').onclick=()=>cameraChange(()=>S.zoom(1.25));$('cam-home').onclick=()=>cameraChange(()=>S.fit(state.parcels));$('cam-overview').onclick=()=>cameraChange(()=>S.overview());$('build-rotate').onclick=()=>rotateBuild();
 $('build-randomize').onclick=()=>{if(!active()||pointers.size||!currentTool()?.randomize?.())return;scenerySeed=scenerySeed===null?Math.floor(Math.random()*4294967296):null;syncPlacement();updateGhost();invalidate();toast(scenerySeed===null?'Scenery randomization off':'Scenery randomization on · 360° rotation · ±10% height')};
 $('mobile-pan').onclick=()=>{if(!active()||pointers.size)return;mobilePan=!mobilePan;pathDrag=null;lastPointer=null;updateGhost();invalidate()};
 $('mobile-place').onclick=()=>{if(!active()||pointers.size||!mobilePreview()||!mobileTile)return;build(null,false,mobileTile);updateGhost();invalidate()};
 $('build-search-input').addEventListener('input',e=>{buildShortcuts.setQuery(e.target.value);if(category==='search'){renderCategory();syncViewport();invalidate()}});
 $('build-search-input').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();setCategory(null);$('search-tool').focus()}});
 $('eyedropper-tool').onclick=()=>{if(!active()||pointers.size)return;const next=!eyedropper;closeGuest();closeStaff();setCategory(null);eyedropper=next;document.body.classList.toggle('eyedropper-active',next);$('eyedropper-tool').setAttribute('aria-pressed',String(next));$('pan-mode').setAttribute('aria-pressed',String(!next));canvas.classList.toggle('building',next);syncPlacement();syncMobileControls();updateGhost();invalidate()};
 $('bulldoze').onclick=()=>{if(!S.available)return;const next=!removing;closeStaff();setCategory(null);removing=next;$('pan-mode').setAttribute('aria-pressed',String(!next));$('bulldoze').setAttribute('aria-pressed',String(next));canvas.classList.toggle('building',next);syncPlacement();updateGhost();invalidate()};
 function active(){return !cctvPanel.active&&!walkingPOV?.active&&!walkingPOV?.selecting&&inPark&&S.available&&!settingsDialog.open&&!menuDialog.open&&!guideDialog.open&&!researchDialog.open&&!leaveDialog.open&&!saveDialog.open&&!recruitmentDialog.open&&!assignmentPromptDialog.open&&!demolitionDialog.open}
 const hoverLabel=$('asset-hover-label');
 const assetHover=ParkAssetHover.create({resolve:structureAt,allowed:()=>active()&&!loadDialog.open&&!placementActive()&&!patrolDraft&&!S.focusing?.()&&!document.hidden,overWorld:p=>document.elementFromPoint(p.x,p.y)===canvas,change:b=>{if(!b)hoverLabel.hidden=true;invalidate()},highlightChange:invalidate});
 transportUI=ParkInfrastructurePanel.create({doc:document,$,I:M.infrastructure,scene:S,canvas,getPark:()=>state,getParkingStats:id=>visitors.transport?.parkingStats(id),
  allowed:()=>active()&&!loadDialog.open&&!placementActive()&&!patrolDraft&&!insightMaximize.active&&!document.hidden,
  overWorld:p=>document.elementFromPoint(p.x,p.y)===canvas,
  layout:panel=>{const bottom=document.querySelector('.bottom').getBoundingClientRect().top-8,top=document.querySelector('.clock').getBoundingClientRect().bottom+6;panel.style.bottom=Math.max(8,window.innerHeight-bottom)+'px';panel.style.maxHeight=Math.max(64,bottom-top)+'px'},
  onPurchase:()=>{paintClock();if(insight==='parkmap')parkMap.refresh()},notify:toast,invalidate});
 // Share the existing pointer gesture lifecycle, keeping structure hover unchanged.
 const worldHover={move:p=>{if(transportUI.move(p))assetHover.clear();else assetHover.move(p)},hold:()=>{transportUI.clearHover();assetHover.hold()},clear:()=>{transportUI.clearHover();assetHover.clear()}};
 ParkInput.connectPointer({
  canvas,S,pointers,isInPark:()=>inPark,active,assetHover:worldHover,cameraChange,placementActive,activeRotationAsset,
  mobilePreview,startMobileDrag,currentTool,updateGhost,invalidate,rotateBuild,positionMobile,isQueue,isPath,tileAt,
  undoPatrolPoint,cancelPlacement,equipRideAccess,extendQueueAt,build,
  input:{
   get pathDrag(){return pathDrag},set pathDrag(value){pathDrag=value},
   get lastPointer(){return lastPointer},set lastPointer(value){lastPointer=value},
   get touchSeen(){return touchSeen},set touchSeen(value){touchSeen=value},
   get mobileTile(){return mobileTile},set mobileTile(value){mobileTile=value},
   get mobilePan(){return mobilePan},
   get patrolDraft(){return patrolDraft},set patrolDraft(value){patrolDraft=value},
   get pathAnchor(){return pathAnchor},
  }
 });
 const cursorHint=ParkPlacementCursorHint.connect({
  canvas,label:$('placement-cursor-hint'),action:$('placement-cursor-hint').querySelector('[data-place-action]'),
  allowed:()=>active()&&currentTool()?.cursorHint&&!patrolDraft&&!phone.matches&&!pointers.size&&!document.hidden&&!document.querySelector('dialog[open]'),
  actionText:()=>pathAnchor?'Place':'Set start',counter:$('placement-cursor-hint').querySelector('[data-place-count]'),counterValue:()=>currentTool()?.id==='queue'?queuePreviewLimit:null,window,document
 });
 ParkInput.connectKeyboard({document,S,walkingPOV,cameraChange,rotateBuild,
  blocked:e=>cctvPanel.active||insightMaximize.active&&e.key!=='Escape'||walkingPOV?.selecting||!inPark||settingsDialog.open||menuDialog.open||guideDialog.open||researchDialog.open||leaveDialog.open||saveDialog.open||recruitmentDialog.open||assignmentPromptDialog.open||demolitionDialog.open||e.ctrlKey||e.metaKey||e.altKey||(e.key!=='Escape'||!coasterEditor.active&&!insightMaximize.active)&&/INPUT|SELECT|TEXTAREA/.test(e.target.tagName),
  escape(){if(insightMaximize.active)insightMaximize.restore();else if(!$('park-updates').hidden)setParkUpdates(false,true);else if(transportUI.selected)transportUI.close();else if(cameraAssignment)finishCameraAssignment(false);else if(assignmentSelection.active)finishAssignment(false);else if(patrolDraft){patrolDraft=null;paintStaff();invalidate()}else if(insight)showInsight(null,true);else if(staffSelection())closeStaff();else if(selectedStructure||gateInspector.active)closeStructure();else if(placementActive())cancelPlacement(currentTool(),'escape');else if(guestKey()!==null)closeGuest();else if(category)setCategory(null);else openPauseMenu();}
 });
 function sceneArgs(prof,diag){return [!inPark,frames.angle,settings.quality,state.builds,ghost,editMode(),revision,fx,worldPeople(),settings.motion&&!reduced,visitors.rides.rides,gateInspector.active?gateTarget:selectedStructure,state.minutes,visitors.transport?.vehicles||[],state.parcels,isLand(),visitors.carnival.games,settings.pathMotion,settings.dynamicShadows,settings,growthFrame,assetHover.highlight,prof,diag,[guestKey(),staffSelection()?.id],placementChanges.revisions,visitors,gateAdmission?.door,framePose,state,securityCameras,debug?.lightingMinutes??null,debug?.astraOptimization!==false]}
 function frame(now,dt){const diag=debug?.diagnostics,astraOptimization=debug?.astraOptimization!==false,prof=inPark&&diag&&debug?.profiler?.begin(now)?debug.profiler:null;let drawn=false;const paused=assignmentSelection.active||settingsDialog.open||menuDialog.open||guideDialog.open||leaveDialog.open||saveDialog.open||recruitmentDialog.open||assignmentPromptDialog.open||demolitionDialog.open,run=!paused&&(!inPark||state.speed>0);
 let frameMark=prof?.mark();
 setWeatherRunning(inPark&&run&&!document.hidden);
 personInspector.presentation(inPark&&!walkingPOV?.active&&!document.hidden,run&&settings.motion&&!reduced&&!document.hidden);
 const movementHz=diag?.visitorMovementHz??0;
 const interpolate=!!(inPark&&run&&movementHz&&diag?.movementInterpolation&&diag?.simulation!==false);
 // Presentation reset is independent of any unspent authoritative walking.
 const poseMode=movementHz?movementHz+':'+interpolate+':'+state.speed:'';
 if(poseOwner!==visitors||lastPoseMode!==poseMode){
  visitors.configureMovementPresentation(interpolate,true);
  poseOwner=visitors;lastPoseMode=poseMode;
 }
 framePose=interpolate?(prof?profiledMovementPose:visitors.movementPose):null;
 poseProfiler=prof;poseSamples=0;
 if(prof){prof.count('movementSelectedHz',movementHz);prof.count('movementInterpolation',interpolate?1:0);}
 prof?.end('frameSetup',frameMark);
 if(inPark&&run){const simSeconds=dt*state.speed,parkMinutes=ParkCalendar.toParkMinutes(simSeconds);
  frameMark=prof?.mark();
  const capture=prof?.recording?prof:null,debugBefore=capture?visitors.guests.length:0,debugArrivals=capture?visitors.arrivals:0;
  debug?.tick(dt);
  if(capture){
   const added=visitors.guests.length-debugBefore;
   capture.count('visitorsAdded',added);capture.count('visitorArrivals',visitors.arrivals-debugArrivals);
   if(added>0)capture.simulation?.count('visitor.population-added',added);
  }
  prof?.end('debugTick',frameMark);let mark=prof?.mark();const previousDoor=gateAdmission.door;if(diag?.simulation!==false)visitors.tick(simSeconds,prof,diag?.randomRoutes!==false,diag?.detailedVisitorProfiling===true,diag?.visitorNeedsHz,movementHz,astraOptimization);prof?.end('visitors',mark);mark=prof?.mark();crew.tick(simSeconds,prof?.simulation);prof?.end('staff',mark);mark=prof?.mark();advanceResearch(parkMinutes);prof?.end('research',mark);if(gateAdmission.door!==previousDoor||crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||now-lastGuestPaint>=500){frames.dirty=true}if(now-lastGuestPaint>=500){lastGuestPaint=now;if(prof?.recording)prof.count('hudRefreshes',1);const uiMark=prof?.mark();researchPanel.live();paintGuests();paintStructure();if(staffSelection())paintStaff();else personInspector.paint();prof?.end('hud',uiMark)}frameMark=prof?.mark();const previousMinutes=state.minutes;state.minutes+=parkMinutes;prof?.end('construction',frameMark);frameMark=prof?.mark();M.utilities.tick();prof?.end('utilities',frameMark);frameMark=prof?.mark();if(M.infrastructure.finishConstruction(state)){frames.dirty=true;if(insight==='parkmap')parkMap.refresh();}prof?.end('construction',frameMark);frameMark=prof?.mark();if(settings.pathMotion&&audio.ready()&&buildingProjects.length){const cues=ParkAudio.trackCues(buildingProjects,M,ParkTrackPresets,previousMinutes,state.minutes);if(cues.length){const rect=canvas.getBoundingClientRect();for(const cue of cues)audio.enqueueCue(cue,now,S,rect)}}prof?.end('audio',frameMark);if(buildingProjects.length){frames.dirty=true;
  frameMark=prof?.mark();if(audio.ready()&&!loadDialog.open){const cues=ParkAudio.completionCues(buildingProjects,M,previousMinutes,state.minutes);if(cues.length){const rect=canvas.getBoundingClientRect();for(const cue of cues)audio.enqueueCue(cue,now,S,rect)}}
  prof?.end('audio',frameMark);frameMark=prof?.mark();if(M.finishConstruction(buildingProjects,state.minutes)){lastAudioScan=-Infinity;rebuild('construction');paintStructure()}prof?.end('construction',frameMark);}const m=Math.floor(state.minutes);if(m!==lastMinute){frameMark=prof?.mark();M.tickWear(state.builds,m-lastMinute,Math.random,visitors.rides.rides,null,state,settings.developerTuning);prof?.end('wear',frameMark);frameMark=prof?.mark();M.utilities.sample();prof?.end('utilities',frameMark);if(state.minutes-lastOperatingSample>=4){frameMark=prof?.mark();refreshOperatingStatistics(true);prof?.end('operatingStats',frameMark);}lastMinute=m;frameMark=prof?.mark();paintClock();prof?.end('clockUI',frameMark);frames.dirty=true}}
 if(inPark&&!run){frameMark=prof?.mark();debug?.tick(0);prof?.end('debugTick',frameMark);frameMark=prof?.mark();if(insight==='finance'&&now-lastFinancePaint>=500){lastFinancePaint=now;if(prof?.recording)prof.count('hudRefreshes',1);financePanel.paint()}if(insight==='security'&&now-lastSecurityPaint>=500){lastSecurityPaint=now;if(prof?.recording)prof.count('hudRefreshes',1);securityPanel.paint()}prof?.end('hud',frameMark);}
 frameMark=prof?.mark();const pathCues=pathFX.takeCues(now);
 if(inPark&&!paused&&!loadDialog.open&&audio.ready()&&pathCues.length){const rect=canvas.getBoundingClientRect();for(const group of pathCues){const cue=ParkAudio.pathCue(group,S,rect);if(cue)audio.enqueueCue(cue,now,S,rect)}}
 updateParkAudio(now,run,paused||loadDialog.open);
 prof?.end('audio',frameMark);frameMark=prof?.mark();
 const hadFX=!!fx;fx=inPark?pathFX.frame(now,settings.pathMotion):null;if(fx||hadFX)frames.dirty=true;
 const hadGrowth=!!growthFrame;growthFrame=inPark?growthFX.frame(now,settings.pathMotion):null;if(growthFrame||hadGrowth)frames.dirty=true;
 if(inPark&&(S.lodAnimating?.()||S.worldLODAnimating?.()||S.coasterAnimating?.()||S.immersiveDetailPending?.()))frames.dirty=true;
 const ambientMotion=inPark&&run&&settings.motion&&!reduced&&(S.waterAnimating?.()||S.upgradeAnimating?.()||S.immersiveDetailAnimating?.()||S.smokeAnimating?.());
 const transportMotion=inPark&&run&&settings.pathMotion&&settings.motion&&!reduced&&S.transportConstructionAnimating?.();
 if(transportMotion||inPark&&run&&securityCameras?.hasActive())frames.dirty=true;
 if(inPark&&S.immersiveDetailPending?.())frames.dirty=true;
 if(inPark&&run&&(S.hoardingAnimating?.()||S.celebrationAnimating?.()||ambientMotion))frames.dirty=true;
 prof?.end('environmentFX',frameMark);frameMark=prof?.mark();
 if(walkingPOV?.active){if(staffBubbles.hasWork)staffBubbles.clear();if(walkingPOV.step(dt,paused||loadDialog.open))frames.dirty=true}
 else if(inPark&&S.stepFocus?.(dt)){worldHover.clear();frames.dirty=true}
 if(cameraAssignment&&refreshCameraAssignment(false,now)){previewCameraAssignment();frames.dirty=true;}
 assetHover.validate();transportUI.validate();cursorHint.refresh();
 prof?.end('cameraInteraction',frameMark);
 if(frames.dirty){if(coasterEditor.active){frameMark=prof?.mark();ghost=coasterEditor.paint(revision);prof?.end('cameraInteraction',frameMark);}const renderMark=prof?.mark(),gpuCapture=prof?.gpuCapture;gpuCapture?.begin();try{lastTriangles=S.draw(...sceneArgs(prof,diag))||0;}finally{gpuCapture?.end();}prof?.end('scene',renderMark);drawn=true;renderCount++;if(!walkingPOV?.active){const overlayMark=prof?.mark();if(coasterEditor.active)coasterEditor.paintOverlay();ParkAssetHover.paint(hoverLabel,assetHover.target,M,S,canvas.getBoundingClientRect());transportUI.paint(now);paintRideMarkers();paintStaffMarkers();const coverage=selectedEntertainment(),guards=visibleGuardCoverage(),cameras=visibleCameraCoverage();if(insight==='staff'||patrolDraft?.plan||coverage||guards||cameras){const overview=crew.patrolOverview();patrolOverlay.paint({overview:insight==='staff',selected:staffSelection(),draft:patrolDraft?.plan??null,entertainment:coverage,guards,cameras,...overview});}else patrolOverlay.hide();if(guestKey()!==null||staffSelection()||selectedStructure||routeBuilding||!$('guest-route').hasAttribute('hidden'))paintPersonRoute(now,run);prof?.end('overlays',overlayMark);const thoughtsMark=prof?.mark();if(diag?.thoughts===false)clearThoughts();else paintThoughts(now,prof);prof?.end('thoughts',thoughtsMark)}frames.dirty=false}
 // Paused parks still expire visible thought bubbles without redrawing WebGL.
 else if(inPark&&!walkingPOV?.active&&(settings.thoughtDisplay==='change'&&thoughtBubbles.hasWork||staffBubbles.hasWork)){const mark=prof?.mark();if(diag?.thoughts===false)clearThoughts();else paintThoughts(now,prof);prof?.end('thoughts',mark)}
 frameMark=prof?.mark();
 cameraCompass.paint(active()&&!loadDialog.open&&!insightMaximize.active);
 if(active()&&!loadDialog.open&&!insightMaximize.active&&!document.querySelector('dialog[open]')){
  const motion=settings.motion&&!reduced;
  if(cameraAssignment){
   if(drawn||!cameraLinkOverlay.visible)cameraLinkOverlay.paint({camera:cameraAssignment.camera,targets:cameraAssignment.targets,pointer:lastPointer,hover:cameraOfficeAt(lastPointer),motion});
  }else if(assignmentSelection.active){
   const draft=assignmentSelection.draft,worker=draft.worker;
   if(drawn||!cameraLinkOverlay.visible)cameraLinkOverlay.paintTargets({sourcePoint:{x:worker.x,y:(worker.y??0)+1.7*(worker.scale??1),z:worker.z},targets:draft.targets,pointer:lastPointer,hover:linkTargetAt(lastPointer,draft.targets),motion,targetLabel:worker.roleId==='medic'?'LINK CENTRE':'LINK RIDE'});
  }else if(!placementActive()&&!patrolDraft&&selectedStructure&&M.items[selectedStructure.id]?.securityCamera){
   const connection=securityCameras?.info(selectedStructure);
   if(connection?.office&&selectedStructure.securityOfficeKey===M.ownerKey(connection.office)){
    if(drawn||!cameraLinkOverlay.visible)cameraLinkOverlay.paint({camera:selectedStructure,connection,motion});
   }else if(cameraLinkOverlay.visible)cameraLinkOverlay.clear();
  }else if(cameraLinkOverlay.visible)cameraLinkOverlay.clear();
 }else if(cameraLinkOverlay.visible)cameraLinkOverlay.hide();
 prof?.end('linkOverlay',frameMark);frameMark=prof?.mark();
 const markerRole=staffHub.highlightRole;
 if(markerRole!==null&&active()&&!placementActive()&&!patrolDraft&&!loadDialog.open&&!insightMaximize.active&&!document.querySelector('dialog[open]')){
  if(drawn||!staffWorldMarkers.visible){staffWorldMarkers.paint(crew.workers,markerRole,framePose);}
 }else staffWorldMarkers.hide();
 prof?.end('staffWorldMarkers',frameMark);
 if(cctvPanel.active){const mark=prof?.mark();cctvPanel.tick(now,()=>sceneArgs(null,diag));prof?.end('cctv',mark);}
 if(framePose&&prof)prof.count('interpolationAttempts',poseSamples);
 poseProfiler=null;
 frameMark=prof?.mark();
 if(inPark){if(!perfStart)perfStart=now;if(now-perfStart>=800){$('perf-fps').textContent=Math.round(renderCount*1000/Math.max(1,now-perfStart))+' FPS';$('perf-tris').textContent=lastTriangles.toLocaleString('en-US')+' tris';
 const metrics=S.renderStats(),frameMs=renderCount?(now-perfStart)/renderCount:null;
 $('park-performance').title=(frameMs===null?'Idle':frameMs.toFixed(1)+' ms / rendered frame')+' · '+metrics.drawCalls+' draw calls · '+(metrics.bufferBytes/1048576).toFixed(2)+' MiB vertex buffers';
 renderCount=0;perfStart=now}}
 if(prof){const metrics=S.renderStats(),profileData={drawn,astraOptimization,simulationRunning:run&&diag?.simulation!==false,people:visitors.guests.length+crew.workers.length,...metrics};prof?.end('metricsCollection',frameMark);prof.finish(profileData)}
 const wallMotion=inPark&&run&&(S.hoardingAnimating?.()||S.celebrationAnimating?.());
 frames.end();
 if(frames.dirty||inPark&&(S.lodAnimating?.()||S.worldLODAnimating?.()||S.coasterAnimating?.())||walkingPOV?.turning||debug?.profiler?.recording||S.focusing?.()||fx||growthFrame||wallMotion||transportMotion&&!phone.matches||ambientMotion&&!phone.matches||inPark&&run&&(crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||buildingProjects.length)&&!phone.matches)frames.request();
 else if(inPark)frames.delay(cctvPanel.active?Math.min(100,cctvPanel.interval):run&&(transportMotion||ambientMotion||crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||buildingProjects.length)?17:180);
 else frames.idle();
 prof?.postFrame();
 }
 for(const d of [settingsDialog,menuDialog,guideDialog,researchDialog,leaveDialog,saveDialog,loadDialog,recruitmentDialog,assignmentPromptDialog])d.addEventListener('close',invalidate);
 document.addEventListener('visibilitychange',()=>{visitors.resetMovementPresentation();soundtrack.setHidden(document.hidden);if(document.hidden){setWeatherRunning(false);personInspector.presentation(false,false);debug?.profiler?.cancel();worldHover.clear();transportUI.validate();stopParkAudio();pathFX.discardCues();frames.cancel()}else invalidate()});
 window.addEventListener('resize',()=>{worldHover.clear();syncViewport();invalidate()});
 window.addEventListener('blur',()=>worldHover.clear());
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>syncViewport());for(const selector of ['.topbar','.clock','.bottom','#placement-hud'])observer.observe(document.querySelector(selector))}
 document.querySelector('.game-updates').open=!phone.matches;
 const debug=typeof ParkDebug==='undefined'?null:ParkDebug.connect({document,desktop:matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine)'),getPark:()=>state,getVisitors:()=>visitors,model:M,onCash:paintClock,onWeather:paintClock,onUnlock:syncResearchProgress,onBreakdown:()=>paintStructure(true),onSpawn:()=>{frames.dirty=true},invalidate,createGpuCapture:S.createGpuCapture,configuration:()=>({speed:state.speed,settings:{...settings},viewport:{width:canvas.clientWidth,height:canvas.clientHeight},guests:visitors.guests.length,buildings:state.builds.length})});
 refreshLoad();ensureFrame();
})();
+access.cost.toLocaleString('en-US');
  }
  if(item.track)next+=' · Tap the track marker to build the circuit';
  toast(item.name+(M.constructing(r.build)?' construction started':' built')+next);
  if(item.securityCamera)startCameraAssignment(r.build,p);
 }
 function demolitionTarget(p){
  if(!p)return null;
  const structure=S.hitStructure(p.x,p.y,state.builds);
  if(structure)return structure;
  const t=tileAt(p),n=t?M.removalIndex(state,t.x,t.z,occupied):undefined;
  return n===undefined?null:state.builds[n];
 }
 const demolition=ParkDemolition.connect({$,M,demolitionDialog,getPark:()=>state,getCrew:()=>crew,getVisitors:()=>visitors,
  commit(plan){
   if(selectedStructure&&plan.removed.includes(selectedStructure))closeStructure();
    state.builds=plan.builds;ParkSecurityCameras.clearRemoved(state.builds,plan.removed,M.items,M.ownerKey);pathFX.clear();fx=null;growthFX.clear();growthFrame=null;lastPointer=null;rebuild();
  },
  clearPointer:()=>{lastPointer=null},updateGhost,invalidate,toast
 });
 const {requestDemolition}=demolition;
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
 // Shared native confirmation: capture the current incident and park, never a stale quote.
 function openCriticalRepair(b){
  if(!inPark||!state.builds.includes(b)||!M.maintenance.awaitingApproval(b)||confirmation.active)return false;
  const park=state,info=M.maintenance.breakdownInfo(b),incident=info.incident,estimate=crew.repairInfo(b).minutes;
  const money=n=>'$'+n.toLocaleString('en-US');
  const commit=accept=>{
   if(state!==park)return {ok:false,reason:'This park is no longer active'};
   const result=M.maintenance.approveBreakdown(b,park,incident,accept);
   if(result.ok){refreshOperatingStatistics();paintClock();paintStructure(true);invalidate();}
   return result;
  };
  const opened=confirmation.open({title:'Critical Breakdown',name:M.items[b.id].name,
   message:'Repairs needed · '+info.mechanics+' mechanics · Approx. '+estimate+' park min of work (travel extra).',
   detail:'Replacement parts: '+money(info.quote)+' · Available cash: '+money(park.cash)+(park.cash<info.quote?' · Insufficient funds.':'')+' · Ride remains closed until repaired.',
   acceptLabel:'Accept · '+money(info.quote),declineLabel:'Deny / defer',acceptDisabled:park.cash<info.quote,focusDecline:true,
   onAccept:()=>commit(true),onDecline:()=>commit(false),onClosed:()=>{paintStructure(true);invalidate();}
  });
  if(opened)invalidate();
  return opened;
 }
 function clearRideMarkers(){for(const marker of rideMarkers.values())marker.remove();rideMarkers.clear()}
 function constructionETA(stage){
  return state.speed===0?'Paused':Math.ceil(ParkCalendar.toSimulationSeconds(stage.remaining)/state.speed)+'s';
 }
 function paintRideMarkers(){
  if(!inPark||!S.available){clearRideMarkers();return}
  const bounds=canvas.getBoundingClientRect(),visible=new Set();
  function marker(key,x,y,z,label,eta='',handle=false,trackOwner=null,repairOwner=null){
   const p=S.project(x,y,z);
   if(!p||p.x<bounds.left+12||p.x>bounds.right-12||p.y<bounds.top+22||p.y>bounds.bottom-10)return;
   visible.add(key);let node=rideMarkers.get(key);
   if(!node){
    node=document.createElement(trackOwner||repairOwner?'button':'span');
    if(trackOwner){node.type='button';node.className='ride-world-marker track-warning';node.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 3L5 21M17 3L19 21M5 6H19M5 12H19M3 18H21"/></svg>';node.addEventListener('click',()=>resumeTrack(node.trackOwner))}
    else if(repairOwner){node.type='button';node.className='ride-world-marker critical-repair-warning';node.innerHTML='<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 2L23 21H1Z" fill="#c73342" stroke="#ffe3df" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 8v6m0 3v.2" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';node.addEventListener('click',()=>{if(active()&&!loadDialog.open&&!placementActive()&&!patrolDraft&&!insightMaximize.active)openCriticalRepair(node.repairOwner)})}
    else node.className=handle?'ride-world-marker queue-handle':eta?'ride-world-marker construction-marker':'ride-world-marker access-warning';
    node.markerLabel=label;node.title=label;node.setAttribute('aria-label',label);
    $('ride-world-markers').append(node);rideMarkers.set(key,node);
   }
   if(trackOwner)node.trackOwner=trackOwner;
   if(repairOwner)node.repairOwner=repairOwner;
   if(node.markerLabel!==label){node.markerLabel=label;node.title=label;node.setAttribute('aria-label',label)}
   const text=handle?'↔':eta||'!';
   if(!trackOwner&&!repairOwner&&node.textContent!==text)node.textContent=text;
   node.style.transform='translate('+Math.round(p.x)+'px,'+Math.round(p.y)+'px) translate(-50%,'+(handle?'-50%':'-100%')+')';
  }
  const handles=isQueue()&&(phone.matches||touchUI.matches)?queueHandles().filter(q=>!queueBusy(q)):[];
  const handleOwners=new Set(handles.map(q=>M.ownerKey(q.ride)));
  for(const q of handles){const t=q.tail;marker(M.ownerKey(q.ride)+':touch-handle',(t.x+.5)*M.TILE,.2,(t.z+.5)*M.TILE,'Drag here to build queue','',true)}
  const repairMarkersAllowed=active()&&!loadDialog.open&&!placementActive()&&!patrolDraft&&!insightMaximize.active;
  for(const r of visitors.rides.rides.values()){
   if(repairMarkersAllowed&&M.maintenance.awaitingApproval(r.build)){
    const b=r.build,f=M.footprint(b.id,b.x,b.z,b.rot);
    marker(r.id+':critical-repair',(f.x+f.w/2)*M.TILE,(M.items[b.id].height??3)+.8,(f.z+f.h/2)*M.TILE,'Critical Breakdown · '+M.items[b.id].name+' · Review repairs','',false,null,b);
   }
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
 const bubbleSurface=ParkThoughtBubbles.createSurface({document,host:$('guest-thoughts'),canvas,projector:rect=>S.projector(rect),poolLimit:38});
 // Anchor to the shared character proportions instead of an oversized fixed height.
 const bubbleHead=g=>ParkCharacterBody.eyeHeight(g)+.32*(g.scale||1);
 const thoughtBubbles=bubbleSurface.create({headHeight:bubbleHead});
 const staffStatus=ParkStaffStatusIcons.create(()=>crew.statusPolicy);
 const staffBubbles=bubbleSurface.create({thoughtId:staffStatus.thought,personVisible:ParkCrowdRenderer.visibleGuest,headHeight:bubbleHead,profilePrefix:'staffStatus',className:'staff-status-bubble',priority:true});
 function clearThoughts(channel){if(channel!=='staff')thoughtBubbles.clear();if(channel!=='visitor')staffBubbles.clear()}
 function resetThoughts(){clearThoughts();staffStatus.clear()}
 let framePose=null,poseProfiler=null,poseSamples=0,lastPoseMode='',poseOwner=null;
 function profiledMovementPose(g){
  if((poseSamples++&31)!==0)return visitors.movementPose(g);
  if(!poseProfiler)return visitors.movementPose(g);
  const mark=poseProfiler.mark(),p=visitors.movementPose(g);
  poseProfiler.end('interpolationSample',mark);poseProfiler.count('interpolationTimingSamples',1);
  return p;
 }
 function paintThoughts(now,prof){
  if(!inPark||!S.available){clearThoughts();return}
  const projection=bubbleSurface.frame(),cameraKey=S.bubbleCameraKey(),forcePosition=cameraKey===null;
   thoughtBubbles.paint({now,guests:visitors.guests,display:settings.thoughtDisplay,selected:guestKey(),max:phone.matches?12:24,motion:settings.motion&&!reduced,thoughtInfo:visitors.thoughtInfo,prof,pose:framePose,projection,cameraKey,forcePosition});
   const showStaff=settings.staffStatusIcons&&active()&&!placementActive()&&!patrolDraft&&!loadDialog.open&&!insightMaximize.active&&!document.querySelector('dialog[open]');
   staffBubbles.paint({now,guests:crew.workers,display:showStaff?'always':'hidden',selected:staffSelection()?.id??null,max:phone.matches?6:12,motion:settings.motion&&!reduced,thoughtInfo:ParkStaffStatusIcons.info,prof,projection,cameraKey,forcePosition});
 }
 function inspectAt(p){
  // Vacant/constructing security slots are intentional purchase targets even
  // when waiting visitors project onto the same screen pixels.
  const scanner=transportUI?.hit(p);
  if(scanner?.type==='security_checkpoint'&&M.infrastructure.status(state,scanner.id).state!=='completed'){closeStaff();closeGuest();closeStructure();showInsight(null);transportUI.select(scanner);return}
  let nearest=null,best=24;
  for(const g of worldPeople()){if(!ParkCrowdRenderer.visibleGuest(g))continue;const visual=framePose?framePose(g):g,q=S.project(visual.x,(visual.y||0)+1*visual.scale,visual.z);if(!q)continue;const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<best){best=d;nearest=g}}
  if(nearest?.role){selectStaff(nearest);return}
  closeStaff();
  if(!nearest||nearest.stage==='riding'){closeGuest();inspectStructure(p);return}
  if(selectedStructure||gateInspector.active||transportUI?.selected)closeStructure();
  personInspector.open('guest',nearest.id);
 }
 function worldPeople(){return crew.workers.length?visitors.guests.concat(crew.workers):visitors.guests}
 function closeGuest(){personInspector.close('guest');}
 function closeStaff(){personInspector.close('staff');}
 function selectStaff(worker){
  if(worker.roleId==='security'&&insight==='security')showInsight(null);
  closeGuest();closeStructure();patrolDraft=null;
  personInspector.open('staff',worker);
  parkMap.refreshLayer('entertainer');
 }
 function paintStaff(){
  if(!staffSelection())return;
  personInspector.paint();
  if(insight==='parkmap')parkMap.refreshLayer('entertainer');
 }
 function placeStaffMarker(id,x,z){
  const el=$(id),rect=canvas.getBoundingClientRect();
  const p=x===undefined||!S.available?null:S.project(x,.12,z);
  el.hidden=!p||p.x<rect.left||p.x>rect.right||p.y<rect.top||p.y>rect.bottom;
  if(!el.hidden){el.style.left=p.x+'px';el.style.top=p.y+'px';}
 }
 function paintStaffMarkers(){
  const worker=staffSelection();
  if(!worker||worker.hidden){$('staff-marker').hidden=true;return}
  const location=ParkStaff.location(worker);
  placeStaffMarker('staff-marker',location?.x,location?.z);
 }
 function pickPatrolPoint(p){
  const t=tileAt(p),key=t&&M.inside(t.x,t.z)?M.tileKey(t):null;
  if(key===null||!visitors.network.paths.has(key)){toast('Pick a public path tile');return}
  if(patrolDraft.points.length>=ParkStaffPatrol.maxPoints){toast('Patrol point limit reached · press Done');return}
  if(patrolDraft.points.includes(key)){toast('Choose a different path tile');return}
  const points=[...patrolDraft.points,key],plan=crew.previewPatrol(staffSelection(),points,patrolDraft.plan);
  if(!plan){toast('Choose a path connected to this employee and the patrol');return}
  patrolDraft={points,plan};paintStaff();invalidate();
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
 function startCameraAssignment(camera,point=null){
  if(!state.builds.includes(camera)||!M.items[camera.id]?.securityCamera)return;
  closeGuest();closeStaff();closeStructure();clearTool();showInsight(null);
  category=null;$('category-panel').hidden=true;
  for(const button of document.querySelectorAll('[data-cat]'))button.setAttribute('aria-pressed','false');
  cameraAssignment={camera,targets:new Set(),ghost:null,nextRefresh:0};
  refreshCameraAssignment(true);
  canvas.classList.add('building');syncPlacement();lastPointer=point;updateGhost();invalidate();
  if(!cameraAssignment.targets.size)toast('No operational Security Office with free slots. You can wait for construction or cancel and assign later.');
 }
 function refreshCameraAssignment(force=false,now=performance.now()){
  const draft=cameraAssignment;if(!draft)return false;
  if(!state.builds.includes(draft.camera)){clearTool();return false;}
  if(!force&&now<draft.nextRefresh)return false;
  draft.nextRefresh=now+250;
  const targets=securityCameras.targets(draft.camera);
  if(draft.ghost&&ParkCameraLinkOverlay.sameTargets(draft.targets,targets))return false;
  draft.targets=new Set(targets);
  draft.ghost={assignmentFootprints:targets.map(b=>({...M.footprint(b.id,b.x,b.z,b.rot),height:M.items[b.id].height}))};
  ghost=draft.ghost;
  return true;
 }
 function linkTargetAt(p,targets){
  if(!p||!targets)return null;
  const marked=cameraLinkOverlay.pick(p);
  if(marked&&targets.has(marked))return marked;
  let b=structureAt(p);const t=tileAt(p);
  if(!targets.has(b)&&t&&M.inside(t.x,t.z))b=state.builds[occupied.get(M.tileKey(t))];
  return targets.has(b)?b:null;
 }
 function cameraOfficeAt(p){return linkTargetAt(p,cameraAssignment?.targets);}
 function previewCameraAssignment(){
  if(!cameraAssignment)return;
  ghost=cameraAssignment.ghost;
  const count=cameraAssignment.targets.size;
  statusText(count?'CCTV link · '+count+' available office'+(count===1?'':'s')+' · '+((touchUI.matches||touchSeen)?'Tap a glowing office or link icon':'Click a glowing office or link icon')+' · Park running at selected speed':'CCTV link · No operational office with a free slot · Wait or cancel');
 }
 function pickCameraOffice(p){
  if(!cameraAssignment)return;
  refreshCameraAssignment(true);
  if(!cameraAssignment)return;
  const b=cameraOfficeAt(p);
  if(!b){previewCameraAssignment();toast('Choose a glowing Security Office with a free slot');invalidate();return;}
  const result=securityCameras.assign(cameraAssignment.camera,b);
  if(!result.ok){refreshCameraAssignment(true);previewCameraAssignment();toast(result.reason);invalidate();return;}
  finishCameraAssignment(true);
 }
 function finishCameraAssignment(assigned){
  const draft=cameraAssignment;if(!draft)return;
  clearTool();
  if(state.builds.includes(draft.camera))selectStructure(draft.camera);
  toast(assigned?'CCTV assigned to Security Office':draft.camera.securityOfficeKey?'Previous office assignment retained':'Camera unassigned · inactive');invalidate();
 }
 function startAssignment(worker,returnTo){
  if(!worker||!['ride_attendant','medic'].includes(worker.roleId))return false;
  // Clear unrelated selection before starting; no simulation tick occurs
  // between closing recruitment and arming the paused placement tool.
  closeGuest();closeStaff();closeStructure();clearTool();showInsight(null);
  category=null;$('category-panel').hidden=true;
  for(const button of document.querySelectorAll('[data-cat]'))button.setAttribute('aria-pressed','false');
  assignmentSelection.start(worker,returnTo);
  if(recruitmentDialog.open)recruitmentDialog.close();
  canvas.classList.add('building');syncPlacement();updateGhost();invalidate();
  return true;
 }
 function previewAssignment(){
  const draft=assignmentSelection.draft;if(!draft)return;
  ghost=draft.ghost;
  const target=draft.worker.roleId==='medic'?'Trauma Centre':'ride';
  statusText('Assign '+draft.worker.name+' · '+(draft.targets.size?'Select a highlighted '+target+' ('+draft.targets.size+' available)':'No reachable '+target+' with an available post')+(draft.worker.record.assignment?' · Cancel to retain assignment':' · Skip for automatic assignment'));
 }
 function pickAssignment(p){
  const draft=assignmentSelection.draft;
  if(!draft)return;
  const build=linkTargetAt(p,draft.targets);
  const result=assignmentSelection.pick(build);
  if(!result.ok){toast(result.reason);return}
  finishAssignment(true);
 }
 function finishAssignment(assigned){
  const draft=assignmentSelection.reset();if(!draft)return;
  clearTool();
  const message=assigned?draft.worker.name+' assigned to '+(M.items[draft.worker.record.assignment?.assetId]?.name??'ride'):
   draft.worker.name+(draft.worker.record.assignment?' retains their previous assignment':' will be assigned automatically');
  if(draft.returnTo?.recruitment&&state.builds.includes(draft.returnTo.recruitment)){
   selectStructure(draft.returnTo.recruitment);
   paintRecruitment();$('recruitment-status').textContent=message;
   if(!recruitmentDialog.open)recruitmentDialog.showModal();$('recruitment-close').focus();
  }else if(crew.workers.includes(draft.worker)){selectStaff(draft.worker);}
  paintStaffRoster();toast(message);invalidate();
 }
 function assignRideFromInspector(b,workerId){
  const worker=crew.workers.find(w=>w.record.id===workerId);
  if(!worker){toast('Select a hired ride attendant');return}
  const result=crew.assign(worker,b);toast(result.ok?worker.name+' assigned to '+M.items[b.id].name:result.reason);
  paintStructure(true);paintStaff();invalidate();
 }
 function clearRideAssignment(b){
  const worker=crew.assignedAttendant(b);
  if(worker&&crew.clearAssignment(worker)){toast(worker.name+' returned to automatic assignment');paintStructure(true);paintStaff();invalidate();}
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
   const existing=crew.workers.find(worker=>worker.record.id===id&&!worker.pendingDismissal),hired=!!existing;
   const button=recruitmentElement('button','primary recruitment-hire',hired?'Already hired':state.cash<candidate.cost?'Need $'+candidate.cost:'Hire · $'+candidate.cost);
   button.type='button';button.disabled=hired||state.cash<candidate.cost;
   button.setAttribute('aria-label',hired?candidate.name+' already hired':state.cash<candidate.cost?'Not enough cash to hire '+candidate.name:'Hire '+candidate.name+' for $'+candidate.cost);
   button.addEventListener('click',()=>{
    const centre=selectedStructure,result=crew.hire(centre,id);
    $('recruitment-status').textContent=result.ok?candidate.name+' hired. Daily wage $'+M.staffDailyWage(id)+'. Start the clock to see them walk.':result.reason;
    if(result.ok){
     // Present the decision before rebuilding the applicant cards. No
     // temporary selection or world mutation is needed until Yes.
     if(result.worker.roleId==='ride_attendant')assignmentPrompt.open(result.worker,{recruitment:centre});
     paintClock();paintRecruitment();paintStaffRoster();invalidate();
     if(!assignmentPrompt.active)$('recruitment-close').focus({preventScroll:true});
    }
   });
   if(hired)card.classList.add('recruitment-hired');
   card.append(header,rating,stats,button);
   if(existing?.roleId==='ride_attendant'){
    const assign=recruitmentElement('button','recruitment-hire',existing.record.assignment?'Reassign ride':'Assign ride');
    assign.type='button';assign.addEventListener('click',()=>assignmentPrompt.open(existing,{recruitment:selectedStructure}));
    card.append(assign);
   }
   list.append(card);
  }
 }
 // Single pointer-transparent overlay, projected with the 3D camera.
 // Roster refresh is selection-scoped and uses the existing 500ms HUD cadence.
 let routeBuilding=null,routeCrew=null,routeRefreshAt=-Infinity,inboundRouteWorkers=[];
 const extraRouteMarkers=[];
 function paintPersonRoute(now,run){
  const svg=$('guest-route'),staff=staffSelection(),g=staff??personInspector.selected('guest');
  if(!inPark||(!g&&!selectedStructure)){
   routeBuilding=null;routeCrew=null;inboundRouteWorkers=[];
   svg.setAttribute('hidden','');if(guestKey()!==null)closeGuest();return;
  }
  const routes=[],rect=canvas.getBoundingClientRect();
  if(g){
   routeBuilding=null;routeCrew=null;inboundRouteWorkers=[];
   const route=staff?crew.destinationRoute(g):visitors.destinationRoute(g);
   if(framePose&&!staff&&route.points.length){
    const visual=framePose(g);
    if(visual!==g)route.points[0]={x:visual.x,z:visual.z};
   }
   routes.push(route);
  }else{
   if(routeBuilding!==selectedStructure||routeCrew!==crew||now>=routeRefreshAt){
    routeBuilding=selectedStructure;routeCrew=crew;routeRefreshAt=now+500;
    inboundRouteWorkers=crew.inboundWorkers(selectedStructure);
   }
   // Live revalidation removes arrived or redirected workers between refreshes.
   for(const worker of inboundRouteWorkers){
    if(crew.destinationBuilding(worker)!==selectedStructure)continue;
    const route=crew.destinationRoute(worker);
    if(route.points.length>1)routes.push(route);
   }
  }
  if(!rect.width||!rect.height){svg.setAttribute('hidden','');return;}
  const fmt=n=>n.toFixed(1),xy=p=>fmt(p.x)+' '+fmt(p.y),motion=run&&settings.motion&&!reduced;
  let line='',arrows='',count=0,firstStart=null,firstEnd=null;
  const startMarker=$('guest-route-start'),endMarker=$('guest-route-end');
  function setMarker(marker,point){marker.setAttribute('cx',fmt(point.x));marker.setAttribute('cy',fmt(point.y));}
  function extraMarker(index,from,to){
   let pair=extraRouteMarkers[index];
   if(!pair){
    pair=['guest-route-end','guest-route-start'].map(id=>{
     const el=document.createElementNS('http://www.w3.org/2000/svg','use');
     el.setAttribute('href','#'+id);svg.append(el);return el;
    });
    extraRouteMarkers.push(pair);
   }
   for(const [el,point,origin] of [[pair[0],to,firstEnd],[pair[1],from,firstStart]]){
    el.style.display='';el.setAttribute('x',fmt(point.x-origin.x));el.setAttribute('y',fmt(point.y-origin.y));
   }
  }
  for(const route of routes){
   const pts=route.points.map(p=>{const q=S.project(p.x,.20,p.z);return q?{x:q.x-rect.left,y:q.y-rect.top}:{x:NaN,y:NaN}}).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));
   if(!pts.length||!g&&pts.length<2)continue;
   const from=pts[0],to=pts.at(-1);
   line+='M '+pts.map(xy).join(' L ')+' ';
   if(!count){
    firstStart=from;firstEnd=to;setMarker(startMarker,from);setMarker(endMarker,to);
    endMarker.style.display=pts.length>1?'':'none';
   }else extraMarker(count-1,from,to);
   count++;
   const lengths=pts.slice(1).map((p,i)=>Math.hypot(p.x-pts[i].x,p.y-pts[i].y)),total=lengths.reduce((a,b)=>a+b,0),spacing=Math.max(24,total/160),phase=motion?(now*.035)%spacing:spacing/2;
   let offset=phase,base=0;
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
  }
  for(let i=Math.max(0,count-1);i<extraRouteMarkers.length;i++)for(const el of extraRouteMarkers[i])el.style.display='none';
  if(!count){svg.setAttribute('hidden','');return;}
  svg.removeAttribute('hidden');svg.style.left=rect.left+'px';svg.style.top=rect.top+'px';svg.style.width=rect.width+'px';svg.style.height=rect.height+'px';svg.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);
  $('guest-route-line').setAttribute('d',line);$('guest-route-shadow').setAttribute('d',line);
  $('guest-route-line').style.opacity=motion?String(.72+.23*Math.sin(now*.005)):'0.9';
  $('guest-route-arrows').setAttribute('d',arrows);
 }
 function closeStructure(){
  transportUI?.close();selectedStructure=null;if(!cameraAssignment&&!assignmentSelection.active)cameraLinkOverlay.clear();gateInspector.close();structureInspector.reset();$('structure-panel').hidden=true;document.querySelector('.bottom-tools').hidden=false;document.querySelector('.camera-tools').hidden=false;$('build-status').hidden=false;syncViewport();invalidate();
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
 function openGate(tab='overview'){
  if(!active()||placementActive())return;if(tab==='finances'){openFinance();return;}closeGuest();closeStaff();closeStructure();clearTool();category=null;$('category-panel').hidden=true;showInsight(null);
  document.querySelector('.bottom-tools').hidden=true;document.querySelector('.camera-tools').hidden=true;$('build-status').hidden=true;gateInspector.open(tab);syncViewport();invalidate();
 }
 function inspectStructure(p){
  const scanner=transportUI?.hit(p);
  if(scanner?.type==='security_checkpoint'){closeStructure();showInsight(null);transportUI.select(scanner);return}
  const hit=S.hitStructure(p.x,p.y,state.builds,gateTarget);if(hit===gateTarget){openGate();return}
  const b=hit||structureAt(p);
  if(!b){const site=transportUI?.hit(p);if(site){closeStructure();showInsight(null);transportUI.select(site);return}if(selectedStructure||gateInspector.active||transportUI?.selected)closeStructure();return}
  selectStructure(b);
  if(M.items[b.id]?.recruitment&&!M.constructing(b))openRecruitment();
 }
 function selectStructure(b){
  b=M.linked.group(state.builds,b)[0]??b;
  if(M.items[b.id]?.securityCamera&&insight==='security')showInsight(null);
  if(gateInspector.active)closeStructure();clearTool();category=null;$('category-panel').hidden=true;selectedStructure=b;$('structure-panel').hidden=false;document.querySelector('.bottom-tools').hidden=true;document.querySelector('.camera-tools').hidden=true;$('build-status').hidden=true;paintStructure(true);syncViewport();invalidate();
 }
 function beginAddon(parent,id){
  if(!state.builds.includes(parent)||!M.linked.forParent(parent.id).some(item=>item.id===id))return;
  const research=M.linked.researchStatus(state,id);
  if(!research.available){toast(research.reason);return;}
  closeStructure();clearTool();
  addonParent=parent;selected=id;
  canvas.classList.add('building');$('pan-mode').setAttribute('aria-pressed','false');
  syncPlacement();if(mobilePreview())seedMobileTile();updateGhost();invalidate();
 }
 function canEditStructure(b){
  const group=M.linked.group(state.builds,b);
  if(group.length>1){
   if(group.some(member=>crew.protects(member))||!visitors.canRemoveBatch(state.builds,group)){
    toast('Wait for staff and guests to finish using the linked buildings');return false;
   }
  }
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
  ghost={ok:plan.ok,f:plan.f,preview:plan.build,attachments:plan.attachments,paving:plan.paving,sceneryBase:plan.sceneryBase,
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
  M.moveStaffAssignments(state.staff,moving.build,b);
  ParkSecurityCameras.remapOffice(plan.builds,moving.build,b,M.items,M.ownerKey);
  state.builds=plan.builds;pathFX.clear();fx=null;growthFX.clear();growthFrame=null;clearTool();rebuild();
  if(i.track){beginTrack(b);toast(i.name+' moved · Draw a new circuit and queue');return}
  selectStructure(b);
  toast(i.name+' moved'+(i.ride?' · Build a new queue':''));
 }
 function trashStructure(){if(selectedStructure)requestDemolition([selectedStructure],false)}
 const cctvPanel=ParkCCTVPanel.create({$,scene:S,canvas,land:M.LAND,getRuntime:()=>({builds:state.builds,cameras:securityCameras,minutes:state.minutes}),invalidate});
 const structureInspector=ParkStructureInspector.create({
  document,model:M,carnival:ParkCarnival,getBuilding:()=>selectedStructure,
  getRuntime:()=>({state,visitors,crew,securityOffices,securityCameras}),preview:S.preview,constructionETA,
  actions:{motion:()=>settings.motion&&!reduced,invalidate,locateEngineeringStaff:worker=>locateStaff(worker,true),locateEngineeringBuild:b=>{
   if(!state.builds.includes(b))return;
   selectStructure(b);
   const f=M.footprint(b.id,b.x,b.z,b.rot);
   S.focusAt((f.x+f.w/2)*M.TILE,(f.z+f.h/2)*M.TILE,settings.motion&&!reduced);
  },openResearch,openUpgradeResearch,installUpgrade,beginAddon,removeAddon:child=>requestDemolition([child],false),refreshOperatingStatistics,paintClock,paintStaff,openRecruitment,openStaffRoster,beginTrack,assignRideFromInspector,clearRideAssignment,openCriticalRepair}
 });
 structureInspector.register({
  id:'security-camera-feeds',root:'security-camera-feeds',matches:({i})=>!!i.securityOffice,
  paint(){$('security-camera-feeds').disabled=!S.available;},
  bind(on){on('security-camera-feeds','click',({b})=>cctvPanel.open(b));}
 });
 structureInspector.register({
  id:'camera-office-assignment',root:'camera-assign-office',matches:({i})=>!!i.securityCamera,
  paint({b}){$('camera-assign-office').textContent=b.securityOfficeKey?'Change office':'Assign office';},
  bind(on){on('camera-assign-office','click',({b})=>startCameraAssignment(b));}
 });
 structureInspector.register({
  id:'pillar-track',root:'coaster-inspector',matches:({b})=>!!M.coaster.profile(b),
  paint({b}){
   const button=$('coaster-build');
   button.disabled=visitors.rides.editBlocked(b);
   button.title=button.disabled?'Wait for guests to exit and active work to finish':'';
   button.textContent=b.coasterRoute?.closed?'Edit Track':b.coasterRoute?.pillars.length?'Continue Track':'Build Track';
  },
  bind(on){on('coaster-build','click',({b})=>beginCoaster(b))}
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
 function paintStructure(force=false){structureInspector.paint(force);gateInspector.paint(force);}
 $('structure-close').onclick=closeStructure;
 $('structure-move').onclick=beginMove;
 $('structure-trash').onclick=trashStructure;
 $('track-undo').onclick=()=>currentTool()?.undo?.();
 $('land-mode').onclick=()=>{if(!isLand())return;pathDrag=null;landMode=landMode==='rectangle'?'brush':'rectangle';landModeUI();lastPointer=null;updateGhost();invalidate()};
 const settingsTabs=ParkGuide.tabs(settingsDialog),guideTabs=ParkGuide.tabs(guideDialog);
 const researchDialog=$('research-dialog'),researchView=ParkResearchView.create(ParkProgressionDefinitions,M);
 const catalogueGlow=ParkResearchPanel.createCatalogueGlow({catalogue:M.catalogue,hidden:researchView.assetHidden,root:$('park-screen'),motion:()=>settings.motion&&!reduced});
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
   return parkResearch.snapshot(team,capacity,state.speed===0,settings.developerTuning);
  },
  onOpen:()=>researchNotice.syncHost(),motion:()=>settings.motion&&!reduced,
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
 function markDiscoveriesViewed(){if(researchDialog.open&&$('research-tab-tree').getAttribute('aria-selected')==='true')researchUnread.viewed();}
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
  const before=state.progression,discovered=parkResearch.advance(minutes,crew.researchTeam,settings.developerTuning);
  if(!discovered.length)return;
  catalogueGlow.notify({...state,progression:before},state);
  for(const id of discovered){researchUnread.add(id);researchNotice.show(id);}
  syncResearchProgress();markDiscoveriesViewed();
 }
 function openResearch(){refreshOperatingStatistics();researchPanel.open();invalidate()}
 function openUpgradeResearch(id){refreshOperatingStatistics();researchPanel.openDiscovery(id);markDiscoveriesViewed();invalidate()}
 $('research-toggle').onclick=openResearch;
 ParkInsightMaximize.connectDialog({dialog:researchDialog,button:$('research-maximize'),title:'Research & Development',onChange:invalidate});
 $('research-close').onclick=()=>researchDialog.close();
 const assetViewer=ParkAssetViewer.create({document,model:M,preview:S.preview,thumbnails:sceneryThumbs,guide:guideDialog,
  allowed:id=>!researchView.assetHidden(inPark?state:null,id)});
 let guideBuilt=false,guideCodexProgress;
 function openGuide(){
  if(!guideBuilt){
   ParkGuide.render(guideDialog,M,V);
   guideBuilt=true;
  }
  if(inPark)refreshOperatingStatistics();
  const park=inPark?state:null,progress=park?.progression??null;
  if(guideCodexProgress!==progress){
   ParkAssetCodex.render($('guide-assets'),M,document,sceneryThumbs,{hidden:id=>researchView.assetHidden(park,id)},assetViewer.open);
   guideCodexProgress=progress;
  }
  ParkAssetCodex.updateRequirements($('guide-assets'),M,rule=>researchView.describe(rule,park),park);
  ParkMilestoneView.render($('guide-milestones'),inPark?parkStatistics:null,parkMilestones,ParkStatistics.metrics);
  guideDialog.showModal();invalidate();
 }
 function mobilePreview(){return (touchUI.matches||touchSeen)&&!patrolDraft&&!!currentTool()?.pinnedTouch?.()}
 function syncMobileControls(){
  const touch=(touchUI.matches||touchSeen)&&placementActive(),preview=mobilePreview();
  document.body.classList.toggle('touch-placement',touch);
  $('mobile-place').hidden=!preview||!!currentTool()?.ownConfirm;$('mobile-place').disabled=!mobileTile;
  $('mobile-pan').hidden=!touch;$('mobile-pan').setAttribute('aria-pressed',String(mobilePan));
  $('mobile-pan').textContent=mobilePan?'Move camera ✓':'Move camera';
  if(assignmentSelection.active)$('pan-mode').textContent=assignmentSelection.draft.worker.record.assignment?'Cancel · Keep assignment':'Skip · Automatic';
  else if(touch)$('pan-mode').textContent=currentTool()?.doneLabel??(preview?'Cancel':'Done');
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
 function cameraChange(fn){if(walkingPOV?.active||!inPark||!S.available)return;assetHover.clear();transportUI?.clearHover();pathDrag=null;fn();updateGhost();invalidate()}
 function rotateBuild(step=1){if(patrolDraft||!currentTool()?.rotate?.())return false;rotation=((ghost?.rot??rotation)+step%4+4)%4;manualRotation=true;updateGhost();invalidate();return true}
 function undoPatrolPoint(){if(!patrolDraft?.points.length)return false;const points=patrolDraft.points.slice(0,-1);patrolDraft={points,plan:points.length?crew.previewPatrol(staffSelection(),points,patrolDraft.plan):null};paintStaff();invalidate();return true;}
 $('recruitment-close').onclick=()=>recruitmentDialog.close();
 let freeSurface=null,freeSurfaceRevision=-1;
 const desktopPlay=matchMedia('(hover: hover) and (pointer: fine)');
 const canPlay=()=>desktopPlay.matches&&!phone.matches;
 const playButton=$('play-as-visitor');
 
 const visitorPlay=ParkVisitorPlay.create({
  providers:[ParkWaterBlasterPlay.create({model:M,carnival:ParkCarnival,getSimulation:()=>visitors.carnival,
   isOpen:()=>gateAdmission.isOpen(),isRunning:()=>state.speed>0&&debug?.diagnostics?.simulation!==false,
   pay:fee=>guestPayment(fee,'attraction')}),
   ParkStrengthTesterPlay.create({model:M,carnival:ParkCarnival,getSimulation:()=>visitors.carnival,
    isOpen:()=>gateAdmission.isOpen(),isRunning:()=>state.speed>0&&debug?.diagnostics?.simulation!==false,pay:fee=>guestPayment(fee,'attraction')}),
   ParkGardenRestaurantPlay.create({model:M,getShops:()=>visitors.shops,isOpen:()=>gateAdmission.isOpen()}),
   ParkUmbrellaShopPlay.create({model:M,getShops:()=>visitors.shops,isOpen:()=>gateAdmission.isOpen()}),
   ParkBalloonShopPlay.create({model:M,getShops:()=>visitors.shops,isOpen:()=>gateAdmission.isOpen()})],
  paint:ParkVisitorPlay.hud({root:$('visitor-play-hud'),wallet:$('visitor-play-wallet'),tickets:$('visitor-play-tickets'),
   name:$('visitor-play-name'),instructions:$('visitor-play-instructions'),result:$('visitor-play-result'),progress:$('visitor-play-progress')})
 });
 const walkingPOV=typeof ParkWalkingPOV==='undefined'?null:ParkWalkingPOV.connect({
  playButton,canPlay,visitorPlay,freeControls:$('free-pov-controls'),
  canFree:()=>inPark&&S.available&&!editMode()&&!eyedropper&&!patrolDraft&&!pointers.size&&!document.querySelector('dialog[open]'),
  prepareFree:()=>{setParkUpdates(false);S.cancelFocus?.();assetHover.clear();closeGuest();closeStaff();closeStructure();showInsight(null);},
  paths:()=>{
   if(freeSurfaceRevision!==revision){freeSurfaceRevision=revision;freeSurface=ParkFreeWalk.surface(M,state,occupied,owner=>visitors.rides.rides.get(owner)?.entryKey,ParkPathModels.queueCenterline);}
   return freeSurface;
  },
  sources:{
   guest:{button:$('visitor-pov'),selected:()=>personInspector.selected('guest'),
    find:id=>visitors.guests.find(g=>g.id===id),interiorLabel:()=> 'Guest is indoors'},
   staff:{button:$('staff-pov'),selected:()=>personInspector.selected('staff'),
    find:id=>crew.workers.find(w=>w.id===id),interiorLabel:ParkStaff.activity}
  },
  exitButton:$('walking-pov-exit'),lookButton:$('walking-pov-look'),screen:$('park-screen'),focusFallback:$('return-menu'),
  hud:$('walking-pov-hud'),name:$('walking-pov-name'),activity:$('walking-pov-activity'),scene:S,canvas,land:M.LAND,
  allowed:()=>active()&&!editMode()&&!patrolDraft&&!pointers.size&&!loadDialog.open,
  headBob:()=>settings.povHeadBob&&!reduced,
  invalidate,notify:toast,onEnter:()=>{setParkUpdates(false);assetHover.clear();showInsight(null)}
 });
 $('new-park').onclick=()=>showPark({...M.defaults(),speed:0,introCoachPending:true});
 mapDialogs.bind();
 settingsPanel.bind(audioEnabled,audioVolume);
 // The title menu remains the sole authored release-note source.
 function setParkUpdates(open,restoreFocus=false){
  const button=$('park-updates-toggle'),panel=$('park-updates'),body=$('park-updates-body');
  if(open&&!body.childElementCount){
   const source=document.querySelector('.game-updates .updates-body');
   body.replaceChildren(...Array.from(source.children,node=>node.cloneNode(true)));
  }
  panel.hidden=!open;
  button.setAttribute('aria-expanded',String(open));
  if(!open&&restoreFocus)button.focus({preventScroll:true});
 }
 $('park-updates-toggle').addEventListener('click',()=>setParkUpdates($('park-updates').hidden));
 $('park-updates-close').addEventListener('click',()=>setParkUpdates(false,true));
 function openPauseMenu(){if(!menuDialog.open){setParkUpdates(false);menuDialog.showModal();invalidate()}}
 $('return-menu').addEventListener('click',openPauseMenu);
 $('stay').addEventListener('click',()=>menuDialog.close());
 $('pause-settings').onclick=openSettings;
 $('park-guide-button').onclick=openGuide;
 $('title-guide').onclick=openGuide;
 $('guide-done').onclick=()=>guideDialog.close();
 $('pause-save').onclick=()=>openSave(false);
 $('pause-return').onclick=()=>leaveDialog.showModal();
 $('cancel-leave').onclick=()=>leaveDialog.close();
 $('leave').onclick=()=>{leaveDialog.close();menuDialog.close();showTitle()};
 $('save-leave').onclick=()=>{leaveDialog.close();openSave(true)};
 for(const b of document.querySelectorAll('[data-speed]'))b.addEventListener('click',()=>{state.speed=+b.dataset.speed;paintClock();researchPanel.live();invalidate()});
 for(const b of document.querySelectorAll('[data-cat]'))b.addEventListener('click',()=>setCategory(category===b.dataset.cat?null:b.dataset.cat));$('close-panel').addEventListener('click',()=>{const key=category;setCategory(null);document.querySelector('[data-cat="'+key+'"]')?.focus()});
 $('mobile-view').onclick=()=>{
  const button=$('mobile-view');
  const expanded=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!expanded));
  syncViewport();
 };
 $('pan-mode').onclick=()=>{const tool=currentTool();if(assignmentSelection.active){finishAssignment(false);return}cancelPlacement(tool,'done');if(tool){const button=selectedStructure?$('structure-close'):category?document.querySelector('[data-cat="'+category+'"]'):$('pan-mode');button?.focus({preventScroll:true})}};$('cam-left').onclick=()=>cameraChange(()=>S.rotate(-Math.PI/8));$('cam-right').onclick=()=>cameraChange(()=>S.rotate(Math.PI/8));$('cam-in').onclick=()=>cameraChange(()=>S.zoom(.8));$('cam-out').onclick=()=>cameraChange(()=>S.zoom(1.25));$('cam-home').onclick=()=>cameraChange(()=>S.fit(state.parcels));$('cam-overview').onclick=()=>cameraChange(()=>S.overview());$('build-rotate').onclick=()=>rotateBuild();
 $('build-randomize').onclick=()=>{if(!active()||pointers.size||!currentTool()?.randomize?.())return;scenerySeed=scenerySeed===null?Math.floor(Math.random()*4294967296):null;syncPlacement();updateGhost();invalidate();toast(scenerySeed===null?'Scenery randomization off':'Scenery randomization on · 360° rotation · ±10% height')};
 $('mobile-pan').onclick=()=>{if(!active()||pointers.size)return;mobilePan=!mobilePan;pathDrag=null;lastPointer=null;updateGhost();invalidate()};
 $('mobile-place').onclick=()=>{if(!active()||pointers.size||!mobilePreview()||!mobileTile)return;build(null,false,mobileTile);updateGhost();invalidate()};
 $('build-search-input').addEventListener('input',e=>{buildShortcuts.setQuery(e.target.value);if(category==='search'){renderCategory();syncViewport();invalidate()}});
 $('build-search-input').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();setCategory(null);$('search-tool').focus()}});
 $('eyedropper-tool').onclick=()=>{if(!active()||pointers.size)return;const next=!eyedropper;closeGuest();closeStaff();setCategory(null);eyedropper=next;document.body.classList.toggle('eyedropper-active',next);$('eyedropper-tool').setAttribute('aria-pressed',String(next));$('pan-mode').setAttribute('aria-pressed',String(!next));canvas.classList.toggle('building',next);syncPlacement();syncMobileControls();updateGhost();invalidate()};
 $('bulldoze').onclick=()=>{if(!S.available)return;const next=!removing;closeStaff();setCategory(null);removing=next;$('pan-mode').setAttribute('aria-pressed',String(!next));$('bulldoze').setAttribute('aria-pressed',String(next));canvas.classList.toggle('building',next);syncPlacement();updateGhost();invalidate()};
 function active(){return !cctvPanel.active&&!walkingPOV?.active&&!walkingPOV?.selecting&&inPark&&S.available&&!settingsDialog.open&&!menuDialog.open&&!guideDialog.open&&!researchDialog.open&&!leaveDialog.open&&!saveDialog.open&&!recruitmentDialog.open&&!assignmentPromptDialog.open&&!demolitionDialog.open}
 const hoverLabel=$('asset-hover-label');
 const assetHover=ParkAssetHover.create({resolve:structureAt,allowed:()=>active()&&!loadDialog.open&&!placementActive()&&!patrolDraft&&!S.focusing?.()&&!document.hidden,overWorld:p=>document.elementFromPoint(p.x,p.y)===canvas,change:b=>{if(!b)hoverLabel.hidden=true;invalidate()},highlightChange:invalidate});
 transportUI=ParkInfrastructurePanel.create({doc:document,$,I:M.infrastructure,scene:S,canvas,getPark:()=>state,getParkingStats:id=>visitors.transport?.parkingStats(id),
  allowed:()=>active()&&!loadDialog.open&&!placementActive()&&!patrolDraft&&!insightMaximize.active&&!document.hidden,
  overWorld:p=>document.elementFromPoint(p.x,p.y)===canvas,
  layout:panel=>{const bottom=document.querySelector('.bottom').getBoundingClientRect().top-8,top=document.querySelector('.clock').getBoundingClientRect().bottom+6;panel.style.bottom=Math.max(8,window.innerHeight-bottom)+'px';panel.style.maxHeight=Math.max(64,bottom-top)+'px'},
  onPurchase:()=>{paintClock();if(insight==='parkmap')parkMap.refresh()},notify:toast,invalidate});
 // Share the existing pointer gesture lifecycle, keeping structure hover unchanged.
 const worldHover={move:p=>{if(transportUI.move(p))assetHover.clear();else assetHover.move(p)},hold:()=>{transportUI.clearHover();assetHover.hold()},clear:()=>{transportUI.clearHover();assetHover.clear()}};
 ParkInput.connectPointer({
  canvas,S,pointers,isInPark:()=>inPark,active,assetHover:worldHover,cameraChange,placementActive,activeRotationAsset,
  mobilePreview,startMobileDrag,currentTool,updateGhost,invalidate,rotateBuild,positionMobile,isQueue,isPath,tileAt,
  undoPatrolPoint,cancelPlacement,equipRideAccess,extendQueueAt,build,
  input:{
   get pathDrag(){return pathDrag},set pathDrag(value){pathDrag=value},
   get lastPointer(){return lastPointer},set lastPointer(value){lastPointer=value},
   get touchSeen(){return touchSeen},set touchSeen(value){touchSeen=value},
   get mobileTile(){return mobileTile},set mobileTile(value){mobileTile=value},
   get mobilePan(){return mobilePan},
   get patrolDraft(){return patrolDraft},set patrolDraft(value){patrolDraft=value},
   get pathAnchor(){return pathAnchor},
  }
 });
 const cursorHint=ParkPlacementCursorHint.connect({
  canvas,label:$('placement-cursor-hint'),action:$('placement-cursor-hint').querySelector('[data-place-action]'),
  allowed:()=>active()&&currentTool()?.cursorHint&&!patrolDraft&&!phone.matches&&!pointers.size&&!document.hidden&&!document.querySelector('dialog[open]'),
  actionText:()=>pathAnchor?'Place':'Set start',counter:$('placement-cursor-hint').querySelector('[data-place-count]'),counterValue:()=>currentTool()?.id==='queue'?queuePreviewLimit:null,window,document
 });
 ParkInput.connectKeyboard({document,S,walkingPOV,cameraChange,rotateBuild,
  blocked:e=>cctvPanel.active||insightMaximize.active&&e.key!=='Escape'||walkingPOV?.selecting||!inPark||settingsDialog.open||menuDialog.open||guideDialog.open||researchDialog.open||leaveDialog.open||saveDialog.open||recruitmentDialog.open||assignmentPromptDialog.open||demolitionDialog.open||e.ctrlKey||e.metaKey||e.altKey||(e.key!=='Escape'||!coasterEditor.active&&!insightMaximize.active)&&/INPUT|SELECT|TEXTAREA/.test(e.target.tagName),
  escape(){if(insightMaximize.active)insightMaximize.restore();else if(!$('park-updates').hidden)setParkUpdates(false,true);else if(transportUI.selected)transportUI.close();else if(cameraAssignment)finishCameraAssignment(false);else if(assignmentSelection.active)finishAssignment(false);else if(patrolDraft){patrolDraft=null;paintStaff();invalidate()}else if(insight)showInsight(null,true);else if(staffSelection())closeStaff();else if(selectedStructure||gateInspector.active)closeStructure();else if(placementActive())cancelPlacement(currentTool(),'escape');else if(guestKey()!==null)closeGuest();else if(category)setCategory(null);else openPauseMenu();}
 });
 function sceneArgs(prof,diag){return [!inPark,frames.angle,settings.quality,state.builds,ghost,editMode(),revision,fx,worldPeople(),settings.motion&&!reduced,visitors.rides.rides,gateInspector.active?gateTarget:selectedStructure,state.minutes,visitors.transport?.vehicles||[],state.parcels,isLand(),visitors.carnival.games,settings.pathMotion,settings.dynamicShadows,settings,growthFrame,assetHover.highlight,prof,diag,[guestKey(),staffSelection()?.id],placementChanges.revisions,visitors,gateAdmission?.door,framePose,state,securityCameras,debug?.lightingMinutes??null,debug?.astraOptimization!==false]}
 function frame(now,dt){const diag=debug?.diagnostics,astraOptimization=debug?.astraOptimization!==false,prof=inPark&&diag&&debug?.profiler?.begin(now)?debug.profiler:null;let drawn=false;const paused=assignmentSelection.active||settingsDialog.open||menuDialog.open||guideDialog.open||leaveDialog.open||saveDialog.open||recruitmentDialog.open||assignmentPromptDialog.open||demolitionDialog.open,run=!paused&&(!inPark||state.speed>0);
 let frameMark=prof?.mark();
 setWeatherRunning(inPark&&run&&!document.hidden);
 personInspector.presentation(inPark&&!walkingPOV?.active&&!document.hidden,run&&settings.motion&&!reduced&&!document.hidden);
 const movementHz=diag?.visitorMovementHz??0;
 const interpolate=!!(inPark&&run&&movementHz&&diag?.movementInterpolation&&diag?.simulation!==false);
 // Presentation reset is independent of any unspent authoritative walking.
 const poseMode=movementHz?movementHz+':'+interpolate+':'+state.speed:'';
 if(poseOwner!==visitors||lastPoseMode!==poseMode){
  visitors.configureMovementPresentation(interpolate,true);
  poseOwner=visitors;lastPoseMode=poseMode;
 }
 framePose=interpolate?(prof?profiledMovementPose:visitors.movementPose):null;
 poseProfiler=prof;poseSamples=0;
 if(prof){prof.count('movementSelectedHz',movementHz);prof.count('movementInterpolation',interpolate?1:0);}
 prof?.end('frameSetup',frameMark);
 if(inPark&&run){const simSeconds=dt*state.speed,parkMinutes=ParkCalendar.toParkMinutes(simSeconds);
  frameMark=prof?.mark();
  const capture=prof?.recording?prof:null,debugBefore=capture?visitors.guests.length:0,debugArrivals=capture?visitors.arrivals:0;
  debug?.tick(dt);
  if(capture){
   const added=visitors.guests.length-debugBefore;
   capture.count('visitorsAdded',added);capture.count('visitorArrivals',visitors.arrivals-debugArrivals);
   if(added>0)capture.simulation?.count('visitor.population-added',added);
  }
  prof?.end('debugTick',frameMark);let mark=prof?.mark();const previousDoor=gateAdmission.door;if(diag?.simulation!==false)visitors.tick(simSeconds,prof,diag?.randomRoutes!==false,diag?.detailedVisitorProfiling===true,diag?.visitorNeedsHz,movementHz,astraOptimization);prof?.end('visitors',mark);mark=prof?.mark();crew.tick(simSeconds,prof?.simulation);prof?.end('staff',mark);mark=prof?.mark();advanceResearch(parkMinutes);prof?.end('research',mark);if(gateAdmission.door!==previousDoor||crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||now-lastGuestPaint>=500){frames.dirty=true}if(now-lastGuestPaint>=500){lastGuestPaint=now;if(prof?.recording)prof.count('hudRefreshes',1);const uiMark=prof?.mark();researchPanel.live();paintGuests();paintStructure();if(staffSelection())paintStaff();else personInspector.paint();prof?.end('hud',uiMark)}frameMark=prof?.mark();const previousMinutes=state.minutes;state.minutes+=parkMinutes;prof?.end('construction',frameMark);frameMark=prof?.mark();M.utilities.tick();prof?.end('utilities',frameMark);frameMark=prof?.mark();if(M.infrastructure.finishConstruction(state)){frames.dirty=true;if(insight==='parkmap')parkMap.refresh();}prof?.end('construction',frameMark);frameMark=prof?.mark();if(settings.pathMotion&&audio.ready()&&buildingProjects.length){const cues=ParkAudio.trackCues(buildingProjects,M,ParkTrackPresets,previousMinutes,state.minutes);if(cues.length){const rect=canvas.getBoundingClientRect();for(const cue of cues)audio.enqueueCue(cue,now,S,rect)}}prof?.end('audio',frameMark);if(buildingProjects.length){frames.dirty=true;
  frameMark=prof?.mark();if(audio.ready()&&!loadDialog.open){const cues=ParkAudio.completionCues(buildingProjects,M,previousMinutes,state.minutes);if(cues.length){const rect=canvas.getBoundingClientRect();for(const cue of cues)audio.enqueueCue(cue,now,S,rect)}}
  prof?.end('audio',frameMark);frameMark=prof?.mark();if(M.finishConstruction(buildingProjects,state.minutes)){lastAudioScan=-Infinity;rebuild('construction');paintStructure()}prof?.end('construction',frameMark);}const m=Math.floor(state.minutes);if(m!==lastMinute){frameMark=prof?.mark();M.tickWear(state.builds,m-lastMinute,Math.random,visitors.rides.rides,null,state,settings.developerTuning);prof?.end('wear',frameMark);frameMark=prof?.mark();M.utilities.sample();prof?.end('utilities',frameMark);if(state.minutes-lastOperatingSample>=4){frameMark=prof?.mark();refreshOperatingStatistics(true);prof?.end('operatingStats',frameMark);}lastMinute=m;frameMark=prof?.mark();paintClock();prof?.end('clockUI',frameMark);frames.dirty=true}}
 if(inPark&&!run){frameMark=prof?.mark();debug?.tick(0);prof?.end('debugTick',frameMark);frameMark=prof?.mark();if(insight==='finance'&&now-lastFinancePaint>=500){lastFinancePaint=now;if(prof?.recording)prof.count('hudRefreshes',1);financePanel.paint()}if(insight==='security'&&now-lastSecurityPaint>=500){lastSecurityPaint=now;if(prof?.recording)prof.count('hudRefreshes',1);securityPanel.paint()}prof?.end('hud',frameMark);}
 frameMark=prof?.mark();const pathCues=pathFX.takeCues(now);
 if(inPark&&!paused&&!loadDialog.open&&audio.ready()&&pathCues.length){const rect=canvas.getBoundingClientRect();for(const group of pathCues){const cue=ParkAudio.pathCue(group,S,rect);if(cue)audio.enqueueCue(cue,now,S,rect)}}
 updateParkAudio(now,run,paused||loadDialog.open);
 prof?.end('audio',frameMark);frameMark=prof?.mark();
 const hadFX=!!fx;fx=inPark?pathFX.frame(now,settings.pathMotion):null;if(fx||hadFX)frames.dirty=true;
 const hadGrowth=!!growthFrame;growthFrame=inPark?growthFX.frame(now,settings.pathMotion):null;if(growthFrame||hadGrowth)frames.dirty=true;
 if(inPark&&(S.lodAnimating?.()||S.worldLODAnimating?.()||S.coasterAnimating?.()||S.immersiveDetailPending?.()))frames.dirty=true;
 const ambientMotion=inPark&&run&&settings.motion&&!reduced&&(S.waterAnimating?.()||S.upgradeAnimating?.()||S.immersiveDetailAnimating?.()||S.smokeAnimating?.());
 const transportMotion=inPark&&run&&settings.pathMotion&&settings.motion&&!reduced&&S.transportConstructionAnimating?.();
 if(transportMotion||inPark&&run&&securityCameras?.hasActive())frames.dirty=true;
 if(inPark&&S.immersiveDetailPending?.())frames.dirty=true;
 if(inPark&&run&&(S.hoardingAnimating?.()||S.celebrationAnimating?.()||ambientMotion))frames.dirty=true;
 prof?.end('environmentFX',frameMark);frameMark=prof?.mark();
 if(walkingPOV?.active){if(staffBubbles.hasWork)staffBubbles.clear();if(walkingPOV.step(dt,paused||loadDialog.open))frames.dirty=true}
 else if(inPark&&S.stepFocus?.(dt)){worldHover.clear();frames.dirty=true}
 if(cameraAssignment&&refreshCameraAssignment(false,now)){previewCameraAssignment();frames.dirty=true;}
 assetHover.validate();transportUI.validate();cursorHint.refresh();
 prof?.end('cameraInteraction',frameMark);
 if(frames.dirty){if(coasterEditor.active){frameMark=prof?.mark();ghost=coasterEditor.paint(revision);prof?.end('cameraInteraction',frameMark);}const renderMark=prof?.mark(),gpuCapture=prof?.gpuCapture;gpuCapture?.begin();try{lastTriangles=S.draw(...sceneArgs(prof,diag))||0;}finally{gpuCapture?.end();}prof?.end('scene',renderMark);drawn=true;renderCount++;if(!walkingPOV?.active){const overlayMark=prof?.mark();if(coasterEditor.active)coasterEditor.paintOverlay();ParkAssetHover.paint(hoverLabel,assetHover.target,M,S,canvas.getBoundingClientRect());transportUI.paint(now);paintRideMarkers();paintStaffMarkers();const coverage=selectedEntertainment(),guards=visibleGuardCoverage(),cameras=visibleCameraCoverage();if(insight==='staff'||patrolDraft?.plan||coverage||guards||cameras){const overview=crew.patrolOverview();patrolOverlay.paint({overview:insight==='staff',selected:staffSelection(),draft:patrolDraft?.plan??null,entertainment:coverage,guards,cameras,...overview});}else patrolOverlay.hide();if(guestKey()!==null||staffSelection()||selectedStructure||routeBuilding||!$('guest-route').hasAttribute('hidden'))paintPersonRoute(now,run);prof?.end('overlays',overlayMark);const thoughtsMark=prof?.mark();if(diag?.thoughts===false)clearThoughts();else paintThoughts(now,prof);prof?.end('thoughts',thoughtsMark)}frames.dirty=false}
 // Paused parks still expire visible thought bubbles without redrawing WebGL.
 else if(inPark&&!walkingPOV?.active&&(settings.thoughtDisplay==='change'&&thoughtBubbles.hasWork||staffBubbles.hasWork)){const mark=prof?.mark();if(diag?.thoughts===false)clearThoughts();else paintThoughts(now,prof);prof?.end('thoughts',mark)}
 frameMark=prof?.mark();
 cameraCompass.paint(active()&&!loadDialog.open&&!insightMaximize.active);
 if(active()&&!loadDialog.open&&!insightMaximize.active&&!document.querySelector('dialog[open]')){
  const motion=settings.motion&&!reduced;
  if(cameraAssignment){
   if(drawn||!cameraLinkOverlay.visible)cameraLinkOverlay.paint({camera:cameraAssignment.camera,targets:cameraAssignment.targets,pointer:lastPointer,hover:cameraOfficeAt(lastPointer),motion});
  }else if(assignmentSelection.active){
   const draft=assignmentSelection.draft,worker=draft.worker;
   if(drawn||!cameraLinkOverlay.visible)cameraLinkOverlay.paintTargets({sourcePoint:{x:worker.x,y:(worker.y??0)+1.7*(worker.scale??1),z:worker.z},targets:draft.targets,pointer:lastPointer,hover:linkTargetAt(lastPointer,draft.targets),motion,targetLabel:worker.roleId==='medic'?'LINK CENTRE':'LINK RIDE'});
  }else if(!placementActive()&&!patrolDraft&&selectedStructure&&M.items[selectedStructure.id]?.securityCamera){
   const connection=securityCameras?.info(selectedStructure);
   if(connection?.office&&selectedStructure.securityOfficeKey===M.ownerKey(connection.office)){
    if(drawn||!cameraLinkOverlay.visible)cameraLinkOverlay.paint({camera:selectedStructure,connection,motion});
   }else if(cameraLinkOverlay.visible)cameraLinkOverlay.clear();
  }else if(cameraLinkOverlay.visible)cameraLinkOverlay.clear();
 }else if(cameraLinkOverlay.visible)cameraLinkOverlay.hide();
 prof?.end('linkOverlay',frameMark);frameMark=prof?.mark();
 const markerRole=staffHub.highlightRole;
 if(markerRole!==null&&active()&&!placementActive()&&!patrolDraft&&!loadDialog.open&&!insightMaximize.active&&!document.querySelector('dialog[open]')){
  if(drawn||!staffWorldMarkers.visible){staffWorldMarkers.paint(crew.workers,markerRole,framePose);}
 }else staffWorldMarkers.hide();
 prof?.end('staffWorldMarkers',frameMark);
 if(cctvPanel.active){const mark=prof?.mark();cctvPanel.tick(now,()=>sceneArgs(null,diag));prof?.end('cctv',mark);}
 if(framePose&&prof)prof.count('interpolationAttempts',poseSamples);
 poseProfiler=null;
 frameMark=prof?.mark();
 if(inPark){if(!perfStart)perfStart=now;if(now-perfStart>=800){$('perf-fps').textContent=Math.round(renderCount*1000/Math.max(1,now-perfStart))+' FPS';$('perf-tris').textContent=lastTriangles.toLocaleString('en-US')+' tris';
 const metrics=S.renderStats(),frameMs=renderCount?(now-perfStart)/renderCount:null;
 $('park-performance').title=(frameMs===null?'Idle':frameMs.toFixed(1)+' ms / rendered frame')+' · '+metrics.drawCalls+' draw calls · '+(metrics.bufferBytes/1048576).toFixed(2)+' MiB vertex buffers';
 renderCount=0;perfStart=now}}
 if(prof){const metrics=S.renderStats(),profileData={drawn,astraOptimization,simulationRunning:run&&diag?.simulation!==false,people:visitors.guests.length+crew.workers.length,...metrics};prof?.end('metricsCollection',frameMark);prof.finish(profileData)}
 const wallMotion=inPark&&run&&(S.hoardingAnimating?.()||S.celebrationAnimating?.());
 frames.end();
 if(frames.dirty||inPark&&(S.lodAnimating?.()||S.worldLODAnimating?.()||S.coasterAnimating?.())||walkingPOV?.turning||debug?.profiler?.recording||S.focusing?.()||fx||growthFrame||wallMotion||transportMotion&&!phone.matches||ambientMotion&&!phone.matches||inPark&&run&&(crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||buildingProjects.length)&&!phone.matches)frames.request();
 else if(inPark)frames.delay(cctvPanel.active?Math.min(100,cctvPanel.interval):run&&(transportMotion||ambientMotion||crew.workers.length||visitors.guests.length||visitors.transport?.vehicles.length||buildingProjects.length)?17:180);
 else frames.idle();
 prof?.postFrame();
 }
 for(const d of [settingsDialog,menuDialog,guideDialog,researchDialog,leaveDialog,saveDialog,loadDialog,recruitmentDialog,assignmentPromptDialog])d.addEventListener('close',invalidate);
 document.addEventListener('visibilitychange',()=>{visitors.resetMovementPresentation();soundtrack.setHidden(document.hidden);if(document.hidden){setWeatherRunning(false);personInspector.presentation(false,false);debug?.profiler?.cancel();worldHover.clear();transportUI.validate();stopParkAudio();pathFX.discardCues();frames.cancel()}else invalidate()});
 window.addEventListener('resize',()=>{worldHover.clear();syncViewport();invalidate()});
 window.addEventListener('blur',()=>worldHover.clear());
 if(typeof ResizeObserver!=='undefined'){const observer=new ResizeObserver(()=>syncViewport());for(const selector of ['.topbar','.clock','.bottom','#placement-hud'])observer.observe(document.querySelector(selector))}
 document.querySelector('.game-updates').open=!phone.matches;
 const debug=typeof ParkDebug==='undefined'?null:ParkDebug.connect({document,desktop:matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine)'),getPark:()=>state,getVisitors:()=>visitors,model:M,onCash:paintClock,onWeather:paintClock,onUnlock:syncResearchProgress,onBreakdown:()=>paintStructure(true),onSpawn:()=>{frames.dirty=true},invalidate,createGpuCapture:S.createGpuCapture,configuration:()=>({speed:state.speed,settings:{...settings},viewport:{width:canvas.clientWidth,height:canvas.clientHeight},guests:visitors.guests.length,buildings:state.builds.length})});
 refreshLoad();ensureFrame();
})();

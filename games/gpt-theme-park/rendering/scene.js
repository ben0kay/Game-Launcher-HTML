'use strict';
const ParkScene=(()=>{
 const canvas=document.getElementById('world'),fallback=document.getElementById('world-fallback');
 const {daylight,sunShadow,sunlight,groundNoise}=ParkLighting;
 function unavailable(){return {draw(){},resize(){},fit(){},overview(){},entrance(){},pan(){},rotate(){},zoom(){},pick(){return null},project(){return null},hitStructure(){return null},daylight,sunShadow,sunlight,groundNoise,graphicsSupport:{sunlight:false,shadows:false,reflections:false,contact:false,ground:false},renderStats:()=>({triangles:0,drawCalls:0,bufferBytes:0}),available:false}}
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:true,premultipliedAlpha:false});
 if(!gl){fallback.hidden=false;return unavailable()}
 const shadowSupported=gl.getContextAttributes?.()?.stencil===true;
 const graphicsSupport={sunlight:false,shadows:shadowSupported,reflections:false,contact:shadowSupported,ground:false};
 let lightingSupported=false,drawCalls=0;
 const buffers=ParkMeshBuffers.create(gl);
 const {releaseBuffer,releaseMesh}=buffers;
 const {vertexStride}=ParkMeshBuffers;
 function renderStats(){return {triangles:Math.round(triangles),drawCalls,bufferBytes:buffers.bufferBytes}}
 const loc={};
 let size={w:0,h:0},triangles=0;
 let coasterDraftMesh,coasterDraftRevision,coasterDetailKey;
 const coasterSectionArt=new WeakMap(),coasterAssembly=new Map();
 // Cosmetic paid placement only: no saved state or per-frame mesh uploads.
 function clearCoasterAnimation(){
  for(const entry of coasterAssembly.values())releaseMesh(entry.mesh);
  if(coasterAssembly.size)coasterDraftRevision=null;
  coasterAssembly.clear();
 }
 function animateCoasterSections(sections){
  for(const section of sections){
   const old=coasterAssembly.get(section);if(old)releaseMesh(old.mesh);
   coasterAssembly.set(section,{mesh:null,key:null,last:null,elapsed:0,duration:Infinity});
  }
  while(coasterAssembly.size>24){
   const first=coasterAssembly.keys().next().value;
   releaseMesh(coasterAssembly.get(first).mesh);coasterAssembly.delete(first);
  }
  if(sections.length)coasterDraftRevision=null;
 }
 function coasterAnimating(){return coasterAssembly.size>0}
 function advanceCoasterAnimation(now,enabled){
  if(!enabled){clearCoasterAnimation();return}
  for(const [section,entry] of coasterAssembly){
   if(entry.mesh){if(entry.last!==null)entry.elapsed+=Math.min(.10,Math.max(0,(now-entry.last)/1000));entry.last=now}
   if(entry.elapsed>=entry.duration){
    releaseMesh(entry.mesh);coasterAssembly.delete(section);coasterDraftRevision=null;
   }
  }
 }
 function drawCoasterAssembly(mesh){
  for(const entry of coasterAssembly.values())mesh(entry.mesh,0,entry.elapsed);
 }
 let titleMeshes,landMesh,gridMesh,plotMesh,detailsMesh,ghostMesh,fxMesh;
 let priorSelectedGroup,priorHoverGroup,linkedTint=null,linkedHighlight=null;
 let accessMesh,selectedMesh,selectionOutline,carMeshes,coachMesh,carnivalMesh,waterMesh;
 const securitySignals=new Map();
 let landKey='',plotKey='',buildKey='',ghostKey='',rideKey='',selectionKey='',carnivalKey='',waterKey=-1,queueKey=null,accessKey=null,detailsKey=null,fxKey=null,detailsRevision=null,detailsPending=false;
 const {makeProgram,vertex:worldVertex,fragment:worldFragment}=ParkShaders.create(gl,ParkGeometry.materials);
 const lightingPass=ParkLighting.create(gl,loc,graphicsSupport);
 const groundLights=ParkGroundLights.create(gl,loc,ParkModel,{upload,release:releaseMesh,getVertices:()=>verts});
 let verts=[];
 const geo=ParkGeometry.create(()=>verts,vertexStride);
 let distantModels=false;
 function updateModelProfile(graphics,automatic=false){
  distantModels=ParkModelDetail.distant(view.span,distantModels,automatic);
  const next=ParkModelDetail.profile(distantModels?0:graphics?.modelDetail,graphics?.smoothModels);
  if(geo.getModelProfile()===next)return;
  geo.setModelProfile(next);
  buildKey=selectionKey=ghostKey=null;
  construction.clearStages();
  transportConstruction.clear();
  growthMeshes.clear();
 }
 const {vertexCount}=geo;
 const treeModels=ParkTreeModels.create(geo),flowerModels=ParkFlowerModels.create(geo,ParkSceneryTools),shrubModels=ParkShrubModels.create(geo,ParkSceneryTools),furnitureModels=ParkFurnitureModels.create(geo,ParkSceneryTools),decorModels=ParkDecorModels.create(geo,ParkSceneryTools);
 const {tree}=treeModels,{flower}=flowerModels,{bench}=furnitureModels,{lamp}=decorModels;
 const sceneryVariants={...treeModels.variants,...flowerModels.variants,...shrubModels.variants,...furnitureModels.variants,...decorModels.variants};
 const {kiosk,models:shopModels}=ParkShopModels.create(geo,ParkModel);
 const {models:facilityModels,medicalStretcher}=ParkFacilityModels.create(geo,ParkModel);
 let stretcherMesh;
 const stretcherPose={x:0,y:0,z:0,side:[1,0,0],up:[0,1,0],forward:[0,0,1]};
 const rideMeshes=new Map();
 function clearRideMeshes(){for(const record of rideMeshes.values())releaseBuffer(record.mesh.buffer);rideMeshes.clear();rideKey=null;}
 // Geometry-only fields; changing condition, queues, payments or clocks must not upload meshes.
 const geometrySignature=b=>[b.id,b.x,b.z,b.rot,b.sceneryVariant?.yaw,b.sceneryVariant?.height,b.installedUpgrades,b.route,b.coasterRoute];
 const ferrisModels=ParkFerrisModels.create(geo,ParkModel,ParkRides);
 const {wheelRim}=ferrisModels;
 const shadowGeometry=ParkShadows.geometry(()=>verts,ParkModel);
 const {contactPatch}=shadowGeometry;
 const {grandEntrance,gateLeaf,perimeter}=ParkEntranceModels.create(geo,ParkModel,lamp,flower,contactPatch);
 const {gate,coachStop}=ParkRoadModels.create(geo,ParkModel,grandEntrance);
 const {parking}=ParkParkingModels.create(geo,ParkModel,lamp);
 const {arrivalGround}=ParkWaterfrontModels.create(geo,ParkModel);
 const transportSiteModels=ParkTransportSiteModels.create(geo,ParkModel,lamp,ParkParkingModels.create,coachStop);
 const transportConstruction=ParkTransportConstructionRenderer.create(ParkModel.infrastructure,transportSiteModels,{upload,releaseMesh});
 const {land,grid,plotOutline}=ParkTerrainModels.create(geo,ParkModel,arrivalGround,completed=>gate(false,completed),completed=>{parking();transportSiteModels.drawCompleted(completed)},perimeter);
 const {prepareQueues,queueTile,previewQueue,accessAprons,pavingTile,queueSignature}=ParkPathModels.create(geo,ParkModel);
 const {roadVehicle}=ParkVehicleModels.create(geo);
 const carColors=ParkTransport.colors;
 const parkedCars=ParkVehicleBatches.create({upload,release:releaseMesh,appendPose:geo.appendPose,roadVehicle,colors:carColors});
 const titleDiorama=ParkTitleDiorama.create(geo,tree,flower,bench,lamp,kiosk,wheelRim);
 const {channel,waterFlow,trackGhost,coasterSection}=ParkCustomTrackModels.create(geo,ParkModel,ParkTrack);
 const visuals=ParkVisualRegistry.create(ParkModel.items,
  {
   queue:{build:({b,x,z})=>queueTile(b,x,z),preview:previewQueue},
   garden:{build:({b,x,z})=>pavingTile(b.id,x,z)},
   plaza:{build:({b,x,z})=>pavingTile(b.id,x,z)}
  },
  ParkCarouselModels.create(geo,ParkModel,ParkRides),
  ParkRoundaboutModels.create(geo,ParkModel,ParkRides),
  ParkKrakenModels.create(geo,ParkModel,ParkRides),
  ParkCycloneModels.create(geo,ParkModel,ParkRides),
  ParkDropTowerModels.create(geo,ParkModel,ParkRides),
  ParkStageModels.create(geo,ParkModel,ParkRides),
  ferrisModels.models,
  ParkCoasterModels.create(geo,ParkModel,ParkTrackPresets.get('skyloop'),ParkRides),
  ParkMiniatureRailwayModels.create(geo,ParkModel,ParkTrackPresets.get('miniature_railway'),ParkRides),
  {[ParkCustomCoasterStation.design.id]:ParkCustomCoasterStation.create(geo)},
  ParkSplashModels.create(geo,ParkRides),
  ParkCarnivalModels.create(geo,ParkCarnival),
  shopModels,facilityModels,treeModels.models,flowerModels.models,furnitureModels.models,
  Object.fromEntries(Object.entries(sceneryVariants).map(([id,build])=>[id,{build:({x,z})=>build(id,x,z)}]))
 );
 const object=ParkPlacedModels.create(geo,ParkModel,visuals,pavingTile,()=>verts,vertexStride);
 const upgradeVisuals=ParkUpgradeVisualRenderer.create(geo,ParkModel,{upload,release:releaseMesh});
 const {accessArrow,selectOutline,makeGhost}=ParkOverlays.create(geo,ParkModel,visuals,{object,trackGhost,plotOutline});
 function captureVertices(make){
  const saved=verts;
  try{verts=[];make();return verts}finally{verts=saved}
 }
 // Reused read-only activity bridge; no additional game scans.
 let immersiveShops=null,immersiveCarnivals=null;
 const immersiveServices={
  serviceAge:b=>immersiveShops?.serviceAge?.(b),
  carnivalFor:b=>{const game=immersiveCarnivals?.get(ParkModel.ownerKey(b));return game?.build===b?game:null}
 };
 const immersive=ParkImmersiveDetail.create({
  model:ParkModel,visuals,release:releaseMesh,
  buildMesh(build,maxVertices){
   const vertices=captureVertices(build);
   return vertices.length>0&&vertices.length<=maxVertices*vertexStride?buffers.upload(vertices):null;
  }
 });
 function upload(make,existing=null,usage=gl.STATIC_DRAW){
  verts=[];
  const auxiliary=make();
  const mesh=buffers.upload(verts,auxiliary,existing,usage);
  verts=[];
  return mesh;
 }

 function securitySignalFor(slot){
  let states=securitySignals.get(slot.id);if(states)return states;
  states={};for(const phase of ['idle','called','closed'])states[phase]=upload(()=>transportSiteModels.securitySignal(slot,phase));
  states.screening=Array.from({length:5},(_,i)=>upload(()=>transportSiteModels.securitySignal(slot,'screening',i/4)));
  states.exiting=Array.from({length:5},(_,i)=>upload(()=>transportSiteModels.securitySignal(slot,'idle',i/4)));
  securitySignals.set(slot.id,states);return states;
 }

 let program;
 try{
  try{program=makeProgram(true);lightingSupported=true}
  catch(error){console.warn('Park sunlight unavailable:',error);program=makeProgram(false)}
  graphicsSupport.sunlight=graphicsSupport.reflections=graphicsSupport.ground=lightingSupported;
  gl.useProgram(program);
  for(const key of ['aPos','aColor','aDelay','aNormalShade'])loc[key]=gl.getAttribLocation(program,key);
  const uniformNames=['uRight','uUp','uForward','uCenter','uScale','uOffset','uClip','uAngle','uBuildProgress','uBuildMotion','uWallClear','uRidePivot','uRideAngle','uSelected','uInteractionOutline','uTrain','uTrainPosition','uTrainSide','uTrainUp','uTrainForward','uAmbient','uFixtureGlow','uGroundLight','uSunEnabled','uSoftDiffuse','uSkyFill','uSunLight','uReflections','uGroundDetail','uGroundPixels','uGroundNoise','uContact','uShadow','uWaterFlow','uWaterTime','uSmokeOpacity'];
  for(const key of uniformNames)loc[key]=gl.getUniformLocation(program,key);
  ParkVisualRegistry.prepare(visuals,ParkModel.items,upload);
  carMeshes=carColors.map(color=>upload(()=>roadVehicle(false,color)));
  coachMesh=upload(()=>roadVehicle(true,'#4a88a7'));
  for(const plaza of ParkModel.MAP?.securityPlazas??[])for(const slot of plaza.slots)if(slot.installed)securitySignalFor(slot);
  titleMeshes=titleDiorama.prepare(upload,roadVehicle);
  landMesh=upload(land);
  gridMesh=upload(grid);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
 }catch(error){
  console.warn('Park renderer:',error);
  fallback.hidden=false;
  return unavailable();
 }

 function resize(quality){
  const phone=window.matchMedia?.('(max-width:760px) and (orientation:portrait)').matches;
  const ratio=Math.min(window.devicePixelRatio||1,phone?1.25:1.6)*quality;
  const w=Math.max(1,Math.round(canvas.clientWidth*ratio)),h=Math.max(1,Math.round(canvas.clientHeight*ratio));
  if(w!==size.w||h!==size.h){
   canvas.width=w;canvas.height=h;size={w,h};gl.viewport(0,0,w,h);
  }
 }
 const view=ParkCamera.create(canvas,ParkModel);
 const {fit,overview,entrance,pan,rotate,zoom,resetHeading,getCameraHeading,getZoomPercent,focusAt,stepFocus,focusing,cancelFocus,pick,hitStructure}=view;
 let perspective=null,hiddenPersonId=null,titleCamera=null,titleLook=null,titleSeconds=0,titleCoasterSeconds=0;
 let capturing=false,detailIntent=null,interactionHighlight=null;
 function setInteractionHighlight(target){interactionHighlight=target??null;}
 let feedTarget=null;
 function captureFeed(camera,target,width,height,args){
  if(capturing||gl.isContextLost())return false;
  const previous={size,perspective,hiddenPersonId,triangles,drawCalls};
  try{
   feedTarget??=ParkFeedTarget.create(gl);
   return feedTarget.capture(target,width,height,()=>{
    capturing=true;size={w:width,h:height};perspective=camera;hiddenPersonId=null;
    gl.useProgram(program);gl.viewport(0,0,width,height);draw(...args);
   });
  }finally{
   capturing=false;({size,perspective,hiddenPersonId,triangles,drawCalls}=previous);
   gl.viewport(0,0,size.w,size.h);buffers.setProfiler?.(null);
  }
 }
 function releaseFeedTarget(){feedTarget?.dispose();}
 function setTitleCamera(camera,look=null,seconds=0,coasterSeconds=seconds){titleCamera=camera;titleLook=camera?look:null;titleSeconds=seconds;titleCoasterSeconds=coasterSeconds}
 function setPerspective(camera,personId=null,intent=null){
  if(detailIntent!==null&&(!camera||intent!==detailIntent||camera!==perspective)){immersive.clear();immersiveShops=immersiveCarnivals=null;}
  perspective=camera;hiddenPersonId=personId;detailIntent=camera?intent:null;if(!camera||intent!=='free-walking')interactionHighlight=null;
 }
 function project(x,y,z){return (perspective||view).project(x,y,z)};
 function projector(rect){return perspective?(x,y,z)=>perspective.project(x,y,z):view.projector(rect)}
 // A perspective preview may move independently of the overhead camera.
 function bubbleCameraKey(){return perspective?null:view.projectionKey()+'|'+size.w+'|'+size.h}
 const crowd=ParkCrowdRenderer.create(buffers,gl.DYNAMIC_DRAW,ParkGeometry,ParkCharacterTemplates,ParkMeshBuffers);
 const gpuCrowd=typeof ParkGpuCrowd==='undefined'?null:ParkGpuCrowd.create(gl,buffers,{...ParkMeshBuffers,worldVertex,worldFragment});
 let gpuActive=false,overviewCrowd=false,automaticOverviewCrowd=false;
 const preview=ParkModelPreview.create(geo,ParkModelDetail,visuals,object,captureVertices,vertexStride);
 function replace(mesh,make){return buffers.replace(mesh,make,upload)}
 const construction=ParkConstructionRenderer.create(geo,ParkModel,{object,upload,replace,releaseMesh,progress:(finish,config)=>ParkTrackPresets.progress(config,finish)});
 const {hoardingPanels,hoardingAnimating}=construction;
 const shadowPass=ParkShadows.create(gl,loc,shadowSupported,{
  replace,upload,releaseBuffer,
  staticContact:(builds,parcels,high)=>shadowGeometry.staticContact(builds,parcels,high,perimeter),
  guestContact:(guests,high,pose)=>shadowGeometry.guestContact(guests,high,ParkCrowdRenderer.visibleGuest,pose),
  boundary:(parcels,completed)=>{gate(false,completed);perimeter(ParkModel.boundary({parcels}));transportSiteModels.drawCompletedShadows(completed)}
 });
 const staticChunks=ParkStaticChunks.create({upload,release:releaseMesh,vertexCount});
 const animationCandidates=ParkStaticChunks.createAnimationCandidates({
  constructing:ParkModel.constructing,hasMotion:b=>!!visuals[b.id]?.motion
 });
 const wasteRenderer=ParkGroundMessRenderer.create({upload,release:releaseMesh,models:ParkGroundMessModels.create(geo),model:ParkModel});
 const growthMeshes=ParkSceneryGrowth.meshes({upload,release:releaseMesh,footprint:ParkModel.footprint,build:b=>object(b)});
 function waterAnimating(){return !!waterMesh?.count}
 const mainGate=ParkModel.MAP.entrances[0];
 let doorLeaves=null;
 function drawLeaves(mesh,opening){
  doorLeaves??=[-1,1].map(side=>{
   const x=mainGate.x+side*4.05,z=mainGate.z+1.36;
   return {side,pivot:[x,z],mesh:upload(()=>gateLeaf(x,z,-side))};
  });
  for(const leaf of doorLeaves)mesh(leaf.mesh,0,-1,-leaf.side*(1-opening)*Math.PI,leaf.pivot);
 }
 let transportArtKey=null;
 function draw(menu,angle,quality,builds=[],ghost=null,showGrid=false,revision=0,fx=null,guests=[],animate=true,rides=new Map(),selection=null,minutes=720,vehicles=[],parcels=[],landTool=false,carnivals=null,placementMotion=animate,dynamicShadows=false,graphics=null,growth=null,hovered=null,prof=null,diag=null,selectedPeople=null,changes=null,waste=null,gateDoor=1,pose=null,transportPark=null,securityCameras=null,lightingMinutes=null,astraOptimization=diag?.astraOptimization!==false){
 triangles=0;drawCalls=0;if(!capturing)resize(quality);
 if(gl.isContextLost())return;
 const crowdProf=prof;
 if(prof?.fullScope===false)prof=null;
 buffers.setProfiler?.(prof);
 const {lighting,sun,directional,reflection,ground}=lightingPass.apply(menu,menu?minutes:(lightingMinutes??minutes),graphics,lightingSupported,size.h,view.span,menu&&titleCamera?titleLook?.lighting:null);
 const contact=shadowSupported&&!menu?(graphics?.contactOcclusion??0):0;
 if(capturing)gl.clearColor(.12+.30*(1-lighting.night),.18+.35*(1-lighting.night),.25+.40*(1-lighting.night),1);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 if(menu&&titleCamera)titleCamera.applyProjection(gl,loc,size.w,size.h);
 else if(perspective&&!menu)perspective.applyProjection(gl,loc,size.w,size.h);
 else view.applyProjection(gl,loc,menu,size.w,size.h,menu&&animate?angle:0);
 function mesh(m,angle=0,progress=-1,spin=0,pivot=[0,0],tint=0,pose=null,motion=1,wallClear=-1,first=0,count=m?.count){
  if(!m||!count)return;
  gl.uniform1f(loc.uWallClear,wallClear);
  gl.uniform1f(loc.uTrain,pose?1:0);
  if(pose){
   gl.uniform3f(loc.uTrainPosition,pose.x,pose.y,pose.z);
   gl.uniform3f(loc.uTrainSide,...pose.side);
   gl.uniform3f(loc.uTrainUp,...pose.up);
   gl.uniform3f(loc.uTrainForward,...pose.forward);
  }
  gl.uniform1f(loc.uSelected,tint);
  gl.uniform1f(loc.uRideAngle,spin);
  gl.uniform2f(loc.uRidePivot,pivot[0],pivot[1]);
  triangles+=count/3;
  gl.uniform1f(loc.uAngle,angle);
  gl.uniform1f(loc.uBuildProgress,progress);
  gl.uniform1f(loc.uBuildMotion,motion);
  buffers.bindAttributes(m,loc,lightingSupported);
  gl.drawArrays(gl.TRIANGLES,first,count);
  drawCalls++;
 }
 function overlay(m){
  if(directional)gl.uniform1f(loc.uSunEnabled,0);
  if(reflection)gl.uniform1f(loc.uReflections,0);
  if(ground)gl.uniform1f(loc.uGroundDetail,0);
  gl.uniform3f(loc.uAmbient,1,1,1);mesh(m);gl.uniform3f(loc.uAmbient,...lighting.ambient);
  if(directional)gl.uniform1f(loc.uSunEnabled,1);
  if(reflection)gl.uniform1f(loc.uReflections,reflection);
  if(ground)gl.uniform1f(loc.uGroundDetail,ground);
 }
 if(menu){animationCandidates.clear();transportConstruction.clear();parkedCars.clear();if(rideMeshes.size)clearRideMeshes();wasteRenderer.clear();clearCoasterAnimation();construction.clearCelebrations();construction.clearSmoke();groundLights.clear();growthMeshes.clear();upgradeVisuals.clear();crowd.clear();if(staticChunks.size)staticChunks.clear();if(detailsMesh){releaseMesh(detailsMesh);detailsMesh=null}if(fxMesh){releaseMesh(fxMesh);fxMesh=null}if(coasterDraftMesh){releaseMesh(coasterDraftMesh);coasterDraftMesh=null}coasterDraftRevision=null;buildKey=detailsKey=fxKey=null;detailsRevision=null;detailsPending=false;if(gpuActive){gpuCrowd.clear();gpuActive=false}titleMeshes.draw(mesh,animate?angle:0,!!window.matchMedia?.('(max-width:760px) and (orientation:portrait)').matches,!!titleCamera&&titleLook?.expanded===true,titleSeconds,titleCoasterSeconds);buffers.setProfiler?.(null);return triangles}
 if(!perspective)updateModelProfile(graphics,diag?.worldLOD===true);
 wasteRenderer.sync(waste?.groundMess,waste?.bins);
 const ownedKey=parcels.map(p=>p.x+':'+p.z).join(',');
 const completed=ParkModel.infrastructure.completedAssets(transportPark);
 if(landKey!==ownedKey||transportArtKey!==completed){
  landMesh=replace(landMesh,()=>land(parcels,undefined,completed));
  transportArtKey=completed;
 }
 if(landKey!==ownedKey){
  landKey=ownedKey;
  gridMesh=replace(gridMesh,()=>grid(parcels));
 }
 const availableKey=landTool?ownedKey+'+':'';
 if(plotKey!==availableKey){
  plotKey=availableKey;
  plotMesh=replace(plotMesh,()=>{if(landTool)for(const p of ParkModel.availableLand({parcels}))plotOutline(p,'#83cbb0')});
 }
 const layoutRevision=changes?.layout??0;
 const animationCapture=prof?.recording?prof:null;
 const animationBuilds=animationCandidates.select(builds,revision,layoutRevision,astraOptimization,animationCapture);
 const rideRevision=(changes?.rides??revision)+':'+layoutRevision,waterRevision=changes?.water??revision,queueRevision=changes?.queues??revision,accessRevision=changes?.access??revision;
 const rebuildEnd=(key,start)=>{if(prof){prof.count(key+'Rebuilds',1);prof.count(key+'RebuildMs',Math.max(0,prof.mark()-start))}};
 if(rideKey!==rideRevision){
  const mark=prof?.mark();
  const live=new Set();let changed=false;
  for(const b of builds){
   const build=visuals[b.id]?.motion?.build;
   if(!build||ParkModel.items[b.id].ride?.operational===false)continue;
   const key=ParkModel.ownerKey(b),signature=JSON.stringify(geometrySignature(b)),old=rideMeshes.get(key);live.add(key);
   if(old?.build===b&&old.signature===signature)continue;
   const mesh=upload(()=>build(b));
   if(old)releaseBuffer(old.mesh.buffer);
   rideMeshes.set(key,{build:b,signature,mesh});changed=true;
  }
  for(const [key,record] of rideMeshes)if(!live.has(key)){releaseBuffer(record.mesh.buffer);rideMeshes.delete(key);changed=true;}
  rideKey=rideRevision;if(changed)rebuildEnd('ride',mark);
 }
 construction.prune(builds);
 upgradeVisuals.sync(builds,revision);
 const park={builds};
 let growthOccupancy;
 growthMeshes.sync(growth,b=>object(b,null,ParkModel.sceneryPaving(park,b,growthOccupancy??=ParkModel.occupancy(park))));
 const growthKey=growth?growth.id:'static',growing=new Set(growth?.entries.map(e=>e.build)||[]);
 const selectedKey=selection?(selection.mapEntrance?selection.id:selection.id+':'+ParkModel.ownerKey(selection)):'';
 const keyBuild=revision+':'+(fx?fx.id:'static')+':'+growthKey+':'+(selection?.mapEntrance?'':selectedKey);
 if(queueKey!==queueRevision){
  const mark=prof?.mark();prepareQueues(builds,rides);queueKey=queueRevision;rebuildEnd('queue',mark);
 }
 if(accessKey!==accessRevision){
  const mark=prof?.mark();accessMesh=replace(accessMesh,()=>{
   // One shared tile marker even when neighboring buildings reuse public paving.
   const shared=new Map(),rideTiles=new Set();
   for(const b of builds)for(const p of ParkModel.placementAccess(b)){
    if(!ParkModel.inside(p.x,p.z))continue;
    const key=ParkModel.tileKey(p);
    if(p.role==='shared'){if(!shared.has(key))shared.set(key,p)}
    else {rideTiles.add(key);accessArrow(p)}
   }
   for(const [key,p] of shared)if(!rideTiles.has(key))accessArrow(p);
  });accessKey=accessRevision;rebuildEnd('access',mark);
 }
 // The global layout/FX key schedules lightweight dependency inspection only.
 // Real dependency changes are synchronous; only park replacement forces all chunks.
 // Camera profile-only changes retain the existing one-chunk budget.
 const profile=geo.getModelProfile().key;
 let layoutMap;
 const occupancy=()=>layoutMap??=ParkModel.occupancy(park);
 const buildEntry=entry=>object(entry.b,entry.paving,entry.sceneryBase);
 let chunkResult=null,chunkMark;
 if(buildKey!==keyBuild){
  chunkMark=prof?.mark();const pending=new Set(fx?.tiles??[]),map=occupancy(),entries=[];
  for(const b of builds){
   if(pending.has(b)||growing.has(b)||b===selection||ParkModel.constructing(b))continue;
   const paving=ParkModel.shopPaving(park,b,map),sceneryBase=ParkModel.sceneryPaving(park,b,map);
   // Geometry dependencies are snapshots, not mutable references to a prior build.
   const signature=JSON.stringify([...geometrySignature(b),paving,sceneryBase,b.id==='queue'?queueSignature(b):null]);
   entries.push({b,paving,sceneryBase,signature});
  }
  chunkResult=staticChunks.sync(entries,profile,buildEntry,{layout:layoutRevision,limit:ParkStaticChunks.PROFILE_LIMIT});
  buildKey=keyBuild;
 }else if(staticChunks.pending&&!capturing){
  chunkMark=prof?.mark();chunkResult=staticChunks.step(buildEntry);
 }
 if(chunkResult){
  prof?.count('staticChunksRebuilt',chunkResult.rebuilt);prof?.count('staticChunksRemoved',chunkResult.removed);
  prof?.count('staticProfileChunksRebuilt',chunkResult.profileRebuilt);
  if(chunkResult.rebuilt||chunkResult.removed)rebuildEnd('static',chunkMark);
 }
 prof?.count('staticProfileChunksPending',staticChunks.pending);
 // Track supports and access aprons have broader occupancy dependencies.
 // Keep them separate from animation completion; independent track caching is PERF-07A.4.
 const nextDetailsKey=revision+':'+profile;
 detailsPending=detailsKey!==nextDetailsKey;
 // A profile-only detail batch waits for its own frame; layout edits cannot wait.
 if(detailsPending&&(detailsRevision!==revision||(!capturing&&!staticChunks.pending&&!chunkResult?.rebuilt))){
  const mark=prof?.mark(),map=occupancy(),paths=new Set(builds.filter(b=>ParkModel.publicPath(b.id)).map(ParkModel.tileKey));
  detailsMesh=replace(detailsMesh,()=>{
   for(const b of builds){
    if(b.route)channel(rides.get(ParkModel.ownerKey(b))?.track||ParkModel.trackLine(b,paths),null,map);
    accessAprons(b,builds,map);
   }
  });
  detailsKey=nextDetailsKey;detailsRevision=revision;detailsPending=false;rebuildEnd('details',mark);
 }
 const nextFxKey=fx?fx.id+':'+queueRevision+':'+profile:null;
 if(fxKey!==nextFxKey){
  const mark=prof?.mark();
  if(fx){
   fxMesh=replace(fxMesh,()=>{
    const delays=[];
    for(let index=0;index<fx.tiles.length;index++){
     const before=vertexCount();
     object(fx.tiles[index]);
     for(let i=before;i<vertexCount();i++)delays.push(fx.delays[index]);
    }
    return delays;
   });
  }else if(fxMesh){releaseMesh(fxMesh);fxMesh=null}
  fxKey=nextFxKey;rebuildEnd('pathFx',mark);
 }
 prof?.count('staticChunks',staticChunks.size);
 if(waterKey!==waterRevision){
  const mark=prof?.mark();waterKey=waterRevision;
  const paths=new Set(builds.filter(b=>ParkModel.publicPath(b.id)).map(ParkModel.tileKey));
  waterMesh=replace(waterMesh,()=>{
   const distances=[];
   for(const b of builds)if(b.route){
    const line=rides.get(ParkModel.ownerKey(b))?.track||ParkModel.trackLine(b,paths);
    distances.push(...waterFlow(line));
   }
   return distances;
  });rebuildEnd('water',mark);
 }
 const hover=hovered!==selection?hovered:null;
 const selectedGroup=selection&&!selection.mapEntrance?ParkModel.linked.group(builds,selection):null;
 const hoverGroup=hover?ParkModel.linked.group(builds,hover):null;
 const selectedMembers=selectedGroup?.length?selectedGroup:null;
 const hoverMembers=hoverGroup?.length?hoverGroup:hover;
 if(selectedMembers!==priorSelectedGroup||hoverMembers!==priorHoverGroup){
  priorSelectedGroup=selectedMembers;priorHoverGroup=hoverMembers;
  linkedTint=selectedMembers&&hoverMembers&&selectedMembers!==hoverMembers?
   [...new Set([...selectedMembers,...(Array.isArray(hoverMembers)?hoverMembers:[hoverMembers])])]:
   selectedMembers??hoverMembers;
  linkedHighlight=Array.isArray(linkedTint)?new Set(linkedTint):null;
 }
 const highlighted=b=>!capturing&&(b===selection||b===hover||linkedHighlight?.has(b));
 const sk=revision+':'+growthKey+':'+selectedKey;
 if(selectionKey!==sk){
  selectedMesh=replace(selectedMesh,()=>{
   if(selection&&!selection.mapEntrance&&!growing.has(selection)&&!ParkModel.constructing(selection)){
    const map=ParkModel.occupancy(park);
    object(selection,ParkModel.shopPaving(park,selection,map),ParkModel.sceneryPaving(park,selection,map));
   }
  });
  selectionOutline=replace(selectionOutline,()=>{if(selectedMembers)for(const b of selectedMembers)selectOutline(b);else if(selection)selectOutline(selection)});
  selectionKey=sk;
 }
 construction.update(builds,rides,carnivals,revision,minutes,placementMotion);
 const animated=carnivals?[...carnivals.values()].filter(g=>(g.time>0&&g.players.length)||g.flash>0):[];
 const nextCarnivalKey=animated.length?revision+':'+animate+':'+animated.map(g=>
  g.id+'/'+g.sessions+'/'+Math.floor(g.time*12)+'/'+Math.ceil(g.flash*12)).join(','):'';
 if(carnivalKey!==nextCarnivalKey){
  carnivalKey=nextCarnivalKey;
  carnivalMesh=replace(carnivalMesh,()=>{for(const game of animated)visuals[game.build?.id]?.effect?.(game,animate)});
 }
 if(coasterAssembly.size&&!capturing)advanceCoasterAnimation(performance.now(),placementMotion);
 const draftRevision=changes?.coaster??revision;
 const detail=geo.getModelProfile();
 if(coasterDraftRevision!==draftRevision||coasterDetailKey!==detail.key){
  const mark=prof?.mark();
  coasterDraftRevision=draftRevision;coasterDetailKey=detail.key;
  // Transient meshes use the shared aDelay drop shader. Settled mesh
  // omits active sections; one rebuild on commit and one on settle.
  const settled=[],live=new Set();
  for(const b of builds)if(b.coasterRoute?.pillars.length){
   const profile=ParkModel.items[b.id].coasterTrackProfile;
   for(const record of ParkModel.coaster.geometry(b)){
    const section=record.section;live.add(section);
    let cached=coasterSectionArt.get(section);
    if(!cached||cached.key!==detail.key||cached.profile!==profile){
     let groups;
     const vertices=new Float32Array(captureVertices(()=>{groups=coasterSection(record,profile,detail.level)}));
     cached={key:detail.key,profile,vertices,groups};
     coasterSectionArt.set(section,cached);
    }
    const entry=coasterAssembly.get(section);
    if(!entry){settled.push(cached);continue}
    if(!entry.mesh||entry.key!==cached){
     const timeline=ParkTrackCore.meshPlacement(cached.vertices.length/vertexStride,cached.groups,section.samples[0]);
     releaseMesh(entry.mesh);
     entry.mesh=upload(()=>{for(const value of cached.vertices)verts.push(value);return timeline.delays});
     entry.key=cached;entry.duration=timeline.duration;
    }
   }
  }
  for(const [section,entry] of coasterAssembly)if(!live.has(section)){
   releaseMesh(entry.mesh);coasterAssembly.delete(section);
  }
  coasterDraftMesh=upload(()=>{for(const cached of settled)for(const value of cached.vertices)verts.push(value)},coasterDraftMesh);
  rebuildEnd('coasterArt',mark);
 }
 const key=ghost?.coaster?ghost:ghost?JSON.stringify(ghost):'';
 if(ghostKey!==key){
  if(ghostMesh?.delayBuffer){releaseMesh(ghostMesh);ghostMesh=null}
  ghostMesh=upload(()=>makeGhost(ghost),ghostMesh,gl.DYNAMIC_DRAW);ghostKey=key;
 }

 mesh(landMesh);
 drawLeaves(mesh,gateDoor);
 for(const lane of waste?.security?.lanes??[]){const states=securitySignalFor(lane.slot);const phase=!waste.security.available?'closed':lane.phase;if(phase==='screening')mesh(states.screening[Math.min(4,Math.floor(lane.seconds*8))]);else if(phase==='exiting')mesh(states.exiting[Math.max(0,4-Math.floor((lane.seconds-lane.slot.screenSeconds)*8))]);else mesh(states[phase])}
 if(landTool&&!capturing)mesh(plotMesh);
 const vehicleVisibility=diag?.offscreenCulling===false?null:(perspective||view).sphereVisibility(size.w,size.h);
 parkedCars.sync(vehicles);
 parkedCars.draw(mesh,vehicleVisibility);
 for(const v of vehicles){
  if(v.type==='car'&&v.state==='parked')continue;
  if(vehicleVisibility&&!vehicleVisibility(v.x,1.5,v.z,v.type==='coach'?5:3))continue;
  mesh(v.type==='coach'?coachMesh:carMeshes[v.color%carMeshes.length],0,-1,0,[0,0],0,ParkVehicleBatches.pose(v));
 }
 if(showGrid&&!capturing)overlay(gridMesh);
 const drawStatic=()=>{staticChunks.draw(mesh);mesh(detailsMesh)};
 if(linkedTint&&!capturing){staticChunks.draw(mesh,linkedTint,(m,first,count,tint)=>mesh(m,0,-1,0,[0,0],tint,null,1,-1,first,count));mesh(detailsMesh)}else drawStatic();
 mesh(selectedMesh,0,-1,0,[0,0],capturing?0:.20);
 if(perspective&&ParkImmersiveDetail.eligible(detailIntent,menu,capturing)){
  immersiveShops=waste?.shops;immersiveCarnivals=carnivals;
  immersive.draw({camera:perspective,buildings:builds,layout:layoutRevision,width:size.w,height:size.h,
   level:graphics?.immersiveDetail??0,motion:animate,now:performance.now(),minutes,park:transportPark??park,services:immersiveServices,mesh,prof});
 }
 growthMeshes.draw(growth,mesh,capturing?null:selection,capturing?null:hover);
 if(!capturing){
 const shadowMark=prof?.mark();
 const sunPass=shadowPass.drawSunShadows(ownedKey,dynamicShadows,sun,parcels,()=>{drawStatic();drawLeaves(mesh,gateDoor);mesh(coasterDraftMesh);drawCoasterAssembly(mesh)},selectedMesh,mesh,()=>growthMeshes.draw(growth,mesh),completed);
 shadowPass.drawContact(ownedKey,sunPass,graphics,contact,lighting,revision,builds,parcels,diag?.shadows===true?guests:[],mesh,pose);prof?.end('shadows',shadowMark);
 }
 if(wasteRenderer.size)wasteRenderer.draw(mesh,(perspective||view).sphereVisibility(size.w,size.h));
 if(waste?.medical?.hasTransport())for(const group of waste.medical.transportPoses()){
  if(!group.critical||vehicleVisibility&&!vehicleVisibility(group.x,group.y+.6,group.z,1.5))continue;
  stretcherMesh??=upload(medicalStretcher);
  const c=Math.cos(group.heading),s=Math.sin(group.heading),p=stretcherPose;
  p.x=group.x;p.y=group.y;p.z=group.z;
  p.side[0]=c;p.side[2]=-s;p.forward[0]=s;p.forward[2]=c;
  mesh(stretcherMesh,0,-1,0,undefined,0,p);
 }
 if(lighting.night>0)groundLights.draw(builds,revision,lighting.night,(perspective||view).sphereVisibility(size.w,size.h),mesh);
 if(animate&&waterMesh?.count){
  gl.uniform1f(loc.uWaterFlow,1);
  gl.uniform1f(loc.uWaterTime,(minutes*.8)%2.6);
  mesh(waterMesh);
  gl.uniform1f(loc.uWaterFlow,0);
 }
 transportConstruction.draw(transportPark,mesh,vehicleVisibility,placementMotion&&animate);
 construction.drawBarriers(mesh);
 mesh(carnivalMesh);
 if(selection&&!capturing)overlay(selectionOutline);
 let cosmeticVisibility;
 if(animationCapture){
  animationCapture.count('animationDispatchChecks',animationBuilds.length);
  animationCapture.count('animationDispatchSkipped',builds.length-animationBuilds.length);
 }
 for(const b of animationBuilds){
  if(ParkModel.constructing(b)){
   construction.drawBuilding(mesh,b,park,highlighted(b)?b:null,minutes,placementMotion);
   continue;
  }
  const motion=visuals[b.id]?.motion;
  if(motion&&(diag?.rides!==false||motion.source==='security-camera')&&ParkModel.items[b.id].ride?.operational!==false){
   const key=ParkModel.ownerKey(b);
   const visible=motion.cosmetic&&diag?.offscreenCulling!==false?(cosmeticVisibility??=(perspective||view).sphereVisibility(size.w,size.h)):null;
   const activity=motion.source==='service'?waste?.shops?.shops.get(key):motion.source==='security-camera'?securityCameras?.feedPose(b):motion.source==='carnival'?carnivals?.get(key):rides.get(key);
   // Only the one currently targeted prop gets four shifted silhouette draws.
    // Draw before its ordinary mesh, without writing outline depth.
    const outline=!capturing&&detailIntent==='free-walking'&&interactionHighlight?.build===b?
     (part,m,p)=>{
      if(part!==interactionHighlight.part||!m?.count)return;
      const rect=canvas.getBoundingClientRect(),x=4/Math.max(1,rect.width),y=4/Math.max(1,rect.height);
      gl.depthMask(false);
      try{for(const [dx,dy] of [[x,0],[-x,0],[0,y],[0,-y]]){
       gl.uniform2f(loc.uInteractionOutline,dx,dy);mesh(m,0,-1,0,undefined,-1,p);
      }}finally{gl.uniform2f(loc.uInteractionOutline,0,0);gl.depthMask(true);}
     }:undefined;
    motion.draw(mesh,b,activity,highlighted(b)?.20:0,motion.build?rideMeshes.get(key)?.mesh:null,animate,visible,outline);
  }
 }
 upgradeVisuals.draw(mesh,minutes,animate,capturing?null:selection,capturing?null:hover);
 if(showGrid&&!capturing)overlay(accessMesh);
 if(fx)mesh(fxMesh,0,fx.progress);
 mesh(coasterDraftMesh);drawCoasterAssembly(mesh);
 if(ghost&&!capturing)overlay(ghostMesh);
 gpuCrowd?.setBudget(ParkGpuCrowd.budgetFromMiB(graphics?.gpuAtlasBudgetMiB));
 const gpu=diag?.gpuCrowd!==false&&guests.length&&diag?.crowd!==false?gpuCrowd:null;
 const height=capturing?size.h:canvas.clientHeight,pixelsPerUnit=height/(2*view.span);
 // Keep the automatic zoom hysteresis independent of the diagnostic override.
 const autoUltra=!capturing&&!perspective&&diag?.characterLOD!==false&&ParkCrowdRenderer.overviewDetail(getZoomPercent(),automaticOverviewCrowd);
 const ultra=!capturing&&!perspective&&(diag?.force2DCrowd===true||autoUltra);
 if(!capturing){automaticOverviewCrowd=autoUltra;overviewCrowd=ultra;}
 if(!gpu&&gpuActive){gpuCrowd.clear();gpuActive=false}
 if(gpu&&!ultra){
  gpu.configure(directional||reflection>0);
  const optimized=diag?.optimizedGpuBatching!==false;
  gpu.setBatchOptions({singleUpload:optimized,pack:!!diag&&optimized,pageCapacity:diag?.gpuAtlasPageSize,retainMembership:astraOptimization&&!capturing});
 }
 if(guests.length&&diag?.crowd!==false){
  buffers.setProfiler?.(crowdProf);
  const hiddenId=perspective?hiddenPersonId:null;
  const frustum=ultra||diag?.offscreenCulling===false?null:(perspective||view).sphereVisibility(size.w,size.h),walking=animate&&diag?.walking!==false;
  const lod=diag?.characterLOD===false&&!ultra?null:{advance:!capturing,selected:capturing?null:selectedPeople,
   billboard:ultra?view.crowdBillboard(height):null,
   now:capturing?undefined:performance.now(),orthographicScale:perspective?undefined:height>0?1.8*pixelsPerUnit:Infinity,
   projectedHeight:perspective?g=>perspective.projectedHeight(g,height):g=>height>0&&g.scale>0?1.8*g.scale*pixelsPerUnit:Infinity};
  const crowdMesh=crowd.upload(guests,walking,directional||reflection>0,crowdProf,diag?.optimizedCrowd!==false,frustum,gpu,lod,hiddenId,pose,minutes,waste?.entertainment);
  const cpuDrawMark=crowdProf?.mark();mesh(crowdMesh);crowdProf?.end('crowdCpuDraw',cpuDrawMark);
  if(gpu&&!ultra){
   gpuActive=true;
   for(const key of ['aPos','aColor','aDelay','aNormalShade'])if(loc[key]>=0)gl.disableVertexAttribArray(loc[key]);
   const stats=gpu.draw(perspective||view,size.w,size.h,lighting.ambient,walking,crowdProf,program,{perspective:!!perspective,graphics,sun,directional,reflection},pose);triangles+=stats.triangles;drawCalls+=stats.drawCalls;
   if(stats.failed){crowdProf?.count('gpuUnavailable',1);if(crowdProf?.recording)crowdProf.count('gpuFallbackDraws',1);const fallbackMark=crowdProf?.mark();mesh(crowd.upload(guests,walking,directional||reflection>0,null,diag?.optimizedCrowd!==false,frustum,null,lod?{...lod,advance:false}:null,hiddenId,pose,minutes,waste?.entertainment));crowdProf?.end('crowdFallbackDraw',fallbackMark);}
  }
  if(!ultra&&diag?.gpuCrowd!==false&&!gpu)crowdProf?.count('gpuUnavailable',1);
  buffers.setProfiler?.(prof);
 }else crowd.clear();
 // Depth-tested transparent pass after opaque geometry, including the crowd.
 let smokePass=false;
 try{
  construction.drawSmoke((cloud,puff,opacity)=>{
   if(!smokePass){smokePass=true;gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
   gl.uniform1f(loc.uSmokeOpacity,opacity);mesh(cloud,0,-1,0,undefined,0,puff);
  },minutes,animate,vehicleVisibility,!capturing);
 }finally{if(smokePass){gl.uniform1f(loc.uSmokeOpacity,0);gl.depthMask(true);gl.disable(gl.BLEND);}}
 buffers.setProfiler?.(null);
 return Math.round(triangles);

 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();releaseMesh(stretcherMesh);stretcherMesh=null;immersive.clear();parkedCars.clear();wasteRenderer.clear();clearCoasterAnimation();construction.clearCelebrations();construction.clearSmoke();groundLights.clear();clearRideMeshes();animationCandidates.clear();staticChunks.clear();if(detailsMesh){releaseMesh(detailsMesh);detailsMesh=null}if(fxMesh){releaseMesh(fxMesh);fxMesh=null}buildKey=detailsKey=fxKey=null;detailsRevision=null;detailsPending=false;if(gpuActive){gpuCrowd.clear();gpuActive=false}fallback.hidden=false});canvas.addEventListener('webglcontextrestored',()=>{location.reload()});
 function resources(){
  return {buffers:buffers.resources(),lighting:lightingPass.resources(),atlas:gpuCrowd?.resources(),
   crowd:crowd.resources(),feed:feedTarget?.resources(),staticChunks:staticChunks.size,
   pendingChunks:staticChunks.pending,rideMeshes:rideMeshes.size,detailsMeshes:Number(!!detailsMesh),
   construction:construction.resources(),contextLost:gl.isContextLost?.()===true};
 }
 return {resources,draw,immersiveAudioCamera:()=>ParkImmersiveDetail.eligible(detailIntent,false,capturing)?perspective:null,immersiveDetailPending:()=>immersive.pending,immersiveDetailAnimating:()=>immersive.animating,captureFeed,releaseFeedTarget,resize,fit,overview,entrance,pan,rotate,zoom,resetHeading,getCameraHeading,getZoomPercent,isOverviewCrowd:()=>overviewCrowd,focusAt,stepFocus,focusing,cancelFocus,pick,project,projector,bubbleCameraKey,hitStructure,setPerspective,setInteractionHighlight,setTitleCamera,preview,daylight,sunShadow,sunlight,groundNoise,graphicsSupport,renderStats,createGpuCapture:()=>ParkGpuTimer.create(gl),hoardingPanels,hoardingAnimating,transportConstructionAnimating:transportConstruction.animating,celebrationAnimating:construction.celebrationAnimating,smokeAnimating:construction.smokeAnimating,waterAnimating,coasterAnimating,animateCoasterSections,clearCoasterAnimation,upgradeAnimating:upgradeVisuals.animating,lodAnimating:crowd.transitioning,worldLODAnimating:()=>staticChunks.pending>0||detailsPending,available:true};
})();

'use strict';
const ParkResourceMonitor=(()=>{
 const intervalMs=5000,historyMs=3600000,historyLimit=historyMs/intervalMs;

 function create({read,clock=()=>performance.now(),wall=Date.now,every=setInterval,cancel=clearInterval,onSample=()=>{}}){
  let timer=null,start=null,ended=null,first=null,last=null,peaks={},history=[],events=[];
  let priorSettings=null;
  let frames=0,cpu=0,cpuPeak=0,windowStart=0;
  function resetTiming(now){frames=cpu=cpuPeak=0;windowStart=now}
  function frame(ms){frames++;cpu+=ms;cpuPeak=Math.max(cpuPeak,ms)}
  function trim(now){
   while(history.length&&(history.length>historyLimit||history[0].now<=now-historyMs))history.shift();
   while(events.length&&(events.length>128||events[0].now<=now-historyMs))events.shift();
  }
  function sample(){
   const now=clock(),{metrics,counts,context,gpu}=read();
   const elapsed=now-windowStart;
   const timing=elapsed>0?{fps:Math.round(frames*100000/elapsed)/100,cpuMs:frames?Math.round(cpu*100/frames)/100:null,cpuPeakMs:frames?Math.round(cpuPeak*100)/100:null}:null;
   resetTiming(now);
   const settings={graphics:context.graphics,diagnostics:context.diagnostics,speed:context.speed};
   const settingsKey=JSON.stringify(settings);
   if(priorSettings!==null&&priorSettings!==settingsKey)events.push({now,type:'settings-change',settings});
   priorSettings=settingsKey;
   last={now,metrics,counts,context,timing,gpu};
   first??=last;
   for(const [key,value] of Object.entries(metrics))if(Number.isFinite(value))peaks[key]=Math.max(peaks[key]??value,value);
   history.push(last);trim(now);onSample();
  }
  function reset(){
   start=clock();ended=null;first=last=null;history=[];events=[];peaks={};priorSettings=null;resetTiming(start);sample();
   if(timer===null)ended=start;
  }
  function toggle(){
   if(timer!==null){cancel(timer);timer=null;ended=clock();sample();return}
   timer=every(sample,intervalMs);reset();
  }
  function event(type){
   if(timer===null)return;
   const now=clock();events.push({now,type});trim(now);
  }
  function report(){
   if(!last)return null;
   const keys=Object.keys(last.metrics),offset=now=>Math.round(now-start);
   return {
    schema:1,gameVersion:last.context.gameVersion,sessionDurationMs:Math.round(ended??clock()),
    monitoringDurationMs:offset(ended??clock()),exportedAt:new Date(wall()).toISOString(),sampleIntervalMs:intervalMs,
    coverage:{
     estimated:['webglBytes'],
     unsupported:['driver overhead and default framebuffer memory','unowned detached DOM and browser-retained audio nodes','WeakMap entries and heap retaining paths','SVG release totals'],
     notes:'Heap requires performance.memory. WebGL bytes cover known buffer and texture payloads and CCTV attachments. Allocations and releases count owner operations. Wander counters reset on topology changes. Staff route counters reset with the park. Building records include paths and scenery. Timing covers rendered park frames and their frame callback CPU. GPU timing comes from the existing asynchronous Record 10s capture.'
    },
    resources:Object.fromEntries(keys.map(key=>[key,{
     initial:first.metrics[key]??null,current:last.metrics[key]??null,peak:peaks[key]??null,
     change:Number.isFinite(first.metrics[key])&&Number.isFinite(last.metrics[key])?last.metrics[key]-first.metrics[key]:null
    }])),
    allocationsAndReleases:Object.fromEntries(Object.entries(last.counts).map(([owner,[allocations,releases]])=>[owner,{
     allocations:allocations-(first.counts[owner]?.[0]??0),releases:Number.isFinite(releases)?releases-(first.counts[owner]?.[1]??0):null
    }])),
    context:{initial:first.context,current:last.context},
    timing:{latest:last.timing,gpuCapture:last.gpu},
    history:{columns:['elapsedMs',...keys,'fps','cpuMs','cpuPeakMs','zoomPercent','placementRevision'],rows:history.map(s=>[
     offset(s.now),...keys.map(key=>s.metrics[key]??null),s.timing?.fps??null,s.timing?.cpuMs??null,s.timing?.cpuPeakMs??null,s.context.zoomPercent,s.context.placementRevision
    ])},
    events:events.map(e=>e.settings?[offset(e.now),e.type,e.settings]:[offset(e.now),e.type])
   };
  }
  return {toggle,reset,event,frame,report,get running(){return timer!==null},get latest(){return last},get samples(){return history.length}};
 }

 function mount({document,host,enabled,read}){
  const make=(tag,label)=>{const node=document.createElement(tag);node.textContent=label;return node};
  const details=make('details',''),title=make('summary','Resource Monitor'),actions=make('div','');
  actions.className='debug-actions';
  const start=make('button','Start Monitoring'),reset=make('button','Reset Baseline'),copy=make('button','Copy Results');
  const status=make('output','Samples every 5 seconds · keeps up to 60 minutes'),summary=make('div','');
  const area=make('textarea','');area.hidden=true;area.readOnly=true;area.setAttribute('aria-label','Resource Monitor JSON');
  for(const button of [start,reset,copy])button.type='button';
  reset.disabled=copy.disabled=true;
  actions.append(start,reset,copy);details.append(title,actions,status,summary,area);host.append(details);
  function paint(){
   if(!monitor.latest||!details.open||!enabled()||!details.getClientRects().length)return;
   const m=monitor.latest.metrics;
   const mib=value=>Number.isFinite(value)?(value/1048576).toFixed(1)+' MiB':'unavailable';
   summary.textContent=monitor.samples+' samples · JS heap '+mib(m.jsHeapBytes)+' · estimated WebGL '+mib(m.webglBytes)+' · '+(m.atlasPages??'—')+' atlas pages · '+(m.staticChunks??'—')+' static chunks';
  }
  const monitor=create({read,onSample:paint});
  details.addEventListener('toggle',paint);
  start.addEventListener('click',()=>{
   monitor.toggle();start.textContent=monitor.running?'Stop Monitoring':'Start Monitoring';copy.disabled=reset.disabled=false;
   status.textContent=monitor.running?'Monitoring · samples every 5 seconds':'Monitoring stopped';area.hidden=true;area.value='';
  });
  reset.addEventListener('click',()=>{monitor.reset();status.textContent='Baseline reset';area.hidden=true;area.value=''});
  copy.addEventListener('click',async()=>{
   const data=monitor.report();if(!data)return;
   const json=JSON.stringify(data);
   try{await navigator.clipboard.writeText(json);status.textContent='Results copied';area.hidden=true;area.value=''}
   catch{area.value=json;area.hidden=false;area.focus();area.select();status.textContent='Copy the selected JSON manually'}
  });
  return monitor;
 }
 function snapshot({scene,visitors,crew,audio,bubbleSurface,thoughtBubbles,staffBubbles,heap,context,config,capture}){
  const world=scene.resources?.(),buffers=world?.buffers,atlas=world?.atlas,feed=world?.feed;
  const people=world?.crowd,lighting=world?.lighting,validGpu=world&&!world.contextLost;
  const guest=visitors.resources(),staff=crew.resources(),routes=visitors.network.wanderResources();
  const sound=audio.resources(),pool=bubbleSurface.resources(),thoughts=thoughtBubbles.resources(),status=staffBubbles.resources();
  const [feedAlloc=[0,0,0],feedRelease=[0,0,0]]=feed?.counts??[];
  const metrics={
   jsHeapBytes:heap??null,
   webglBytes:validGpu?buffers.bytes+lighting.bytes+(atlas?.bytes??0)+(feed?.bytes??0):null,
   buffers:validGpu?buffers.live:null,bufferBytes:validGpu?buffers.bytes:null,
   textures:validGpu?lighting.textures+(atlas?.pages??0)+(feed?.textures??0):null,
   framebuffers:validGpu?(feed?.framebuffers??0):null,renderbuffers:validGpu?(feed?.renderbuffers??0):null,
   atlasPages:atlas?.pages??null,atlasBytes:atlas?.bytes??null,atlasSlots:atlas?.slots??null,atlasEntries:atlas?.entries??null,
   atlasBatches:atlas?.batches??null,atlasMembershipPeople:atlas?.retainedPeople??null,
   atlasInstanceCapacityBytes:atlas?.instanceBytes??null,atlasScratchBytes:atlas?.scratchBytes??null,
   characterTemplates:people?.templates??null,characterTemplateOwners:people?.templateOwners??null,crowdPeopleReferences:people?.people??null,
   crowdIndexEntries:people?.activeIndex??null,crowdCpuCapacityBytes:people?.cpuCapacityBytes??null,
   staticChunks:world?.staticChunks??null,staticChunksPending:world?.pendingChunks??null,
   rideMeshes:world?.rideMeshes??null,detailsMeshes:world?.detailsMeshes??null,
   constructionMeshes:world?.construction.stages??null,hoardingMeshes:world?.construction.hoarding??null,
   visitors:config.guests,staff:crew.workers.length,buildingRecords:config.buildings,
   visitorFamilies:guest.families,visitorCarGroups:guest.carGroups,blockedDepartures:guest.blockedDepartures,staffPatrolPlans:staff.patrolPlans,
   wanderCacheEntries:routes.entries,wanderCacheKeySpace:routes.keySpace,wanderGraphHits:routes.hits,wanderGraphMisses:routes.misses,
   staffRouteFields:staff.routes.entries,staffRouteCapacity:staff.routes.capacity,staffRouteHits:staff.routes.hits,
   staffRouteMisses:staff.routes.misses,staffRouteEvictions:staff.routes.evictions,staffRouteInvalidations:staff.routes.invalidated,
   staffRouteComponentEntries:staff.routes.components,
   overheadActive:thoughts.active+status.active,overheadPoolCapacity:pool.capacity,overheadPooled:pool.pooled,
   overheadDetachedOwned:pool.pooled,overheadTrackedPeople:thoughts.tracked+status.tracked,overheadPending:thoughts.pending+status.pending,
   audioActiveVoices:sound.activeVoices,audioRetiringVoices:sound.retiringVoices,audioMusicSources:sound.musicSources,
   audioNodes:sound.nodes,audioBuffers:sound.buffers,audioPending:sound.pending,
   cctvAttachmentBytes:validGpu?(feed?.bytes??0):null,cctvPixelBytes:world?(feed?.pixelBytes??0):null
  };
  const counts={
   ...(buffers?{meshBuffers:[buffers.allocations,buffers.releases],groundTextures:[lighting.allocations,lighting.releases],
    cctvFramebuffers:[feedAlloc[0],feedRelease[0]],cctvTextures:[feedAlloc[1],feedRelease[1]],cctvRenderbuffers:[feedAlloc[2],feedRelease[2]]}:{}),
   ...(atlas?{crowdTextures:[atlas.textureAllocations,atlas.textureReleases]}:{}),
   overheadDom:[pool.nodes,pool.discarded],overheadSvg:[pool.svg,null],audioNodes:[sound.allocations,sound.releases]
  };
  return {metrics,counts,context:{...context,graphics:config.settings,diagnostics:config.diagnostics,viewport:config.viewport,speed:config.speed},
   gpu:capture?{...capture.gpuTiming,capturedAtSessionMs:Math.round(capture.capturedAtMs),scope:capture.recordingScope}:null};
 }
 return {create,mount,snapshot};
})();
if(typeof module!=='undefined')module.exports=ParkResourceMonitor;

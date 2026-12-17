'use strict';
// Optional CPU and capture-only asynchronous GPU instrumentation. No forced GPU synchronization or saved settings.
const ParkPerformance=(()=>{
 const Mechanics=typeof module!=='undefined'?require('./simulation-profile.js'):typeof ParkSimulationProfile!=='undefined'?ParkSimulationProfile:null;
 const frameLabels={frameSetup:'Frame setup / presentation',debugTick:'Debug tick',construction:'Construction / rebuild',utilities:'Utilities',wear:'Building wear',operatingStats:'Operating statistics',audio:'Park audio / cues',clockUI:'Clock UI',environmentFX:'Environment / animation',cameraInteraction:'Camera / interaction',linkOverlay:'Assignment link overlay',staffWorldMarkers:'Staff world markers',cctv:'CCTV panel',metricsCollection:'Performance statistics',profileBookkeeping:'Profiler bookkeeping'};
 const keys=['visitors','activities','staff','research','hud','scene','crowd','crowdUpload','gpuPrepare','gpuDraw','gpuInstanceUpload','shadows','immersiveDetail','thoughts','overlays',...Object.keys(frameLabels)];
 const keySet=new Set(keys);
 const scopeLabels=Object.freeze({full:'Full performance overview',visitor:'Visitor logic',crowd:'Crowd rendering',combined:'Visitor logic + crowd rendering'});
 const normalizeScope=value=>Object.hasOwn(scopeLabels,value)?value:'full';
 const visitorScopeKeys=['visitors','activities'],crowdScopeKeys=['crowd','crowdUpload','gpuPrepare','gpuDraw','gpuInstanceUpload','thoughts','crowdCpuDraw','crowdFallbackDraw'];
 const scopeKeys={full:keys,visitor:[...visitorScopeKeys,'profileBookkeeping'],crowd:[...crowdScopeKeys,'profileBookkeeping'],combined:[...visitorScopeKeys,...crowdScopeKeys,'profileBookkeeping']};
 const hasVisitors=scope=>scope!=='crowd',hasCrowd=scope=>scope!=='visitor';
 const breakdownKeys=['crowdVisibility','crowdTemplates','crowdFallback','crowdPack','gpuPrune','gpuGroup','gpuAssign','crowdReconcile','gpuInstancePack','crowdCpuDraw','crowdFallbackDraw'];
 const visitorBreakdownKeys=['visitorArrivals','visitorLoop','visitorCleanup','walkingSample','interpolationSample','simplifiedBrain'];
 const visitorSampleKeys=['visitorTimers','visitorNeeds','visitorDeparture','visitorMove','visitorThought'];
 const labels={visitors:'Visitor logic',activities:'Activity / ride sim',staff:'Staff sim',research:'Research',hud:'HUD / inspectors',scene:'World rendering (CPU)',crowd:'Crowd shared prep / CPU geometry',crowdUpload:'Crowd upload (CPU)',gpuPrepare:'GPU template/instance prep',gpuDraw:'GPU draw submission (CPU)',gpuInstanceUpload:'Instance upload (CPU)',shadows:'Shadows (CPU)',immersiveDetail:'Immersive POV detail (CPU)',thoughts:'Thought bubbles',crowdCpuDraw:'CPU crowd mesh submission',crowdFallbackDraw:'GPU failure: CPU recovery pass',overlays:'Other overlays',...frameLabels,other:'Unattributed frame work'};
 const flagLabels={astraOptimization:'Astra Optimization',simplifiedVisitorBrain:'Simplified Visitor Brain (Experimental)',simulation:'Visitor + ride simulation',detailedVisitorProfiling:'Detailed visitor profiling (adds timing overhead)',simulationMechanicsProfiling:'Detailed simulation mechanics (10s capture only)',crowd:'People rendering',walking:'Walking animation',shadows:'People contact shadows (optional test)',thoughts:'Thought bubbles',rides:'Moving ride meshes',optimizedCrowd:'Optimized CPU crowd (uncheck = original)',offscreenCulling:'Off-screen culling',gpuCrowd:'GPU crowd rendering',optimizedGpuBatching:'Optimized GPU batching (uncheck = original)',characterLOD:'Character LOD (uncheck = full detail)',force2DCrowd:'Force 2D visitor LOD',worldLOD:'Automatic world LOD (buildings & scenery)',randomRoutes:'Randomized shortest routes',straightRideWaypoints:'Extended ride decision waypoints (experimental)'};
 const gpuBudget=typeof module!=='undefined'?require('../rendering/gpu-crowd.js'):ParkGpuCrowd;
 const Brain=typeof ParkVisitorBrain!=='undefined'?ParkVisitorBrain:require('../simulation/visitors/brain.js');
 const needsCauses=Brain.flushCauses;
 const MovementFrequency=typeof ParkWalkingFrequency!=='undefined'?ParkWalkingFrequency:require('../simulation/visitors/walking-frequency.js');
 const freshFlags=()=>({...Object.fromEntries(Object.keys(flagLabels).map(k=>[k,k!=='worldLOD'&&k!=='shadows'&&k!=='detailedVisitorProfiling'&&k!=='simulationMechanicsProfiling'&&k!=='straightRideWaypoints'&&k!=='force2DCrowd'&&k!=='simplifiedVisitorBrain'])),gpuAtlasPageSize:gpuBudget.DESKTOP_PAGE_SIZE,visitorBrainMode:'original',visitorMovementHz:0,movementInterpolation:true});
 const empty=()=>Object.fromEntries([...keys,...breakdownKeys,...visitorBreakdownKeys,...visitorSampleKeys].map(k=>[k,0]));
 // Nested timings are made exclusive per callback, not by subtracting rounded report averages.
 function exclusive(times,scope='full'){
  const v=Object.fromEntries(scopeKeys[scope].map(k=>[k,times[k]??0]));
  const subtract=(parent,children)=>{if(Object.hasOwn(v,parent))v[parent]-=children.reduce((total,k)=>total+(times[k]??0),0)};
  subtract('visitors',['activities']);subtract('scene',['crowd','crowdUpload','gpuDraw','shadows','immersiveDetail']);
  subtract('crowd',['gpuPrepare']);subtract('gpuDraw',['gpuInstanceUpload']);return v;
 }
 const rebuildKeys=['ride','queue','access','static','water','details','pathFx','coasterArt'];
 const simplifiedCounters=['simplifiedIntelligenceUpdates','simplifiedDestinationChecks','simplifiedImmediateUpdates','simplifiedWaypointsAvoided'];
 const slowCounters=['visitorSteps','visitorUpdates','visitorArrivals','visitorDepartures','visitorsAdded','visitorsRemoved',
  ...simplifiedCounters,'simplifiedPending','simplifiedMaxDelay',...needsCauses.map(cause=>'visitorNeeds_'+cause),'crowdPopulationChanges','gpuPrunePasses','gpuAtlasCompactionMoves','gpuBatchReuseFrames','gpuBatchRebuildFrames','gpuBatchReusedInstances','uploadBytes','gpuTemplateUploadBytes',
  'gpuInstanceUploadBytes','gpuInstanceUploadCalls','cpuInstances','cpuFallbackInstances','gpuFallbackDraws','gpuUnavailable',
  'hudRefreshes','staticChunksRebuilt','staticChunksRemoved','staticProfileChunksRebuilt','animationDispatchChecks','animationDispatchSkipped','animationCandidateSyncChecks'];
 const frameCounters=[...slowCounters,...rebuildKeys.map(key=>key+'Rebuilds')];
 function attribution(samples,exclusiveRows,drawn,scope='full'){
  const round=v=>+v.toFixed(4),total=a=>a.reduce((s,v)=>s+v,0);
  const rows=samples.map((s,i)=>{const raw=exclusiveRows[i],negative=total(Object.values(raw).filter(v=>v<0).map(v=>-v)),times=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,Math.max(0,v)])),residual=s.cpu-total(Object.values(times));return {s,times,residual,negative}});
  const metrics=Object.fromEntries([...scopeKeys[scope],'other'].map(k=>{
   const values=rows.map(r=>k==='other'?Math.max(0,r.residual):r.times[k]),sorted=values.slice().sort((a,b)=>a-b);
   return [k,{averageMs:round(total(values)/Math.max(1,values.length)),totalMs:round(total(values)),peakMs:round(sorted.at(-1)??0),p95Ms:round(sorted[Math.max(0,Math.ceil(sorted.length*.95)-1)]??0),calls:k==='other'?null:total(rows.map(r=>r.s.timingCalls?.[k]??0))}];
  }));
  const unknown=Object.create(null);for(const {s} of rows)for(const [k,n] of Object.entries(s.unknownTimings??{}))unknown[k]=(unknown[k]??0)+n;
  function detail({s,times,residual}){
   const metrics=s.simulationMechanics?.metrics;
   const counters=Object.fromEntries(frameCounters.map(key=>[key,Number.isFinite(s[key])?s[key]:null]));
   return {callbackOffsetMs:round(s.now-(samples[0]?.now??0)),cpuMs:round(s.cpu),drawn:!!s.drawn,
    astraOptimization:s.astraOptimization??null,simplifiedVisitorBrain:s.simplifiedVisitorBrain??null,simulationRunning:s.simulationRunning??null,unattributedMs:round(Math.max(0,residual)),overAttributedMs:round(Math.max(0,-residual)),
    postBoundaryMs:Number.isFinite(s.postBoundaryMs)?round(s.postBoundaryMs):null,counters,
    diagnostics:metrics?Object.fromEntries(s.simulationMechanics.definitions.filter(d=>d.kind==='counter'&&d.mode==='exact')
     .map(d=>[d.id,round(metrics[d.id]?.total??0)])):null,
    timingsMs:Object.fromEntries(Object.entries(times).map(([k,v])=>[k,round(v)]))};
  }
  const bySample=new Map(rows.map(row=>[row.s,row])),gaps=[];
  for(let i=1;i<drawn.length;i++)gaps.push({r:bySample.get(drawn[i-1]),interval:drawn[i].now-drawn[i-1].now});
  const tail=samples.filter(s=>Number.isFinite(s.postBoundaryMs)).map(s=>s.postBoundaryMs);
  return {version:2,scope:scope==='full'?'Measured callback CPU; exclusive child subtraction; post-boundary work is separate; rendered intervals are not CPU measurements.':'Focused callback CPU; other includes unmeasured systems and unattributed work; nested breakdowns are not additive; GPU timing is whole-scene, not crowd-only.',...(scope==='full'?{}:{unmeasuredTimingKeys:keys.filter(k=>!scopeKeys[scope].includes(k))}),metrics,unknownTimingCalls:unknown,negativeParentFrames:rows.filter(r=>r.negative>0.00001).length,negativeParentTotalMs:round(total(rows.map(r=>r.negative))),overAttributedFrames:rows.filter(r=>r.residual<-.00001).length,overAttributedTotalMs:round(total(rows.map(r=>Math.max(0,-r.residual)))),postBoundary:{measuredFrames:tail.length,averageMs:tail.length?round(total(tail)/tail.length):null,peakMs:tail.length?round(Math.max(...tail)):null},slowestCpuFrames:rows.slice().sort((a,b)=>b.s.cpu-a.s.cpu).slice(0,5).map(detail),longestRenderedIntervals:gaps.sort((a,b)=>b.interval-a.interval).slice(0,5).map(g=>({intervalMs:round(g.interval),precedingCallback:detail(g.r)}))};
 }
 function summarize(samples,elapsed,includeAttribution=false,includeMechanics=true){
  const n=samples.length,submissions=samples.filter(s=>s.drawn),drawn=[];
  const callbackTimes=new Set(),renderTimes=new Set();
  for(const s of samples)if(Number.isFinite(s.now))callbackTimes.add(s.now);
  for(const s of submissions)if(Number.isFinite(s.now)&&!renderTimes.has(s.now)){renderTimes.add(s.now);drawn.push(s)}
  drawn.sort((a,b)=>a.now-b.now);
  const intervals=drawn.slice(1).map((s,i)=>s.now-drawn[i].now).sort((a,b)=>a-b);
  const sum=(list,fn)=>list.reduce((v,s)=>v+fn(s),0),avg=(list,fn)=>list.length?sum(list,fn)/list.length:0;
  const scope=normalizeScope(samples[0]?.recordingScope);
  const exclusiveRows=samples.map(s=>exclusive(s.times??{},scope));
  const values=Object.fromEntries(scopeKeys[scope].map(k=>[k,avg(exclusiveRows,v=>Math.max(0,v[k]))]));
  const cpu=avg(samples,s=>s.cpu),other=n?exclusiveRows.reduce((total,v,i)=>total+Math.max(0,samples[i].cpu-Object.values(v).reduce((a,b)=>a+Math.max(0,b),0)),0)/n:0;
  const placementEvents=samples.flatMap(s=>s.placementEvents??[]);
  const rebuilds=Object.fromEntries(rebuildKeys.map(key=>[key,{count:sum(samples,s=>s[key+'Rebuilds']??0),totalMs:+sum(samples,s=>s[key+'RebuildMs']??0).toFixed(2),peakMs:+samples.reduce((max,s)=>Math.max(max,s[key+'RebuildMs']??0),0).toFixed(2)}]));
  const round=v=>+v.toFixed(2),latest=submissions.at(-1)??samples.at(-1),sec=Math.max(.001,elapsed/1000);
  const mechanics=includeMechanics?Mechanics?.summarize(samples):null;
  const result={...(mechanics?{simulationMechanics:mechanics}:{}),...(includeAttribution?{frameAttribution:attribution(samples,exclusiveRows,drawn,scope)}:{}),reportVersion:3,recordingScope:scope,seconds:round(elapsed/1000),callbacks:n,uniqueCallbackTimes:callbackTimes.size,duplicateCallbacks:n-callbackTimes.size,renderSubmissions:submissions.length,rendered:drawn.length,duplicateRenderSubmissions:submissions.length-drawn.length,fps:intervals.length?round(1000/avg(intervals,v=>v)):0,averageFrameMs:intervals.length?round(avg(intervals,v=>v)):null,
   minFps:intervals.length?round(1000/intervals.at(-1)):null,peakFps:intervals.length?round(1000/intervals[0]):null,
   p95FrameMs:intervals.length?round(intervals[Math.ceil(intervals.length*.95)-1]):null,
   p99FrameMs:intervals.length?round(intervals[Math.ceil(intervals.length*.99)-1]):null,cpuMs:round(cpu),
   maxFrameMs:intervals.length?round(intervals.at(-1)):null,peakUploadMiB:round(samples.reduce((max,s)=>Math.max(max,s.uploadBytes??0),0)/1048576),
   placementEvents:placementEvents.map(e=>({kind:e.kind,ms:round(e.ms),stages:Object.fromEntries(Object.entries(e.stages).map(([k,v])=>[k,round(v)]))})),placementRebuilds:rebuilds,thoughtCandidatesPerFrame:round(avg(samples,s=>s.thoughtCandidates??0)),thoughtProjectionsPerFrame:round(avg(samples,s=>s.thoughtProjections??0)),thoughtVisible:latest?.thoughtVisible??0,thoughtActive:latest?.thoughtActive??0,staffStatusCandidatesPerFrame:round(avg(samples,s=>s.staffStatusCandidates??0)),staffStatusProjectionsPerFrame:round(avg(samples,s=>s.staffStatusProjections??0)),staffStatusVisible:latest?.staffStatusVisible??0,staticChunks:latest?.staticChunks??0,staticChunksRebuilt:sum(samples,s=>s.staticChunksRebuilt??0),staticChunksRemoved:sum(samples,s=>s.staticChunksRemoved??0),staticChunksPeakRebuilt:samples.reduce((max,s)=>Math.max(max,s.staticChunksRebuilt??0),0),staticProfileChunksRebuilt:sum(samples,s=>s.staticProfileChunksRebuilt??0),staticProfileChunksPeakRebuilt:samples.reduce((max,s)=>Math.max(max,s.staticProfileChunksRebuilt??0),0),staticProfileChunksPending:latest?.staticProfileChunksPending??0,
   animationDispatch:{checks:sum(samples,s=>s.animationDispatchChecks??0),skipped:sum(samples,s=>s.animationDispatchSkipped??0),syncChecks:sum(samples,s=>s.animationCandidateSyncChecks??0)},
   timingsMs:Object.fromEntries(Object.entries({...values,other}).map(([k,v])=>[k,round(v)])),
   visitorBreakdownMs:Object.fromEntries(visitorBreakdownKeys.map(k=>[k,round(avg(samples,s=>s.times?.[k]??0))])),visitorSampledMs:sum(samples,s=>s.visitorSampledPeople??0)>0?Object.fromEntries(visitorSampleKeys.map(k=>[k,round(avg(samples,s=>s.times?.[k]??0))])):null,entertainmentQueries:sum(samples,s=>s.entertainmentQueries??0),entertainmentEncounters:sum(samples,s=>s.entertainmentEncounters??0),entertainmentCandidates:sum(samples,s=>s.entertainmentCandidates??0),entertainmentPeakQueriesPerFrame:samples.reduce((m,s)=>Math.max(m,s.entertainmentQueries??0),0),entertainmentPeakEncountersPerFrame:samples.reduce((m,s)=>Math.max(m,s.entertainmentEncounters??0),0),visitorSteps:sum(samples,s=>s.visitorSteps??0),visitorUpdates:sum(samples,s=>s.visitorUpdates??0),visitorSampledPeople:sum(samples,s=>s.visitorSampledPeople??0),visitorNeedsCalls:sum(samples,s=>s.visitorNeedsCalls??0),visitorNeedsFlushes:sum(samples,s=>s.visitorNeedsFlushes??0),visitorNeedsDeferred:sum(samples,s=>s.visitorNeedsDeferred??0),visitorCpuMsPerStep:round(sum(samples,s=>Math.max(0,(s.times?.visitors??0)-(s.times?.activities??0)))/Math.max(1,sum(samples,s=>s.visitorSteps??0))),
   simplifiedVisitorBrain:{
    enabled:latest?.simplifiedVisitorBrain===true,
    ...Object.fromEntries(simplifiedCounters.map(key=>[key,sum(samples,s=>s[key]??0)])),
    peakPending:samples.reduce((max,s)=>Math.max(max,s.simplifiedPending??0),0),
    maxSchedulingDelaySeconds:samples.reduce((max,s)=>Math.max(max,s.simplifiedMaxDelay??0),0),
    measuredCpuMsPerFrame:round(avg(samples,s=>s.times?.simplifiedBrain??0)),
   },
   visitorNeedsForced:Object.fromEntries(needsCauses.map(cause=>[cause,sum(samples,s=>s['visitorNeeds_'+cause]??0)])),
   visitorMovement:{
    selectedHz:latest?.movementSelectedHz??0,interpolation:!!latest?.movementInterpolation,
    effectiveHz:round(sum(samples,s=>s.movementEffectiveUpdates??0)/Math.max(.001,sum(samples,s=>s.movementEligibleTime??0))),
    updates:sum(samples,s=>s.movementUpdates??0),deferred:sum(samples,s=>s.movementDeferred??0),
    transitionFlushes:sum(samples,s=>s.movementFlushes??0),
    estimatedCpuMsPerFrame:round(sum(samples,s=>s.times?.walkingSample??0)/Math.max(1,sum(samples,s=>s.walkingTimingSamples??0))*avg(samples,s=>s.movementAttempts??0)),
    estimatedInterpolationMsPerFrame:round(sum(samples,s=>s.times?.interpolationSample??0)/Math.max(1,sum(samples,s=>s.interpolationTimingSamples??0))*avg(samples,s=>s.interpolationAttempts??0)),
    cpuSampleMs:round(sum(samples,s=>s.times?.walkingSample??0)),
    cpuSamples:sum(samples,s=>s.walkingTimingSamples??0),
    interpolationCpuSampleMs:round(sum(samples,s=>s.times?.interpolationSample??0)),
    interpolationCpuSamples:sum(samples,s=>s.interpolationTimingSamples??0)
   },
   crowdBreakdownMs:Object.fromEntries(breakdownKeys.map(k=>[k,round(avg(samples,s=>s.times?.[k]??0))])),crowdPopulationChanges:sum(samples,s=>s.crowdPopulationChanges??0),gpuPrunePasses:sum(samples,s=>s.gpuPrunePasses??0),gpuBatchReuseFrames:sum(samples,s=>s.gpuBatchReuseFrames??0),gpuBatchRebuildFrames:sum(samples,s=>s.gpuBatchRebuildFrames??0),gpuBatchReusedInstances:sum(samples,s=>s.gpuBatchReusedInstances??0),
   people:latest?.people??0,eligiblePeople:latest?.eligiblePeople??0,culledPeople:latest?.culledPeople??0,visiblePeople:latest?.visiblePeople??0,characterTriangles:latest?.characterTriangles??0,
   lodHighPeople:latest?.lodHighPeople??0,lodMediumPeople:latest?.lodMediumPeople??0,lodLowPeople:latest?.lodLowPeople??0,lodUltraPeople:latest?.lodUltraPeople??0,
   lodTransitions:sum(samples,s=>s.lodTransitions??0),lodMaxTransitionsPerFrame:samples.reduce((max,s)=>Math.max(max,s.lodTransitions??0),0),lodPending:latest?.lodPending??0,
   lodHighTriangles:latest?.lodHighTriangles??0,lodMediumTriangles:latest?.lodMediumTriangles??0,lodLowTriangles:latest?.lodLowTriangles??0,lodUltraTriangles:latest?.lodUltraTriangles??0,
   gpuInstances:latest?.gpuInstances??0,cpuInstances:latest?.cpuInstances??0,gpuBatches:latest?.gpuBatches??0,gpuAtlasMiB:round((latest?.gpuAtlasBytes??0)/1048576),gpuAtlasBudgetMiB:round((latest?.gpuAtlasBudgetBytes??0)/1048576),gpuEnhanced:!!latest?.gpuEnhanced,gpuUnavailable:!!latest?.gpuUnavailable,
   gpuGeometryGroups:latest?.gpuGeometryGroups??0,gpuAtlasPages:latest?.gpuAtlasPages??0,gpuAtlasSlots:latest?.gpuAtlasSlots??0,gpuAtlasUsedSlots:latest?.gpuAtlasUsedSlots??0,
   gpuAtlasOccupancyPercent:round(latest?.gpuAtlasSlots?100*(latest.gpuAtlasUsedSlots??0)/latest.gpuAtlasSlots:0),gpuAtlasPartialPages:latest?.gpuAtlasPartialPages??0,gpuAtlasVisiblePages:latest?.gpuAtlasVisiblePages??0,gpuSingletonPages:latest?.gpuSingletonPages??0,
   gpuAtlasPageCapacity:latest?.gpuAtlasPageCapacity??0,gpuAtlasPageDistribution:Object.fromEntries(gpuBudget.PAGE_CAPACITIES.map(size=>[size,latest?.['gpuAtlasPages'+size]??0])),gpuAtlasCompactionMoves:sum(samples,s=>s.gpuAtlasCompactionMoves??0),gpuInstanceUploadsPerFrame:round(avg(drawn,s=>s.gpuInstanceUploadCalls??0)),
   gpuVisitorsPerBatch:round(latest?.gpuBatches?(latest.gpuInstances??0)/latest.gpuBatches:0),
   gpuInstanceUploadMiBPerSecond:round(sum(samples,s=>s.gpuInstanceUploadBytes??0)/1048576/sec),gpuTemplateUploadMiBPerSecond:round(sum(samples,s=>s.gpuTemplateUploadBytes??0)/1048576/sec),
   immersiveDetail:{objects:latest?.immersiveObjects??0,layers:latest?.immersiveLayers??0,cachedMeshes:latest?.immersiveCached??0,builds:sum(samples,s=>s.immersiveBuilds??0)},
   triangles:latest?.triangles??0,drawCalls:latest?.drawCalls??0,bufferMiB:round((latest?.bufferBytes??0)/1048576),
   uploadMiBPerSecond:round(sum(samples,s=>s.uploadBytes??0)/1048576/sec),gpuMs:null};
  if(scope!=='full'){
   // Leave absent timing categories absent, not misleading zero-valued measurements.
   const common=new Set(['simulationMechanics','frameAttribution','reportVersion','recordingScope','seconds','callbacks','uniqueCallbackTimes','duplicateCallbacks','renderSubmissions','rendered','duplicateRenderSubmissions','fps','averageFrameMs','minFps','peakFps','p95FrameMs','p99FrameMs','cpuMs','maxFrameMs','timingsMs','people','gpuMs']);
   for(const key of Object.keys(result)){
    if(common.has(key))continue;
    const visitor=key==='simplifiedVisitorBrain'||/^(visitor|entertainment)/.test(key),crowd=/^(crowd|gpu|lod|eligiblePeople|culledPeople|visiblePeople|characterTriangles|cpuInstances|thought|uploadMiBPerSecond|peakUploadMiB)/.test(key);
    if(!(visitor&&hasVisitors(scope)||crowd&&hasCrowd(scope)))delete result[key];
   }
   result.unmeasuredTimingKeys=keys.filter(k=>!scopeKeys[scope].includes(k));
   result.uploadScope=hasCrowd(scope)?'crowd buffer and atlas uploads only':'not measured';
  }
  return result;
 }
 function create({clock=()=>performance.now(),onUpdate=()=>{},createGpuCapture=null}={}){
  let active=false,current=null,live=[],liveStart=null,lastUpdate=null,capture=null,report=null,latest=null,pendingPlacement=[],placement=null,postSample=null,postStart=null;
  function reset(){capture?.gpu?.cancel();postSample=null;postStart=null;active=false;current=null;live=[];liveStart=null;lastUpdate=null;capture=null;report=null;latest=null;pendingPlacement=[];placement=null}
  function setActive(value){value=!!value;if(active===value)return;active=value;if(!active){live=[];liveStart=null;lastUpdate=null;if(!capture)pendingPlacement=[]}}
  function begin(now){
   if(!active&&!capture)return false;
   const start=clock(),recordingScope=capture?.scope??'full';current={now,start,recordingScope,placementEvents:pendingPlacement,times:empty(),...(capture?{timingCalls:Object.create(null),unknownTimings:Object.create(null)}:{}),uploadBytes:0,eligiblePeople:0,culledPeople:0,visiblePeople:0,characterTriangles:0,drawn:false};
   capture?.mechanics?.beginFrame();
   pendingPlacement=[];end('profileBookkeeping',start);return true;
  }
  function mark(){return clock()}
  function end(key,start){if(!current||!Number.isFinite(start))return;if(!Object.hasOwn(current.times,key)){if(current.unknownTimings)current.unknownTimings[key]=(current.unknownTimings[key]??0)+1;return}current.times[key]+=Math.max(0,clock()-start);if(current.timingCalls&&(keySet.has(key)||key==='crowdCpuDraw'||key==='crowdFallbackDraw'))current.timingCalls[key]=(current.timingCalls[key]??0)+1}
  function count(key,value){if(current&&Number.isFinite(value))current[key]=(current[key]??0)+value}
  function peak(key,value){if(current&&Number.isFinite(value))current[key]=Math.max(current[key]??0,value);}
  function finish(data){
   if(!current)return;
   const finishStart=clock(),{configuration,...metrics}=data;
   capture?.gpu?.poll();
   const mechanics=capture?.mechanics?.finishFrame();
   const s={...current,...metrics,...(mechanics?{simulationMechanics:mechanics}:{})};
   end('profileBookkeeping',finishStart);const boundary=clock();s.cpu=Math.max(0,boundary-current.start);current=null;
   postSample=capture?s:null;postStart=boundary;
   if(liveStart===null)liveStart=s.now;
   live.push(s);
   let completed=false;
   if(capture){if(capture.start===null)capture.start=s.now;capture.samples.push(s);
    if(s.now-capture.start>=10000){const endConfiguration=capture.endConfig?capture.endConfig():configuration;const gpuTiming=capture.gpu?.finish()??null;report={...summarize(capture.samples,s.now-capture.start,true),gpuMs:gpuTiming?.averageMs??null,gpuTiming,capturedAtMs:boundary,configuration:capture.configuration,endConfiguration};capture=null;completed=true}}
   if(lastUpdate===null)lastUpdate=s.now;
   if(completed||s.now-lastUpdate>=500){latest=summarize(live,s.now-liveStart,false,false);live=[];liveStart=s.now;lastUpdate=s.now;onUpdate(latest,report,capture?Math.min(10,(s.now-capture.start)/1000):null)}
  }
  // Excludes browser work after the callback returns; final capture callback is not in the already-built report.
  function postFrame(){if(postSample){postSample.postBoundaryMs=Math.max(0,clock()-postStart);postSample=null;postStart=null}}
  function measurePlacement(kind,fn){
   if((!active&&!capture)||capture&&capture.scope!=='full'||placement)return fn();
   const start=clock(),event={kind,ms:0,stages:{}};placement=event;
   try{return fn()}finally{event.ms=Math.max(0,clock()-start);placement=null;const list=current?current.placementEvents:pendingPlacement;if(list.length<128)list.push(event)}
  }
  function placementStage(kind,fn){if(!placement)return fn();const event=placement,start=clock();try{return fn()}finally{event.stages[kind]=(event.stages[kind]??0)+Math.max(0,clock()-start)}}
  function record(configuration,endConfig=null){
   if(capture)return false;
   const scope=normalizeScope(configuration?.recordingScope),focused=scope!=='full';
   pendingPlacement=[];live=[];liveStart=null;lastUpdate=null;
   const crowdMetric=d=>d.id==='visitor.cache-reconciliations'||d.id==='visitor.atlas-pruned';
   const include=d=>scope==='full'||(hasCrowd(scope)&&crowdMetric(d))||(hasVisitors(scope)&&d.group==='visitor'&&!crowdMetric(d));
   const mechanics=Mechanics&&(focused||configuration?.diagnostics?.simulationMechanicsProfiling)?Mechanics.create({clock,include,needsCauses:hasVisitors(scope)?['scheduled',...needsCauses]:[]}):null;
   capture={scope,start:null,samples:[],configuration,endConfig,gpu:hasCrowd(scope)?createGpuCapture?.()??null:null,mechanics};report=null;return true
  }
  function cancel(){capture?.gpu?.cancel();postSample=null;postStart=null;capture=null;current=null;live=[];liveStart=null;lastUpdate=null;pendingPlacement=[];placement=null}
  return {reset,setActive,begin,mark,end,count,peak,finish,postFrame,record,cancel,measurePlacement,placementStage,get fullScope(){return (capture?.scope??'full')==='full'},get visitorScope(){return hasVisitors(capture?.scope??'full')},get crowdScope(){return hasCrowd(capture?.scope??'full')},get focusedVisitor(){return !!capture&&capture.scope!=='full'&&hasVisitors(capture.scope)},get simulation(){return current?capture?.mechanics??null:null},get gpuCapture(){return current?capture?.gpu??null:null},get recording(){return !!capture},get report(){return report},get latest(){return latest}};
 }
 function mount({document,host,enabled,invalidate,configuration,createGpuCapture,readResources}){
  const flags=freshFlags();let liveEnabled=false,visible=false;
  const el=(tag,text)=>{const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node};
  const summary=el('output','Profiling off · Record 10s for a temporary capture'),table=el('div');table.className='debug-timings';
  const rows=Object.fromEntries(Object.entries(labels).map(([key,label])=>{const row=el('div'),name=el('span',label),value=el('b','—');row.append(name,value);table.append(row);return [key,value]}));
  for(const key of ['crowdCpuDraw','crowdFallbackDraw'])rows[key].parentElement.hidden=true;
  const counters=el('output',''),notice=el('output','GPU execution timing is collected only during Record 10s, if supported.');
  const gpuSummary=el('output','GPU execution · Record 10s to measure');
  const mode=el('button','Profiling OFF · Enable live');mode.type='button';mode.className='debug-profiler-mode';mode.title='Enable continuous live profiling, or stop all profiling including an active recording. Record 10s works independently while off.';mode.setAttribute('aria-pressed','false');
  const actions=el('div');actions.className='debug-actions';
  const record=el('button','Record 10s'),copy=el('button','Copy report');record.type=copy.type='button';actions.append(record,copy);
  const toggles=el('div');toggles.className='debug-toggles';
  const checks={},scopeRow=el('label'),scopeSelect=el('select');
  scopeSelect.setAttribute('aria-label','Recording scope');scopeSelect.title='Focused recordings omit unrelated instrumentation; all gameplay continues. Visitor scopes automatically enable sampled detail. GPU execution is whole-scene.';
  for(const [value,label] of Object.entries(scopeLabels)){const option=el('option',label);option.value=value;scopeSelect.append(option)}
  scopeSelect.value='full';scopeRow.className='debug-profiler-scope';scopeRow.append(el('span','Recording scope '),scopeSelect);
  const getConfig=()=>({...configuration(),recordingScope:scopeSelect.value,diagnostics:{...flags}});
  const profiler=create({createGpuCapture,onUpdate:(s,r,progress)=>{
   summary.textContent=s.fps.toFixed(1)+' FPS · CPU '+s.cpuMs.toFixed(2)+' ms · p95 '+(s.p95FrameMs??'—')+' ms';
   for(const [k,node] of Object.entries(rows))node.textContent=Number.isFinite(s.timingsMs[k])?s.timingsMs[k].toFixed(2)+' ms':s.recordingScope==='full'&&Number.isFinite(s.crowdBreakdownMs?.[k])?s.crowdBreakdownMs[k].toFixed(2)+' ms':'—';
   rows.other.previousElementSibling.textContent=s.recordingScope==='full'?labels.other:'Other / unmeasured CPU';
   for(const key of ['crowdCpuDraw','crowdFallbackDraw'])rows[key].parentElement.hidden=s.recordingScope==='full'||!hasCrowd(s.recordingScope??'full');
   counters.textContent=hasCrowd(s.recordingScope??'full')?'People '+s.visiblePeople+' submitted / '+s.eligiblePeople+' eligible / '+s.people+' total · '+s.culledPeople+' culled · '+s.characterTriangles.toLocaleString()+' character tris / '+ (s.triangles??'—')+' total · '+(s.drawCalls??'—')+' draws · '+(s.bufferMiB??'—')+' MiB buffers · '+s.uploadMiBPerSecond+' MiB/s uploads · duplicate callbacks '+s.duplicateCallbacks+' · LOD H/M/L/2D '+s.lodHighPeople+'/'+s.lodMediumPeople+'/'+s.lodLowPeople+'/'+s.lodUltraPeople+' · LOD changes '+s.lodTransitions+' / pending '+s.lodPending+' · GPU '+s.gpuInstances+' / CPU '+s.cpuInstances+' · '+s.gpuBatches+' GPU batches · '+s.gpuAtlasMiB+'/'+s.gpuAtlasBudgetMiB+' MiB atlas · '+s.gpuInstanceUploadMiBPerSecond+' MiB/s instance uploads · '+s.gpuInstanceUploadsPerFrame+' uploads/frame · '+s.gpuVisitorsPerBatch+' people/batch · '+s.gpuGeometryGroups+' geometry groups · '+s.gpuAtlasPages+' atlas pages ('+s.gpuAtlasOccupancyPercent+'% filled, '+s.gpuAtlasPartialPages+' partial, '+s.gpuSingletonPages+' singleton visible)'+ (s.gpuUnavailable?' · GPU mode unavailable; CPU fallback':''):'People '+s.people+' total';
   const m=s.visitorMovement;
   if(m)counters.textContent+=' · Walking '+(m.selectedHz?m.selectedHz+' Hz':'Original')+' / '+m.effectiveHz+' Hz actual · '+m.updates+' updates / '+m.deferred+' deferred / '+m.transitionFlushes+' flushes';
   record.disabled=progress!==null;record.textContent=progress===null?'Record 10s':'Recording '+progress.toFixed(1)+'s';
   if(r){notice.textContent='10-second '+scopeLabels[r.recordingScope??'full']+' capture ready: frame attribution and spikes'+(r.simulationMechanics?' + simulation mechanics':'')+'. Copy report.';const g=r.gpuTiming;gpuSummary.textContent=r.recordingScope==='visitor'?'GPU timing intentionally omitted in visitor-only capture':g?.validSamples?'GPU '+g.averageMs.toFixed(2)+' ms avg · p95 '+g.p95Ms.toFixed(2)+' · peak '+g.peakMs.toFixed(2)+' · '+g.validSamples+'/'+g.attempted+' samples ('+g.status+')':'GPU timing '+(g?.status??'unavailable')+' · no valid samples';}
   paintMode();
  }});
  function paintMode(){
   const recording=profiler.recording,pressed=recording||liveEnabled,text=recording?'Profiling: RECORDING · Stop':liveEnabled?'Profiling ON · Turn off':'Profiling OFF · Enable live';
   if(mode.textContent!==text){mode.textContent=text;mode.setAttribute('aria-pressed',String(pressed));mode.dataset.active=String(pressed)}
   scopeSelect.disabled=recording;
   if(!recording&&record.disabled){record.disabled=false;record.textContent='Record 10s'}
  }
  function syncMonitoring(){profiler.setActive(visible&&liveEnabled);paintMode()}
  function setVisible(value){visible=!!value;syncMonitoring()}
  mode.addEventListener('click',()=>{
   if(!enabled())return;
   if(liveEnabled||profiler.recording){liveEnabled=false;profiler.cancel();syncMonitoring();summary.textContent='Profiling off · Record 10s for a temporary capture';notice.textContent=profiler.report?'Profiling off · previous report retained.':'Profiling stopped. No frame timings are collected.';if(!profiler.report)gpuSummary.textContent='GPU execution · Record 10s to measure'}
   else{liveEnabled=true;syncMonitoring();summary.textContent='Waiting for live frames…';notice.textContent='Live profiling active.'}
   invalidate();
  });
  record.addEventListener('click',()=>{if(enabled()&&!profiler.recording&&profiler.record(getConfig(),getConfig)){record.disabled=true;record.textContent='Recording…';notice.textContent='Capturing frames…';gpuSummary.textContent=scopeSelect.value==='visitor'?'GPU timing omitted in visitor-only capture':'GPU execution (whole scene) · collecting asynchronous samples…';paintMode();invalidate()}});
  copy.addEventListener('click',async()=>{
   if(!enabled())return;
   const data=profiler.report??(profiler.latest&&{...profiler.latest,configuration:{...getConfig(),recordingScope:profiler.latest.recordingScope}});
   if(!data){notice.textContent='No samples yet';return}
   const text='GPT Theme Park SIM-PROF-02C\n'+JSON.stringify(data,null,2);
   try{await navigator.clipboard.writeText(text);notice.textContent='Report copied'}catch{
    const area=el('textarea');area.value=text;area.readOnly=true;liveScroll.append(area);area.focus?.();area.select();notice.textContent='Copy the selected report manually';
   }
  });
  for(const [key,label] of Object.entries(flagLabels)){
   const row=el('label'),check=el('input');check.type='checkbox';check.checked=flags[key];checks[key]=check;
   if(key==='astraOptimization'){row.style.gridColumn='1/-1';check.title='Master A/B switch for all implemented ASTRA-PERF runtime optimizations. Off restores their original behavior; profiler diagnostics remain available.';}
   if(key==='simplifiedVisitorBrain')check.title='Independent of Astra. Routine decisions run about every five simulation seconds and walking updates each frame.';
   if(key==='force2DCrowd')check.title='Force the existing three-triangle crowd markers at any orthographic zoom, independent of Astra and Character LOD. Selected people retain detail; POV and CCTV remain unchanged. Rendering only; no simulation changes.';
   if(key==='straightRideWaypoints')check.title='Experimental, default off. With Astra on, continue straight towards a ride between five-tile decision checkpoints. Physical tile arrivals and live ride eligibility remain unchanged.';
   if(key==='simulationMechanicsProfiling'){check.disabled=!Mechanics;check.title='Temporary diagnostic capture: sampled visitor and exact staff scopes, no gameplay changes. Applies at the next Record 10s.';}
   check.addEventListener('change',()=>{if(!enabled())return;flags[key]=check.checked;if(key==='astraOptimization'||key==='simplifiedVisitorBrain')displayBrain();if(key==='simplifiedVisitorBrain')displayMovement();invalidate()});row.append(check,el('span',label));toggles.append(row);
  }
  const needsRow=el('label'),needsSelect=el('select');
  needsSelect.setAttribute('aria-label','Visitor Brain Simulation');
  needsSelect.title='Optimized mode updates routine needs at 5 Hz, with immediate updates for critical needs and gameplay events. Astra Optimization must be on.';
  for(const [value,label] of [['original','Original'],['optimized','Optimized (5 Hz)'],['simplified','Simplified (experimental)']]){
   const option=el('option',label);option.value=value;needsSelect.append(option);
  }
  function displayBrain(){
   if(checks.straightRideWaypoints)checks.straightRideWaypoints.disabled=!flags.astraOptimization;
   needsSelect.disabled=flags.simplifiedVisitorBrain||!flags.astraOptimization;
   needsSelect.value=flags.simplifiedVisitorBrain?'simplified':flags.astraOptimization?flags.visitorBrainMode:'original';
  }
  displayBrain();
  needsSelect.addEventListener('change',()=>{if(!enabled())return;flags.visitorBrainMode=Brain.mode(needsSelect.value);displayBrain();invalidate()});
  needsRow.append(el('span','Visitor Brain Simulation'),needsSelect);toggles.append(needsRow);
  const movementRow=el('label'),movementSelect=el('select'),interpolationRow=el('label'),interpolationCheck=el('input');
  movementSelect.setAttribute('aria-label','Visitor movement frequency');
  for(const hz of MovementFrequency.options){const o=el('option',hz?hz+' Hz':'Original (every step)');o.value=String(hz);movementSelect.append(o)}
  interpolationCheck.type='checkbox';interpolationCheck.setAttribute('aria-label','Movement interpolation');
  function displayMovement(){
   movementSelect.disabled=flags.simplifiedVisitorBrain;
   movementSelect.value=String(flags.simplifiedVisitorBrain?0:flags.visitorMovementHz);
   interpolationCheck.checked=!flags.simplifiedVisitorBrain&&flags.movementInterpolation;
   interpolationCheck.disabled=flags.simplifiedVisitorBrain||flags.visitorMovementHz===0;
  }
  displayMovement();
  movementSelect.addEventListener('change',()=>{if(!enabled())return;flags.visitorMovementHz=MovementFrequency.frequency(Number(movementSelect.value));displayMovement();invalidate()});
  interpolationCheck.addEventListener('change',()=>{if(!enabled())return;flags.movementInterpolation=interpolationCheck.checked;invalidate()});
  movementRow.append(el('span','Visitor movement frequency'),movementSelect);
  interpolationRow.append(interpolationCheck,el('span','Movement interpolation'));
  toggles.append(movementRow,interpolationRow);
  const pageRow=el('label'),pageSelect=el('select');
  pageSelect.setAttribute('aria-label','GPU atlas page capacity');pageSelect.title='Maximum templates per compatible atlas page. Changing capacity rebuilds the cache; warm up before recording. Original batching uses 32.';
  for(const size of gpuBudget.PAGE_OPTIONS){const option=el('option',size+' templates');option.value=String(size);pageSelect.append(option)}
  pageSelect.value=String(flags.gpuAtlasPageSize);
  pageSelect.addEventListener('change',()=>{if(!enabled())return;flags.gpuAtlasPageSize=gpuBudget.pageSizeOption(Number(pageSelect.value));pageSelect.value=String(flags.gpuAtlasPageSize);invalidate()});
  pageRow.append(el('span','GPU atlas page capacity'),pageSelect);toggles.append(pageRow);
  const restore=el('button','Restore default switches');restore.type='button';
  function restoreFlags(){Object.assign(flags,freshFlags());for(const [key,c] of Object.entries(checks))c.checked=flags[key];pageSelect.value=String(flags.gpuAtlasPageSize);displayBrain();displayMovement()}
  restore.addEventListener('click',()=>{restoreFlags();invalidate()});toggles.append(restore);
  // One fixed toolbar and two independently scrollable regions. Reparent existing controls only.
  const toolbar=el('div'),controls=el('div'),columns=el('div');
  toolbar.className='debug-profiler-toolbar';controls.className='debug-profiler-controls';columns.className='debug-profiler-columns';
  summary.className='debug-profiler-headline';
  controls.append(mode,actions);toolbar.append(summary,gpuSummary,controls,scopeRow,notice);
  function column(label){
   const section=el('div'),heading=el('strong',label),scroll=el('div');
   section.className='debug-profiler-column';scroll.className='debug-profiler-scroll';
   scroll.setAttribute('role','region');scroll.setAttribute('aria-label',label);scroll.setAttribute('tabindex','0');
   section.append(heading,scroll);columns.append(section);return scroll;
  }
  const liveScroll=column('Live timings'),settingsScroll=column('Diagnostic switches');
  liveScroll.append(table,counters);settingsScroll.append(toggles);
  const resourceMonitor=readResources&&typeof ParkResourceMonitor!=='undefined'?ParkResourceMonitor.mount({
   document,host:liveScroll,enabled,read:()=>readResources(getConfig(),profiler.report)
  }):null;
  host.append(toolbar,columns);
  function reset(){liveEnabled=false;visible=false;scopeSelect.value='full';rows.other.previousElementSibling.textContent=labels.other;for(const key of ['crowdCpuDraw','crowdFallbackDraw'])rows[key].parentElement.hidden=true;restoreFlags();profiler.reset();paintMode();record.disabled=false;record.textContent='Record 10s';notice.textContent='GPU execution timing is collected only during Record 10s, if supported.';gpuSummary.textContent='GPU execution · Record 10s to measure';summary.textContent='Profiling off · Record 10s for a temporary capture';counters.textContent='';for(const node of Object.values(rows))node.textContent='—'}
  return {profiler,resourceMonitor,flags,reset,getConfig,setVisible};
 }
 return {create,summarize,freshFlags,mount};
})();
if(typeof module!=='undefined')module.exports=ParkPerformance;

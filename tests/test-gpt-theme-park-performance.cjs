'use strict';
const assert=require('node:assert/strict'),P=require('../games/gpt-theme-park/debug/performance.js');
let time=0,live;
const p=P.create({clock:()=>time,onUpdate:s=>live=s});
assert(!p.begin(0));p.setActive(true);assert(p.record({quality:1}));assert(!p.record({}));
for(let i=0;i<=500;i++){time=i*20;assert(p.begin(time));let m=p.mark();time+=3;p.end('activities',m);p.end('visitors',m);m=p.mark();time+=4;p.end('crowd',m);m=p.mark();time+=2;p.end('crowdUpload',m);m=p.mark();time+=1;p.end('shadows',m);p.end('scene',i*20+3);p.count('uploadBytes',1048576);p.count('visiblePeople',500);p.finish({drawn:true,people:500,triangles:300000,configuration:{quality:1}})}
const r=p.report;assert(r);assert.equal(r.p95FrameMs,20);assert.equal(r.fps,50);assert.equal(r.duplicateCallbacks,0);assert.equal(r.renderSubmissions,501);assert.equal(r.cpuMs,10);assert.equal(r.timingsMs.visitors,0);assert.equal(r.timingsMs.activities,3);assert.equal(r.timingsMs.scene,0);assert.equal(r.timingsMs.crowd,4);assert.equal(r.timingsMs.crowdUpload,2);assert.equal(r.visiblePeople,500);assert(r.uploadMiBPerSecond>49);assert.equal(r.gpuMs,null);assert(live);
p.reset();assert(!p.report);assert(!p.begin(10001));assert.equal(P.freshFlags().gpuCrowd,true);assert.equal(P.freshFlags().randomRoutes,true);assert.equal(P.freshFlags().worldLOD,false);assert.equal(P.freshFlags().characterLOD,true);assert(!Object.hasOwn(P.freshFlags(),'gpuAtlasBudgetMiB'));assert.equal(P.freshFlags().detailedVisitorProfiling,false);assert(Object.entries(P.freshFlags()).every(([key,value])=>key==='gpuAtlasPageSize'?value===128:key==='visitorMovementHz'?value===0:key==='visitorBrainMode'?value==='original':(key==='worldLOD'||key==='shadows'||key==='detailedVisitorProfiling'||key==='simulationMechanicsProfiling')?!value:value===true));
const duplicate=P.summarize(Array.from({length:2401},(_,i)=>({now:Math.floor(i/4)*1000/60,drawn:true,times:{},cpu:1})),10000);
assert.equal(duplicate.callbacks,2401);assert.equal(duplicate.renderSubmissions,2401);assert.equal(duplicate.rendered,601);assert.equal(duplicate.duplicateCallbacks,1800);assert.equal(duplicate.duplicateRenderSubmissions,1800);assert.equal(duplicate.fps,60);assert.equal(duplicate.averageFrameMs,16.67);
const sparse=P.summarize([{now:0,drawn:true,times:{},cpu:1},{now:10,drawn:false,times:{},cpu:1},{now:40,drawn:true,times:{},cpu:1}],40);
assert.equal(sparse.fps,25);assert.equal(sparse.averageFrameMs,40);assert.equal(sparse.rendered,2);
console.log('Profiler timing, duplicate timestamp accounting, capture, nested categories, upload and reset passed.');

const Q=require('../games/gpt-theme-park/simulation/placement/change-scope.js'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const changes=Q.create();assert.equal(Q.scenery(M.items.tree),'decoration');assert.equal(Q.scenery(M.items.bench),'sceneryFacility');
changes.advance('full');changes.advance('decoration');assert.deepEqual(changes.revisions,{rides:1,water:1,queues:1,access:1});changes.advance('queue');assert.deepEqual(changes.revisions,{rides:1,water:1,queues:2,access:1});changes.advance('track');assert.deepEqual(changes.revisions,{rides:1,water:2,queues:3,access:1});changes.advance('path');assert.deepEqual(changes.revisions,{rides:1,water:3,queues:4,access:1});
const visitors=V.create(),park=M.defaults();visitors.updateNetwork(park.builds);const net=visitors.network,rideRecords=visitors.rides.rides;visitors.updateNetwork(park.builds,Q.resolve('decoration'));assert.equal(visitors.network,net);assert.equal(visitors.rides.rides,rideRecords);
visitors.updateNetwork(park.builds,Q.resolve('queue'));assert.notEqual(visitors.network,net);assert.equal(visitors.network.distance,net.distance);visitors.updateNetwork(park.builds,Q.resolve('path'));assert.notEqual(visitors.network.distance,net.distance);
let tick=0;const q=P.create({clock:()=>tick});q.setActive(true);q.record({});q.measurePlacement('tree',()=>{q.placementStage('commit',()=>tick+=4);q.placementStage('occupancy',()=>tick+=2)});q.begin(0);q.count('staticRebuilds',1);q.count('staticRebuildMs',7);q.finish({drawn:true});q.begin(10000);q.finish({drawn:true});assert.equal(q.report.placementEvents[0].ms,6);assert.deepEqual(q.report.placementEvents[0].stages,{commit:4,occupancy:2});assert.equal(q.report.placementRebuilds.static.peakMs,7);
console.log('Scoped placement revisions, network preservation and out-of-frame placement profiling passed.');

const Chunks=require('../games/gpt-theme-park/rendering/static-chunks.js');
let generated=[],disposed=[],serial=0;const chunks=Chunks.create({upload(fn){const id=++serial;fn();return {id}},release(m){disposed.push(m.id)}});
const tree={id:'tree',x:1,z:1},other={id:'tree',x:9,z:1},edge={id:'ride',x:7,z:7},added={id:'tree',x:2,z:1};
const entry=(b,signature=b.id)=>({b,signature}),build=e=>generated.push(e.b);
const initial=[entry(tree),entry(other),entry(edge)];
assert.equal(chunks.sync(initial,'high:1',build).rebuilt,2);assert.equal(generated.length,3);
generated=[];assert.equal(chunks.sync(initial,'high:1',build).rebuilt,0);assert.equal(generated.length,0);
assert.equal(chunks.sync([...initial,entry(added)],'high:1',build).rebuilt,1);assert.deepEqual(generated,[tree,edge,added]);assert.equal(disposed.length,1);
generated=[];assert.equal(chunks.sync([entry(tree),entry(other,'new queue or paving dependency'),entry(edge),entry(added)],'high:1',build).rebuilt,1);assert.deepEqual(generated,[other]);
assert.equal(chunks.sync([entry(other,'new queue or paving dependency')],'high:1',build).removed,1);
assert.equal(chunks.sync([entry(other,'new queue or paving dependency')],'low:1',build).rebuilt,1);
const draws=[];chunks.draw(m=>draws.push(m));assert.equal(draws.length,1);chunks.clear();assert.equal(chunks.size,0);
console.log('Static chunk cache local updates, dependency changes, whole-footprint ownership, removals, quality invalidation and disposal passed.');

const zoomChunks=Chunks.create({upload(fn){const id=++serial;fn();return {id}},release(m){disposed.push(m.id)}});
const zoomEntries=Array.from({length:56},(_,i)=>entry({id:'tree',x:(i%8)*8,z:Math.floor(i/8)*8}));
const budget={layout:1,limit:Chunks.PROFILE_LIMIT};
assert.equal(zoomChunks.sync(zoomEntries,'low',build,budget).rebuilt,56);
let z=zoomChunks.sync(zoomEntries,'high',build,budget);assert.equal(z.rebuilt,1);assert.equal(z.profileRebuilt,1);assert.equal(z.pending,55);
const stillVisible=[];zoomChunks.draw(m=>stillVisible.push(m));assert.equal(stillVisible.length,56);
z=zoomChunks.step(build);assert.equal(z.pending,54);
z=zoomChunks.sync(zoomEntries,'low',build,budget);assert.equal(z.rebuilt,1);assert.equal(z.pending,1);
assert.equal(zoomChunks.step(build).pending,0);
z=zoomChunks.sync(zoomEntries,'high',build,budget);assert.equal(z.pending,55);
const edited=zoomEntries.slice();edited[10]=entry(edited[10].b,'changed');
z=zoomChunks.sync(edited,'high',build,budget);assert.equal(z.rebuilt,1);assert.equal(z.profileRebuilt,0);assert.equal(z.pending,54);
let steps=0;while(zoomChunks.pending){z=zoomChunks.step(build);assert(z.rebuilt<=Chunks.PROFILE_LIMIT);steps++}assert.equal(steps,54);
assert.equal(zoomChunks.sync(edited,'high',build,{...budget,layout:2}).rebuilt,56);
zoomChunks.clear();assert.equal(zoomChunks.pending,0);assert.equal(zoomChunks.size,0);
console.log('Zoom profile transition budget, old-mesh visibility, reversal, immediate edits and reset passed.');

const batching=P.summarize([{now:0,drawn:true,times:{},cpu:1,gpuBatches:2,gpuInstances:8,gpuAtlasSlots:16,gpuAtlasUsedSlots:8,gpuInstanceUploadCalls:1,gpuAtlasCompactionMoves:2},{now:20,drawn:true,times:{},cpu:1,gpuBatches:2,gpuInstances:8,gpuAtlasSlots:16,gpuAtlasUsedSlots:8,gpuInstanceUploadCalls:1}],20);
assert.equal(batching.gpuVisitorsPerBatch,4);assert.equal(batching.gpuAtlasOccupancyPercent,50);assert.equal(batching.gpuInstanceUploadsPerFrame,1);assert.equal(batching.gpuAtlasCompactionMoves,2);

const distribution=P.summarize([{now:0,drawn:true,times:{},cpu:1,gpuAtlasPages8:2,gpuAtlasPages128:3}],10);
assert.equal(distribution.gpuAtlasPageDistribution[8],2);assert.equal(distribution.gpuAtlasPageDistribution[128],3);assert.equal(distribution.gpuAtlasPageDistribution[64],0);

const substage=P.summarize([{now:0,drawn:true,times:{crowd:5,gpuPrepare:2,crowdVisibility:1,crowdTemplates:1.5,crowdFallback:.5,gpuPrune:.1,gpuGroup:.4,gpuAssign:1.5},cpu:5,crowdPopulationChanges:1,gpuPrunePasses:1}],10);
assert.equal(substage.timingsMs.crowd,3);assert.equal(substage.timingsMs.other,0);assert.equal(substage.crowdBreakdownMs.crowdTemplates,1.5);assert.equal(substage.crowdBreakdownMs.gpuAssign,1.5);assert.equal(substage.gpuPrunePasses,1);

assert.equal(P.freshFlags().shadows,false,'visitor contact shadows default off');

const visitorReport=P.summarize([{now:0,drawn:true,cpu:8,times:{visitors:7,activities:1,visitorArrivals:.2,visitorLoop:5.6,visitorCleanup:.2,visitorNeeds:.1},visitorSteps:2,visitorUpdates:10000,visitorSampledPeople:312}],1000);
assert.equal(visitorReport.timingsMs.visitors,6);assert.equal(visitorReport.visitorCpuMsPerStep,3);assert.equal(visitorReport.visitorBreakdownMs.visitorLoop,5.6);assert.equal(visitorReport.visitorSampledMs.visitorNeeds,.1);assert.equal(P.summarize([{now:0,drawn:false,cpu:1,times:{},visitorSampledPeople:0}],100).visitorSampledMs,null);assert.equal(visitorReport.visitorUpdates,10000);assert.equal(visitorReport.visitorSampledPeople,312);assert.equal(visitorReport.timingsMs.other,1);

assert.equal(P.freshFlags().visitorBrainMode,'original');const needCounts=P.summarize([{now:0,drawn:true,times:{},cpu:1,visitorNeedsCalls:4,visitorNeedsFlushes:2,visitorNeedsDeferred:9},{now:10,drawn:true,times:{},cpu:1,visitorNeedsCalls:6,visitorNeedsFlushes:3,visitorNeedsDeferred:8}],10);assert.equal(needCounts.visitorNeedsCalls,10);assert.equal(needCounts.visitorNeedsFlushes,5);assert.equal(needCounts.visitorNeedsDeferred,17);

// SIM-PROF-02B: exact per-callback nesting, formerly missing keys, residual/spikes and post-boundary work.
{
 let clock=0;const q=P.create({clock:()=>clock});q.record({});
 q.begin(0);let start=q.mark();clock+=2;q.end('staffWorldMarkers',start);start=q.mark();clock+=3;q.end('cctv',start);q.end('notRegistered',start);clock+=1;q.finish({drawn:true});clock+=4;q.postFrame();
 clock=10000;q.begin(10000);start=q.mark();clock+=10;q.end('audio',start);clock+=2;q.finish({drawn:true});q.postFrame();
 const r=q.report,f=r.frameAttribution;assert.equal(r.timingsMs.staffWorldMarkers,1);assert.equal(r.timingsMs.cctv,1.5);assert.equal(r.timingsMs.audio,5);assert.equal(r.timingsMs.other,1.5);assert.equal(f.metrics.audio.calls,1);assert.equal(f.metrics.audio.peakMs,10);assert.equal(f.metrics.audio.p95Ms,10);assert.equal(f.metrics.audio.totalMs,10);assert.equal(f.unknownTimingCalls.notRegistered,1);assert.equal(f.slowestCpuFrames[0].cpuMs,12);assert.equal(f.longestRenderedIntervals[0].precedingCallback.cpuMs,6);assert.equal(f.postBoundary.measuredFrames,1);assert.equal(f.postBoundary.averageMs,4);assert.equal(f.overAttributedFrames,0);assert.equal(f.negativeParentFrames,0);
 const nested=P.summarize([{now:0,drawn:true,cpu:5,times:{visitors:4,activities:1}},{now:20,drawn:true,cpu:3,times:{visitors:1,activities:2}}],20,true);assert.equal(nested.timingsMs.visitors,1.5);assert.equal(nested.frameAttribution.negativeParentFrames,1);assert.equal(nested.frameAttribution.negativeParentTotalMs,1);
 assert(!P.summarize([{now:0,drawn:true,cpu:1,times:{}}],10).frameAttribution);
}
console.log('SIM-PROF-02B: frame attribution, unknown IDs, spikes and boundary accounting passed.');

// SIM-PROF-02C: default-off clock/placement path, one-shot capture and lazy configuration.
{
 let clock=0,reads=0,updates=0;const q=P.create({clock:()=>{reads++;return clock},onUpdate:()=>updates++});
 assert(!q.begin(0));assert.equal(q.measurePlacement('tree',()=>42),42);assert.equal(reads,0);
 let configCalls=0;const configuration=()=>({revision:++configCalls});assert(q.record(configuration(),configuration));
 for(let i=0;i<=10;i++){clock=i*1000;q.begin(clock);clock+=2;q.finish({drawn:true});q.postFrame();if(i<10)assert.equal(configCalls,1)}
 assert.equal(configCalls,2);assert.equal(q.report.configuration.revision,1);assert.equal(q.report.endConfiguration.revision,2);assert.equal(q.report.cpuMs,2);assert(!q.begin(11000));assert(!q.recording);assert(updates>0);
 const report=q.report;q.setActive(true);assert(q.begin(12000));q.finish({drawn:true});q.setActive(false);assert(!q.begin(13000));assert.equal(q.report,report);
 q.record({});q.cancel();assert(!q.begin(14000));assert(!q.recording);
}
console.log('SIM-PROF-02C: default off, temporary capture, live stop and boundary-only configuration passed.');

{
 let created=0,polls=0,closed=0,cancelled=0;
 const q=P.create({clock:()=>0,createGpuCapture:()=>{created++;return {begin(){},end(){},poll(){polls++},finish(){closed++;return {averageMs:9.25,validSamples:3}},cancel(){cancelled++}}}});
 q.setActive(true);q.begin(0);assert.equal(q.gpuCapture,null);q.finish({drawn:true});assert.equal(created,0);
 q.record({});q.begin(100);assert(q.gpuCapture);q.finish({drawn:true});
 q.begin(10100);q.finish({drawn:true});assert.equal(q.report.gpuMs,9.25);assert.equal(q.report.gpuTiming.validSamples,3);assert.equal(closed,1);assert.equal(polls,2);
 q.record({});q.cancel();q.record({});q.reset();assert.equal(cancelled,2);
}
console.log('PERF-GPU-01: GPU session owned only by recording; report, cancellation and reset integration passed.');

{
 const isolated={visitorSteps:3,visitorArrivals:8,visitorDepartures:2,visitorsAdded:8,visitorsRemoved:1,
  crowdPopulationChanges:1,gpuPrunePasses:1,uploadBytes:4096,gpuInstanceUploadCalls:2,cpuFallbackInstances:6,
  hudRefreshes:1,staticRebuilds:2,coasterArtRebuilds:1};
 const samples=[{now:0,cpu:30,drawn:true,simulationRunning:true,...isolated},
  {now:0,cpu:2,drawn:true},{now:5,cpu:35,drawn:false,simulationRunning:false},
  ...Array.from({length:100},(_,i)=>({now:(i+1)*10+(i>=98?(i===98?40:100):0),cpu:1,drawn:true}))];
 const r=P.summarize(samples,1100,true);
 assert.equal(r.p95FrameMs,10);
 assert.equal(r.p99FrameMs,50,'nearest rank excludes a single larger maximum, without interpolation');
 assert.equal(r.maxFrameMs,70);
 assert.equal(r.duplicateRenderSubmissions,1);
 const [paused,active]=r.frameAttribution.slowestCpuFrames;
 assert.equal(paused.drawn,false);assert.equal(paused.simulationRunning,false);assert.equal(paused.counters.visitorSteps,null);
 for(const [key,value] of Object.entries(isolated))assert.equal(active.counters[key],value,key);
 assert.equal(active.diagnostics,null);
 assert.equal(P.summarize([{now:1,cpu:1,drawn:false}],1,true).p99FrameMs,null);
 const Timer=require('../games/gpt-theme-park/rendering/gpu-timer.js');
 const p=P.create({clock:()=>0,createGpuCapture:()=>Timer.create(null)});
 p.record({});for(const now of [0,10000]){p.begin(now);p.finish({drawn:false});p.postFrame();}
 assert.equal(p.report.gpuMs,null);assert.equal(p.report.gpuTiming.status,'unsupported');
 assert.equal(p.report.p99FrameMs,null);
}
console.log('ASTRA-PERF-02A: P99 rank, duplicate and paused callbacks, missing counters and unsupported GPU passed.');

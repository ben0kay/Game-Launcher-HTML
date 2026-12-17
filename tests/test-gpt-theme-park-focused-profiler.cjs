'use strict';
const assert=require('node:assert/strict'),P=require('../games/gpt-theme-park/debug/performance.js');
for(const scope of ['full','visitor','crowd','combined']){
 let clock=0,gpu=0;const p=P.create({clock:()=>clock,createGpuCapture:()=>{gpu++;return {poll(){},finish(){return null},cancel(){}}}});
 assert(p.record({recordingScope:scope}));
 for(const now of [0,10000]){
  clock=now;assert(p.begin(now));
  if(p.fullScope){const start=p.mark();clock+=2;p.end('staff',start);}
  if(p.visitorScope){const start=p.mark();clock+=3;const probe=p.simulation;if(probe){const m=probe.mark();clock++;probe.end('visitor.needs-execution',m,'visitor.needs-critical');}p.end('visitors',start);}
  if(p.crowdScope){const start=p.mark();clock+=4;p.end('crowd',start);let mark=p.mark();clock+=2;p.end('crowdCpuDraw',mark);mark=p.mark();clock+=1;p.end('crowdFallbackDraw',mark);if(p.fullScope)p.end('scene',start);p.count('visiblePeople',5);}
  p.finish({drawn:true,people:5});
 }
 const r=p.report;assert.equal(r.recordingScope,scope);assert.equal(gpu,scope==='visitor'?0:1);
 assert.equal(Object.hasOwn(r.timingsMs,'visitors'),scope!=='crowd');assert.equal(Object.hasOwn(r.timingsMs,'crowd'),scope!=='visitor');
 assert.equal(Object.hasOwn(r.timingsMs,'staff'),scope==='full');assert.equal(r.frameAttribution.negativeParentFrames,0);
 if(scope==='visitor'||scope==='combined')assert.equal(r.simulationMechanics.metrics['visitor.needs-critical'].calls,2);
 if(scope==='crowd')assert(!r.simulationMechanics.metrics['visitor.needs']);
 if(scope!=='full')assert(!Object.hasOwn(r,'placementEvents'));
 if(scope==='crowd'||scope==='combined'){assert.equal(r.timingsMs.crowdCpuDraw,2);assert.equal(r.timingsMs.crowdFallbackDraw,1);assert.equal(r.frameAttribution.metrics.crowdCpuDraw.calls,2);}
 if(scope==='full'){assert.equal(r.timingsMs.scene,3);assert(!Object.hasOwn(r.timingsMs,'crowdCpuDraw'));assert.equal(r.crowdBreakdownMs.crowdCpuDraw,2);}
 assert(!p.latest.simulationMechanics,'live summary avoids mechanics aggregation');
 assert.equal(p.fullScope,true,'full scope resumes after capture');
}
{
 let now=0;
 const profiler=P.create({clock:()=>now});
 const enabled={recordingScope:'visitor',diagnostics:{simplifiedVisitorBrain:true}};
 const disabled={recordingScope:'visitor',diagnostics:{simplifiedVisitorBrain:false}};
 assert(profiler.record(enabled,()=>disabled));
 assert(profiler.begin(0));
 profiler.count('simplifiedIntelligenceUpdates',3);
 profiler.count('simplifiedWaypointsAvoided',8);
 profiler.peak('simplifiedPending',3);
 profiler.peak('simplifiedPending',2);
 profiler.peak('simplifiedMaxDelay',.007);
 const mark=profiler.mark();now++;
 profiler.end('simplifiedBrain',mark);
 profiler.finish({drawn:true,simplifiedVisitorBrain:true});
 now=10000;
 assert(profiler.begin(now));
 profiler.finish({drawn:true,simplifiedVisitorBrain:false});
 const report=profiler.report;
 assert.equal(report.simplifiedVisitorBrain.simplifiedIntelligenceUpdates,3);
 assert.equal(report.simplifiedVisitorBrain.simplifiedWaypointsAvoided,8);
 assert.equal(report.simplifiedVisitorBrain.peakPending,3);
 assert.equal(report.simplifiedVisitorBrain.maxSchedulingDelaySeconds,.007);
 assert.equal(report.simplifiedVisitorBrain.measuredCpuMsPerFrame,.5);
 assert.equal(report.simplifiedVisitorBrain.enabled,false);
 assert.equal(report.configuration.diagnostics.simplifiedVisitorBrain,true);
 assert.equal(report.endConfiguration.diagnostics.simplifiedVisitorBrain,false);
}
console.log('Focused profiler: four scopes, GPU gating, omitted categories and sampled reason attribution.');

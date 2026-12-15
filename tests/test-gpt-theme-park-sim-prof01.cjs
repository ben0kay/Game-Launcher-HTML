'use strict';
const assert=require('node:assert/strict');
const Mechanics=require('../games/gpt-theme-park/debug/simulation-profile.js');
const Performance=require('../games/gpt-theme-park/debug/performance.js');
assert.equal(Performance.freshFlags().simulationMechanicsProfiling,false);
let now=0,clockCalls=0;
const clock=()=>{clockCalls++;return now};
const registry=Mechanics.createRegistry();
registry.register({id:'visitor.happiness',group:'visitor',label:'Happiness change',kind:'counter',mode:'sampled',unit:'points'});
assert.throws(()=>registry.register({id:'visitor.happiness',group:'visitor',label:'Duplicate',kind:'counter',mode:'sampled',unit:'points'}));
assert.throws(()=>registry.register({id:'bad id',group:'visitor',label:'Invalid',kind:'counter',mode:'sampled',unit:'points'}));
const collector=Mechanics.create({clock,registry});
assert.equal(collector.mark(),undefined);assert.equal(clockCalls,0);
const frames=[];
for(let i=0;i<32;i++){
 collector.beginFrame();
 assert.equal(Array.from({length:64},(_,j)=>collector.sampleVisitor(j)).filter(Boolean).length,2);
 assert(collector.sampleVisitor(i));assert(!collector.sampleVisitor((i+1)%32));
 const start=collector.mark();now+=.125;collector.end('visitor.scenery',start);
 collector.count('visitor.happiness',-2);collector.count('visitor.happiness',1);
 collector.count('unknown',100);frames.push({simulationMechanics:collector.finishFrame()});
}
const summary=Mechanics.summarize(frames);
assert.equal(summary.frames,32);
assert.equal(summary.metrics['visitor.scenery'].calls,32);
assert.equal(summary.metrics['visitor.scenery'].measuredTotalMs,4);
assert.equal(summary.metrics['visitor.scenery'].meanCallMs,.125);
assert.equal(summary.metrics['staff.dispatch'].calls,0);
assert.equal(summary.metrics['staff.dispatch'].meanCallMs,null);
assert.equal(summary.metrics['visitor.happiness'].total,-32);
assert.equal(summary.metrics['visitor.happiness'].peakValue,1);
assert(!Object.hasOwn(summary.metrics,'unknown'));assert.equal(Mechanics.summarize([]),null);
const perf=Performance.create({clock});
const config=enabled=>({diagnostics:{simulationMechanicsProfiling:enabled}});
assert.equal(perf.begin(0),false);assert.equal(perf.simulation,null);
perf.setActive(true);perf.begin(0);assert.equal(perf.simulation,null);perf.finish({drawn:true});
function record(enabled){
 assert(perf.record(config(enabled)));
 for(const t of [100,5100,10100]){
  assert(perf.begin(t));
  if(enabled){
   assert(perf.simulation);
   const mark=perf.simulation.mark();now+=.5;perf.simulation.end('staff.dispatch',mark);
  }else assert.equal(perf.simulation,null);
  perf.finish({drawn:true,configuration:config(enabled)});
  assert.equal(perf.simulation,null);
 }
 assert(!perf.recording);return perf.report;
}
let report=record(false);assert(!Object.hasOwn(report,'simulationMechanics'));
report=record(true);assert.equal(report.reportVersion,2);
assert.equal(report.simulationMechanics.frames,3);
assert.equal(report.simulationMechanics.metrics['staff.dispatch'].measuredTotalMs,1.5);
assert.equal(report.simulationMechanics.metrics['staff.dispatch'].measuredMsPerFrame,.5);
assert.equal(report.timingsMs.staff,0,'diagnostics are not added to primary timing buckets');
assert(perf.record(config(true)));perf.begin(20000);assert(perf.simulation);perf.cancel();assert.equal(perf.simulation,null);
perf.begin(21000);assert.equal(perf.simulation,null);perf.finish({drawn:true});perf.reset();assert.equal(perf.report,null);
console.log('SIM-PROF-01 registry, sample rotation, counter units, exact timing, opt-in capture, cancel and legacy report verified.');

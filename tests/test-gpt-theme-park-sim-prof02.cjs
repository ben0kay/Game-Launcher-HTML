'use strict';
const assert=require('node:assert/strict');
const Mechanics=require('../games/gpt-theme-park/debug/simulation-profile.js');
const Planner=require('../games/gpt-theme-park/simulation/visitors/activity-planner.js');
let now=0;
const probe=Mechanics.create({clock:()=>now}),planner=Planner.create(),calls=[];
for(const [id,priority] of [['medical-patient',3],['shops',1],['rides',2]]){
 planner.register({id,priority,tryStart:()=>false,tick(dt,open){calls.push([id,dt,open]);now+=priority/10}});
}
planner.tick(.1,false);
const baseline=calls.splice(0);
probe.beginFrame();planner.tick(.1,false,probe);
assert.deepEqual(calls,baseline);
assert(probe.sampleVisitor(0));assert(!probe.sampleVisitor(1));
const start=probe.mark();now+=.25;probe.end('visitor.cleanliness',start);
probe.count('visitor.cleanliness-loss',.5);
probe.count('visitor.price-refused');probe.count('visitor.price-accepted',2);
const report=Mechanics.summarize([{simulationMechanics:probe.finishFrame()}]).metrics;
assert.equal(report['visitor.activity-shops'].measuredTotalMs,.1);
assert.equal(report['visitor.activity-rides'].measuredTotalMs,.2);
assert.equal(report['visitor.activity-medical-patient'].measuredTotalMs,.3);
assert.equal(report['visitor.cleanliness'].mode,'sampled');
assert.equal(report['visitor.cleanliness'].measuredTotalMs,.25);
assert.equal(report['visitor.cleanliness-loss'].total,.5);
assert.equal(report['visitor.price-refused'].total,1);
assert.equal(report['visitor.price-accepted'].total,2);
assert.equal(report['visitor.security-detection'].calls,0);
assert.equal(report['visitor.security-detection'].meanCallMs,null);
assert.equal(report['visitor.price'].mode,'exact');
console.log('SIM-PROF-02: registered metrics, provider order/arguments, sampled and exact scopes, zero-call and counter export verified.');

// Full integration regression for Node/CI: identical seeded visitor simulation with
// ordinary profiler instrumentation versus the optional mechanic collector.
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),Model=require('../games/gpt-theme-park/model.js');
const Perf=require('../games/gpt-theme-park/debug/performance.js');
function run(enabled){
 let seed=123,clock=0;
 const sim=V.create({random:()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),cap:20});
 const park=Model.defaults();assert(Model.placePaths(park,'garden',{x:19,z:39},{x:19,z:30}).ok);sim.updateNetwork(park.builds);
 const perf=Perf.create({clock:()=>++clock/100000});perf.setActive(true);perf.record({diagnostics:{simulationMechanicsProfiling:enabled}});
 for(let i=0;i<=100;i++){perf.begin(i*100);sim.tick(.1,perf);perf.finish({drawn:true});}
 return {seed,guests:sim.guests.map(g=>[g.id,g.x,g.z,g.stage,g.target,g.mood,g.hunger,g.thirst,g.toilet,g.stamina,g.boredom,g.visitTime]),report:perf.report};
}
const original=run(false),instrumented=run(true);
assert.equal(original.seed,instrumented.seed);assert.deepEqual(original.guests,instrumented.guests);assert(instrumented.guests.length>0);
assert(!original.report.simulationMechanics);assert(instrumented.report.simulationMechanics.metrics['visitor.needs'].calls>0);
console.log('SIM-PROF-02: seeded visitor state and RNG parity.');

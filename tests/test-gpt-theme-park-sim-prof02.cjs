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

// Same seed, parks and Original movement under all recorder/listener combinations.
const Bubbles=require('../games/gpt-theme-park/ui/visitors/thought-bubbles.js');
const modes=['off','basic','detailed'],listeners=['absent','noop','normal'];
const median=xs=>xs.slice().sort((a,b)=>a-b)[Math.floor(xs.length/2)];
function workload(mode,listener,count,frames,realTime=false){
 const park=Model.defaults(),p=(x,z)=>({x,z});
 assert(Model.place(park,'carousel',14,24).ok);
 assert(Model.placeQueue(park,p(14,28),p(14,32)).ok);
 assert(Model.placeQueue(park,p(14,32),p(18,32)).ok);
 assert(Model.placePaths(park,'plaza',p(19,28),p(19,39)).ok);
 assert(Model.placePaths(park,'plaza',p(17,28),p(19,28)).ok);
 park.minutes+=10;Model.finishConstruction(park.builds,park.minutes);
 let seed=12345,n=0,clock=0;
 const bubble=Bubbles.create({});
 const onThoughtChange=listener==='normal'?bubble.changed:listener==='noop'?()=>{}:null;
 const sim=V.create({random:()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),cap:count,onThoughtChange});
 const flush=()=>{if(listener==='normal')bubble.paint({now:n*16,display:'change',guests:[],thoughtInfo:sim.thoughtInfo});};
 flush();
 sim.updateNetwork(park.builds);sim.spawnGuests(count,count);
 for(;n<250;n++){sim.tick(.1);flush();}
 const perf=Perf.create(realTime?{}:{clock:()=>++clock/100000});
 if(mode!=='off')perf.record({diagnostics:{simulationMechanicsProfiling:mode==='detailed'}});
 let measured=0;
 for(let i=0;i<frames;i++,n++){
  const start=realTime?performance.now():0;
  const probe=perf.begin(i*10000/(frames-1))?perf:null;
  const mark=probe?.mark();sim.tick(.1,probe,true,mode==='detailed',0,0);probe?.end('visitors',mark);
  probe?.finish({drawn:true,simulationRunning:true});probe?.postFrame();
  if(realTime)measured+=performance.now()-start;
  flush(); // Drain the real listener's pending map outside the measurement, without a renderer.
 }
 const digest=require('node:crypto').createHash('sha256');
 digest.update(JSON.stringify({seed,guests:sim.guests,stats:sim.stats(),cycles:[...sim.rides.rides.values()].map(r=>r.cycles)}));
 return {digest:digest.digest('hex'),ms:measured/frames,report:perf.report};
}
let expected;
for(const listener of listeners)for(const mode of modes){
 const {digest,report}=workload(mode,listener,36,160);
 expected??=digest;assert.equal(digest,expected,mode+' '+listener);
 if(mode==='off'){assert.equal(report,null);continue;}
 const counters=report.frameAttribution.slowestCpuFrames[0].counters;
 assert.equal(counters.visitorSteps,1);
 if(mode==='detailed'){
  const metrics=report.simulationMechanics.metrics;
  for(const id of ['node-decisions','destination-decisions','provider-candidates','recreation-candidates','ride-candidates'])
   assert(metrics['visitor.'+id].total>0,id);
  assert(metrics['visitor.stationary-queue-samples'].total+metrics['visitor.stationary-queue-skipped'].total>0,'stationary queue opportunities');
 }else assert(!report.simulationMechanics);
}
console.log('ASTRA-PERF-02A: seeded full guest state and RNG match across all recorder and thought listener modes.');

if(process.argv.includes('--bench')){
 const trials=[];
 for(let trial=0;trial<3;trial++){
  const results={};
  for(let i=0;i<9;i++){
   const k=(i+trial*4)%9,mode=modes[k%3],listener=listeners[Math.floor(k/3)];
   results[listener+'/'+mode]=workload(mode,listener,600,241,true);
  }
  assert.equal(new Set(Object.values(results).map(r=>r.digest)).size,1);
  trials.push(results);
 }
 const rows=Object.keys(trials[0]).map(key=>{
  const [listener,mode]=key.split('/');
  const overhead=trials.map(run=>100*(run[key].ms/run[listener+'/off'].ms-1));
  return {listener,mode,ms:+median(trials.map(run=>run[key].ms)).toFixed(3),overheadPct:+median(overhead).toFixed(1)};
 });
 console.log('ASTRA-PERF-02A headless median of 3 paired means, 600 initial guests, 241 simulated callbacks per run',JSON.stringify(rows));
}

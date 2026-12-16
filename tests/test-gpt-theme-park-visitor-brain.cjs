'use strict';
const assert=require('node:assert/strict');
const base='../games/gpt-theme-park/';
const M=require(base+'model.js'),V=require(base+'simulation/visitors/visitors.js');
const Brain=require(base+'simulation/visitors/brain.js'),Needs=require(base+'simulation/visitors/needs.js');
const Clean=require(base+'simulation/maintenance/cleanliness.js');
const Population=require(base+'persistence/population.js');
const point=(x,z)=>({x,z});
const near=(a,b,eps=1e-8)=>assert(Math.abs(a-b)<=eps,`${a} vs ${b}`);
const fields=['hunger','thirst','toilet','stamina','boredom','elapsed','visitTime','cooldown'];

function fixture({capacity=64,shop=false,visitSettings={},medicalOptions=false,vehicleArrivals=false}={}){
 const park=M.defaults();
 assert(M.placePaths(park,'plaza',point(16,37),point(22,37)).ok);
 assert(M.placePaths(park,'garden',point(19,37),point(19,39)).ok);
 const site=shop?M.place(park,'lemonade',16,35,0).build:null;
 park.minutes+=10;M.finishConstruction(park.builds,park.minutes);
 let open=true,seed=12345,receipts=0;
 const removed=[];
 const sim=V.create({cap:capacity,parkOpen:()=>open,cleanliness:Clean.create(M),visitSettings,medicalOptions,vehicleArrivals,
  onVisitorRemoved:g=>removed.push(g.id),onPayment:amount=>receipts+=amount,
  random:()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)});
 sim.updateNetwork(park.builds);
 function parkGuests(){
  assert.equal(sim.spawnGuests(capacity),capacity);
  const node=shop?sim.shops.shops.get(M.ownerKey(site)).access.entry:M.tileKey(point(19,37));
  for(const g of sim.guests)Object.assign(g,V.center(node),{stage:'wandering',inside:true,node,target:null,
   hunger:20,thirst:25,toilet:15,stamina:90,mood:75,money:50,turnWait:100,thinkIn:100,cooldown:1});
  return sim.guests;
 }
 const tick=(dt,mode='optimized',on=true,prof=null)=>sim.tick(dt,prof,false,false,mode,0,on);
 return {sim,tick,parkGuests,removed,close(){open=false;},receipts:()=>receipts};
}

assert.equal(Brain.mode(undefined,10),'optimized');
assert.equal(Brain.mode('original',10),'original');
assert.equal(Brain.mode(undefined,undefined),'original');

{
 const original=fixture(),optimized=fixture();
 original.parkGuests();optimized.parkGuests();
 const counts={};
 const prof={recording:true,mark:()=>0,end(){},count(k,v){counts[k]=(counts[k]??0)+v;}};
 const calls=[];
 for(let i=0;i<120;i++){
  original.tick(1/60,'original');
  const previous=counts.visitorNeedsCalls??0;
  optimized.tick(1/60,'optimized',true,prof);
  if(i<12)calls.push(counts.visitorNeedsCalls-previous);
 }
 assert(Math.max(...calls)<64,'initial needs work must be staggered');
 assert(counts.visitorNeedsCalls<64*12,'routine updates must remain batched');
 const o=original.sim.guests[62],g=optimized.sim.guests[62];
 // A paused simulation has no wall-clock expiry or exposure.
 const pause=g.visitTime;
 optimized.tick(0);
 assert.equal(g.visitTime,pause);
 Needs.relieve(o,'thirst',3);Needs.relieve(g,'thirst',3);
 for(const key of fields)near(g[key],o[key]);
 assert(!Object.keys(g).includes('brain'),'transient scheduler state must stay out of saves');
 const saved=Population.capture(optimized.sim,[],M);
 assert.equal(saved.guests.length,64);
 near(Population.guest(saved.guests[62]).patient.visitTime,o.visitTime);
 optimized.tick(.07,'optimized',false);
 original.tick(.07,'original');
 assert(!g.brain,'master off restores Original');
 for(const key of fields)near(g[key],o[key]);
 optimized.tick(.12);
 original.tick(.12,'original');
 optimized.tick(.01,'original');
 original.tick(.01,'original');
 for(const key of fields)near(g[key],o[key]);
}

{
 const a=fixture({capacity:1}),b=fixture({capacity:1});
 const original=a.parkGuests()[0],g=b.parkGuests()[0];
 for(const {sim} of [a,b])sim.registerActivity({id:'testExposure',priority:1,tryStart:()=>false,
  managedStages:['testWalk','testRest'],needsProfile:guest=>guest.stage==='testRest'?'resting':'walking'});
 for(const [fixture,guest,mode] of [[a,original,'original'],[b,g,'optimized']]){
  guest.stage='testWalk';guest.thinkIn=.11;
  fixture.sim.setWeather(M.weather.types.light_rain);
  fixture.sim.groundMess.place('litter',M.tileKey(point(19,38)));
  fixture.tick(.03,mode);
  Object.assign(guest,V.center(M.tileKey(point(18,37))),{rainwearEquipped:true});
  fixture.tick(.04,mode);
  guest.stage='testRest';fixture.tick(.06,mode);
  fixture.sim.setWeather(M.weather.types.sunny);
  fixture.tick(.03,mode);
  Needs.applyEvent(guest,{moodBonus:2});
 }
 for(const key of fields)near(g[key],original[key]);
 near(g.mood,original.mood,.01);
 near(g.thinkIn,original.thinkIn);
 assert.equal(g.thought,original.thought);
}

for(const mode of ['original','optimized']){
 const f=fixture({capacity:1,shop:true,visitSettings:{arrivalGrace:0}});
 const [g]=f.parkGuests();
 Object.assign(g,{thirst:98,turnWait:0,visitTime:100,thinkIn:0});
 for(let i=0;i<90;i++)f.tick(.1,mode);
 assert.equal(f.receipts(),3);
 assert.equal(g.money,47);
 assert(g.thirst<90,mode+' thirst after purchase '+g.thirst);
 assert.equal(g.departureReason,null,'critical thirst must allow the service attempt');
 f.close();
 for(let i=0;i<400&&f.sim.guests.length;i++)f.tick(.1,mode);
 assert.deepEqual(f.removed,[g.id]);
 assert.equal(f.sim.stats().departureReasons.parkClosed,1);
}

for(const mode of ['original','optimized']){
 const f=fixture({capacity:1,visitSettings:{arrivalGrace:0,recoveryAttempts:0}});
 const [g]=f.parkGuests();
 Object.assign(g,{hunger:99,mood:95,visitTime:100,lastDepartureCheck:100});
 for(let i=0;i<149;i++)f.tick(.1,mode);
 near(g.criticalFor,14.9);
 assert.equal(g.departureReason,null);
 // The evaluation at 15 seconds is eligible only after critical duration is met.
 for(let i=0;i<55&&!g.departureReason;i++)f.tick(.1,mode);
 assert.equal(g.departureReason,'urgentNeed');
}

{
 const f=fixture({capacity:1,medicalOptions:{maxWaitMinutes:5}});
 const [g]=f.parkGuests();
 f.tick(.01);
 const incident=f.sim.medical.register(g,{source:{type:'debug'},severity:'minor'});
 assert(incident);
 const frozen=['hunger','thirst','toilet','boredom','elapsed'].map(key=>g[key]);
 const visit=g.visitTime,mood=g.mood;
 for(let i=0;i<10;i++)f.tick(.1);
 assert.deepEqual(['hunger','thirst','toilet','boredom','elapsed'].map(key=>g[key]),frozen);
 near(g.visitTime,visit+1);
 near(g.mood,mood-.35);
}


{
 const f=fixture({capacity:3}),[a,b,c]=f.parkGuests();
 let exit=false;
 f.sim.registerActivity({id:'testTerminal',priority:1,tryStart:guest=>{
  if(exit&&guest===c){b.stage='gone';a.stage='gone';}
  return false;
 }});
 f.tick(.01);exit=true;c.turnWait=0;f.tick(.01);
 assert.deepEqual(f.removed,[a.id,b.id],'cleanup handles earlier guests and preserves population order');
 assert.deepEqual(f.sim.guests.map(g=>g.id),[c.id]);
}

{
 const f=fixture(),guests=f.parkGuests();
 f.tick(.01);
 const g=guests.reduce((a,b)=>a.brain.due>b.brain.due?a:b);
 g.thinkIn=.02;
 f.tick(.03);
 assert.equal(g.thinkIn,0,'ordinary thoughts wait for the existing routine cadence');
 f.tick(.20);
 assert(g.thinkIn>0,'routine thought executes when the staggered batch is due');
 g.thinkIn=0;
 f.tick(.001);
 assert(g.thinkIn>0,'explicit immediate thought bypasses the routine gate');
}

{
 const park=M.defaults();
 assert(M.placePaths(park,'plaza',point(16,37),point(22,37)).ok);
 const graph=V.graph(park.builds);
 for(const node of graph.reachable){
  const original=graph.neighbors(node).filter(n=>graph.distance[n]>=0);
  assert.deepEqual(graph.reachableNeighbors(node),original);
  assert.equal(graph.reachableNeighbors(node),graph.reachableNeighbors(node),'reuse graph-owned neighbor record');
 }
 const f=fixture({capacity:1}),[g]=f.parkGuests();
 f.tick(.01);
 g.thinkIn=100;
 const before=g.visitTime;
 for(let i=0;i<60;i++)f.tick(1/60);
 near(g.visitTime,before+1);
}

console.log('Visitor brain: 5 Hz cadence, time weighting, event flushes, managed thoughts, purchases, recovery, closure, stable cleanup, pause, speed, live switches and saves.');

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

function fixture({capacity=64,shop=false,visitSettings={},medicalOptions=false,vehicleArrivals=false,enableEntertainment=false}={}){
 const park=M.defaults();
 assert(M.placePaths(park,'plaza',point(16,37),point(22,37)).ok);
 assert(M.placePaths(park,'garden',point(19,37),point(19,39)).ok);
 const site=shop?M.place(park,'lemonade',16,35,0).build:null;
 park.minutes+=10;M.finishConstruction(park.builds,park.minutes);
 let open=true,seed=12345,receipts=0;
 const removed=[];
 const sim=V.create({cap:capacity,parkOpen:()=>open,cleanliness:Clean.create(M),visitSettings,medicalOptions,vehicleArrivals,enableEntertainment,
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

{
 const f=fixture({capacity:120});
 const guests=f.parkGuests(),counts={},peak={};
 const prof={recording:true,mark:()=>0,end(){},
  count(k,v){counts[k]=(counts[k]??0)+v;},
  peak(k,v){peak[k]=Math.max(peak[k]??0,v);}
 };
 const initial=guests[0].thirst;
 for(let frame=0;frame<600;frame++)f.tick(1/60,'simplified',false,prof);
 assert.equal(counts.simplifiedIntelligenceUpdates,guests.length*2);
 assert(peak.simplifiedPending<=2,'scheduled work must be staggered');
 assert(peak.simplifiedMaxDelay<1/60);
 assert.equal(counts.visitorNeedsCalls,guests.length*2);
 assert(guests[0].thirst>initial);
 assert(guests.every(g=>g.brain.simple));
 assert(guests.every(g=>!Object.keys(g).includes('brain')));
 const g=guests[0],visit=g.visitTime;
 f.tick(0,'original');
 near(g.visitTime,visit);
 f.tick(.01,'optimized');
 assert(g.brain&&!g.brain.simple,'restore the selected optimized mode');
 f.tick(.01,'simplified',false);
 f.tick(.01,'original',false);
 assert(!g.brain,'restore Original with Astra off');
}

{
 const f=fixture({capacity:1,shop:true});
 const [g]=f.parkGuests(),shop=[...f.sim.shops.shops.values()][0];
 const start=M.tileKey(point(22,37)),counts={};
 const prof={recording:true,mark:()=>0,end(){},count(k,v){counts[k]=(counts[k]??0)+v;}};
 Object.assign(g,V.center(start),{node:start,stage:'headingShop',shopId:shop.id,turnWait:0,thirst:98});
 const tick=()=>f.sim.tick(1/60,prof,false,false,'simplified',5,false,true);
 const x=g.x;tick();const next=g.x;tick();
 assert.notEqual(x,next);
 assert.notEqual(next,g.x,'simplified mode uses the original movement cadence');
 for(let i=0;i<1200&&f.receipts()===0;i++)tick();
 assert(counts.simplifiedWaypointsAvoided>0,'cached hops must skip the controller');
 assert(counts.simplifiedDestinationChecks>2,'travelling guests validate on the short schedule');
 assert.equal(f.receipts(),3);
 assert.equal(g.money,47);
 for(let i=0;i<600&&g.thirst>=90;i++)tick();
 assert(g.thirst<90);
 f.close();
 for(let i=0;i<3000&&f.sim.guests.length;i++)tick();
 assert.deepEqual(f.removed,[g.id]);
 assert.equal(f.sim.stats().departureReasons.parkClosed,1);
}

{
 const f=fixture({capacity:1,medicalOptions:{maxWaitMinutes:5}});
 const [g]=f.parkGuests();
 f.tick(.1,'simplified',false);
 const before=g.thirst;
 const incident=f.sim.medical.register(g,{source:{type:'debug'},severity:'minor'});
 assert(incident,'medical response must bypass routine scheduling');
 near(g.thirst,before);
 const frozen=g.thirst;
 f.tick(.5,'simplified',false);
 near(g.thirst,frozen);
}

{
 const dry=fixture({capacity:1}),wet=fixture({capacity:1});
 const [a]=dry.parkGuests(),[b]=wet.parkGuests();
 wet.sim.setWeather(M.weather.types.light_rain);
 wet.sim.groundMess.place('litter',M.tileKey(point(19,38)));
 const mood=b.mood;
 dry.tick(.2,'simplified',false);
 wet.tick(.2,'simplified',false);
 assert.equal(b.mood,mood,'routine exposure is deferred');
 wet.sim.setWeather(M.weather.types.sunny);
 Object.assign(b,V.center(M.tileKey(point(21,37))));
 dry.tick(.2,'simplified',false);
 wet.tick(.2,'simplified',false);
 dry.tick(.1,'simplified',false);
 wet.tick(.1,'simplified',false);
 near(b.mood,a.mood);
 // Add rubbish under a stationary guest after its first sample and leave it there.
 wet.sim.groundMess.place('litter',M.tileKey(point(21,37)));
 for(let i=0;i<50;i++){
  dry.tick(.1,'simplified',false);
  wet.tick(.1,'simplified',false);
 }
 assert(b.mood<a.mood,'the next sample uses current rubbish, including changes on the same tile');
 near(a.thirst,b.thirst);
}

{
 const Exposure=require(base+'simulation/visitors/environment-exposure.js');
 const counts={profile:0,sample:0,weather:0,needs:0,thought:0,departure:0,validation:0,entertainment:0,seek:0};
 const create=Exposure.create,tickNeeds=Needs.tick,rainRate=Needs.environmentRate;
 Exposure.create=(...args)=>{
  const exposure=create(...args),update=exposure.update,brainRates=exposure.brainRates;
  exposure.update=(...args)=>{counts.sample++;return update(...args);};
  exposure.brainRates=(...args)=>{counts.sample++;return brainRates(...args);};
  return exposure;
 };
 Needs.tick=(...args)=>{counts.needs++;return tickNeeds(...args);};
 Needs.environmentRate=(...args)=>{counts.weather++;return rainRate(...args);};
 try{
  const f=fixture({capacity:1,enableEntertainment:true});
  f.sim.entertainment.active=()=>true;
  f.sim.entertainment.observe=()=>{counts.entertainment++;};
  let available=true;
  const [g]=f.parkGuests(),start=M.tileKey(point(22,37)),route=f.sim.network.next;
  Object.assign(g,V.center(start),{id:10,stage:'headingSample',node:start,target:null,turnWait:0,pace:.45});
  f.sim.setWeather(M.weather.types.light_rain);
  f.sim.registerActivity({
   id:'testScheduledSample',priority:1,headingStage:'headingSample',retryAtNode:true,
   tryStart(){counts.seek++;return false;},
   advance(guest){
    if(!available){guest.stage='wandering';return false;}
    guest.target=route[guest.node];return true;
   },
   leavesWhileHeading:true,
   publicRoute:()=>route,
   canContinue(){counts.validation++;return available;},
   needsProfile(){counts.profile++;return 'walking';},
   thought(){counts.thought++;return 'excited';},
   departureService(){counts.departure++;return null;}
  });
  const run=frames=>{for(let i=0;i<frames;i++)f.tick(1/60,'simplified',false);};
  const thirst=g.thirst;
  run(288);
  assert.notEqual(g.x,V.center(start).x,'movement continues between updates');
  assert(counts.validation>=8,'destination validations continue independently');
  for(const key of ['profile','sample','weather','needs','thought','departure','entertainment','seek'])
   assert.equal(counts[key],0,key+' ran before the first scheduled update');
  assert.equal(g.thirst,thirst);
  run(3);
  for(const key of ['profile','sample','weather','needs','thought','departure','entertainment'])
   assert.equal(counts[key],1,key+' should run once when due');
  assert(g.thirst>thirst,'one sample integrates simulation time since the previous update');
  run(60);
  for(const key of ['profile','sample','weather','needs','thought','departure','entertainment'])
   assert.equal(counts[key],1,key+' ran between scheduled updates');
  available=false;
  g.pace=5;
  run(120);
  assert.equal(g.stage,'wandering','validation redirects the visitor at a safe waypoint');
  assert(counts.seek>0,'the invalid destination triggers a replacement decision');
  assert.equal(counts.needs,1,'route invalidation does not trigger unscheduled needs');
 }finally{
  Exposure.create=create;Needs.tick=tickNeeds;Needs.environmentRate=rainRate;
 }
}

{
 const park=M.defaults();
 assert(M.place(park,'carousel',14,24).ok);
 assert(M.placeQueue(park,point(14,28),point(14,32)).ok);
 assert(M.placeQueue(park,point(14,32),point(18,32)).ok);
 assert(M.placePaths(park,'plaza',point(19,32),point(19,39)).ok);
 assert(M.placePaths(park,"plaza",point(17,28),point(19,28)).ok);
 assert(M.placePaths(park,"plaza",point(19,29),point(19,31)).ok);
 const rideKey='14:24';
 park.minutes+=10;M.finishConstruction(park.builds,park.minutes);
 let paid=0;
 const sim=V.create({cap:3,random:()=>.75,onPayment:n=>paid+=n});
 sim.updateNetwork(park.builds);
 const ride=sim.rides.rides.get(rideKey);
 assert(ride.ready);
 sim.spawnGuests(3);
 for(const g of sim.guests)Object.assign(g,V.center(ride.entryKey),{
  stage:'headingRide',inside:true,rideId:rideKey,node:ride.entryKey,target:null,turnWait:0,money:50
 });
 const guest=sim.guests[0];
 const tick=()=>sim.tick(.1,null,false,false,'simplified',0,false);
 tick();
 assert.equal(ride.queue[0],guest,'original queue keeps admission order');
 const patience=require(base+'simulation/visitors/queue-patience.js');
 const waiter={stage:'queue',brain:{simple:true},rideQueueTolerance:8,rideQueueSeconds:7.5,rideQueueNextCheck:8};
 assert.equal(patience.tick(waiter,.5,()=>1),false);
 near(waiter.rideQueueNextCheck,9);
 for(let i=0;i<900&&!guest.ridesTaken;i++)tick();
 assert(guest.ridesTaken>0);
 assert(paid>0);
 assert(!ride.riders.includes(guest),'provider returns the rider to the public path');
}

console.log('Visitor brain: 5 Hz cadence, time weighting, event flushes, managed thoughts, purchases, recovery, closure, stable cleanup, pause, speed, live switches, saves and simplified scheduling.');

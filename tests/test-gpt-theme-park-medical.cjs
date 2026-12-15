'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const V=require(root+'simulation/visitors/visitors.js');
const Staff=require(root+'simulation/staff/staff.js');
const Medical=require(root+'simulation/medical/incidents.js');
const Definitions=require(root+'simulation/medical/definitions.js');
const Search=require(root+'simulation/staff/requested-jobs.js');

const key=(x,z)=>M.tileKey({x,z});
const place=(person,node)=>Object.assign(person,V.center(node),{node,target:null});
const patient=(id,node)=>place({id,inside:true,stage:'wandering'},node);
const path=(park,x,z,toX,toZ)=>assert(M.placePaths(park,'plaza',{x,z},{x:toX,z:toZ}).ok);
const finishBuildings=park=>{park.minutes=Math.max(park.minutes,...park.builds.map(b=>b.completesAt??0));M.finishConstruction(park.builds,park.minutes)};
function setup({ids=['medic_mina'],medicalOptions={},securityOptions,park=M.defaults(),existing=false,observeRequests}={}){
 let open=true;
 if(!existing){
  path(park,19,29,19,39);
  path(park,16,37,22,37);
  park.staff=ids.map(id=>({id}));
 }
 const sim=V.create({random:()=>.4,park,parkOpen:()=>open,medicalOptions,securityOptions,cap:0});
 sim.updateNetwork(park.builds);
 const provider=sim.medical.provider;
 const crew=Staff.create(park,()=>.5,{jobProviders:[observeRequests?{...provider,requests(...args){observeRequests();return provider.requests(...args)}}:provider]});
 crew.sync(park.builds,sim.network);
 function add(x,z){
  assert.equal(sim.spawnGuests(1,sim.guests.length+1),1);
  const guest=sim.guests.at(-1);
  Object.assign(guest,{inside:true,stage:'wandering',external:null});
  return place(guest,key(x,z));
 }
 function tick(dt=.1,needs=0,movement=0){
  dt*=park.speed;
  if(!dt)return;
  sim.tick(dt,null,true,false,needs,movement);
  crew.tick(dt);
  park.minutes+=dt;
 }
 function until(predicate,limit=600){
  for(let i=0;i<limit&&!predicate();i++)tick();
  assert(predicate(),'Expected transition before simulation deadline');
 }
 return {park,sim,crew,add,tick,until,close:()=>{open=false}};
}

assert.deepEqual(Definitions.risks,{thrill:.005,gentle:.0005,children:.00025,scenic:.0001});
for(const [category,risk] of Object.entries(Definitions.risks))assert.equal(Definitions.risk({catalogueGroup:category}),risk);
assert.equal(Definitions.risk({catalogueGroup:'thrill',capabilities:{injuryRisk:0}}),0);
assert.equal(Definitions.risk({catalogueGroup:'scenic',capabilities:{injuryRisk:.2}}),.2);
assert.equal(Definitions.severities.critical.requiredStaff,2);
assert.deepEqual(Object.values(Definitions.severities).map(s=>s.weight),[90,9,1]);
const graph=setup().sim.network;
function sample(category){
 const service=Medical.create({network:()=>graph,release:guest=>{guest.stage='wandering'},seed:70});
 const ride={build:{id:'fixture'}},asset={catalogueGroup:category};
 const before=service.snapshot();
 for(let i=1;i<=100;i++)assert.equal(service.rideCompleted(patient(i,key(19,37)),ride,asset),null);
 assert.equal(service.statistics().checks,0);assert.equal(service.snapshot().rng,before.rng);
 for(let i=1;i<=10_000;i++){
  const incident=service.rideCompleted({...patient(i,key(19,37)),spawnTraits:{'injury-prone':true}},ride,asset);
  if(incident){assert(Object.hasOwn(Definitions.severities,incident.severity));service.cancel(incident.id);}
 }
 assert.equal(service.statistics().checks,10_000);
 assert(service.recent().length<=64);
 for(const severity of ['major','critical']){
  const incident=service.register(patient(0,key(19,37)),{source:{type:'fixture'},severity});
  assert.equal(incident.severity,severity);
  service.cancel(incident.id);
 }
 return service.snapshot();
}
const thrill=sample('thrill'),gentle=sample('gentle');
assert.deepEqual(thrill,sample('thrill'));
assert(thrill.unmet>=30&&thrill.unmet<=70);
assert(gentle.unmet>=1&&gentle.unmet<thrill.unmet);

const recruitmentPark=M.defaults();
path(recruitmentPark,19,37,19,39);
path(recruitmentPark,16,37,22,37);
const recruits=setup({park:recruitmentPark,existing:true});
const centre=M.place(recruits.park,'recruitment',16,34).build;
assert(centre);
finishBuildings(recruits.park);
recruits.sim.updateNetwork(recruits.park.builds);
recruits.crew.sync(recruits.park.builds,recruits.sim.network);
assert.deepEqual(M.staffApplicants('medic').map(([,a])=>a.stars),[1,2,3,4,5]);
let wage=0;
for(const [id,applicant] of M.staffApplicants('medic')){
 const cash=recruits.park.cash;
 const hired=recruits.crew.hire(centre,id);
 assert(hired.ok,hired.reason);
 assert.equal(hired.worker.stars,applicant.stars);
 assert.equal(recruits.park.cash,cash-applicant.cost);
 wage+=M.staffDailyWage(id);
}
assert.equal(recruits.crew.payrollInfo().daily,wage);

// The farther worker reaches the patient sooner. A disconnected worker is ineligible.
const target={entry:key(19,37),routeCache:{}};
const near=place({speed:1},key(19,36)),far=place({speed:3},key(19,35));
const disconnected=place({speed:100},key(20,36));
const select=()=>Search.fastest(graph,target,[disconnected,near,far],100,w=>w.speed,V.center,M.TILE);
assert.equal(select().worker,far);
const cache=target.routeCache.search;
assert.equal(select().worker,far);
assert.equal(target.routeCache.search,cache);

// Real dispatcher and ordinary movement integration: an emergency approach
// moves exactly twice the stamina-adjusted distance on an unobstructed segment.
let requestPasses=0;
const response=setup({observeRequests:()=>requestPasses++});response.park.speed=1;
// An idle provider performs no request searches, even across regular dispatch passes.
for(let i=0;i<11;i++)response.tick(.1);
assert.equal(requestPasses,0);
const responding= response.crew.workers[0];
place(responding,key(19,31));responding.stamina=100;responding.hunger=0;responding.thirst=0;responding.toilet=0;responding.welfareCheck=100;
const call=response.sim.triggerMedical(response.add(19,37));assert(call);
const start={x:responding.x,z:responding.z},basePace=Staff.walkingPace(responding);
response.tick(.1);
assert.equal(responding.job?.provider.id,'medical-response');
assert(Math.abs(Math.hypot(responding.x-start.x,responding.z-start.z)-basePace*.2)<1e-7);
assert.equal(call.progress,0);
assert.equal(requestPasses,1,'new case must wake the medical provider');
for(let i=0;i<10;i++)response.tick(.1);
assert.equal(requestPasses,1,'fully assigned case needs no dispatch polling');

const s=setup({ids:['medic_mina','medic_nadia']});
const p1=s.add(19,35),p2=s.add(19,37);
const [w1,w2]=s.crew.workers;
place(w1,p1.node);place(w2,p2.node);
const i1=s.sim.triggerMedical(p1),i2=s.sim.triggerMedical(p2);
assert(i1&&i2);
assert.equal(s.sim.triggerMedical(p1),null);
assert.equal(s.sim.facilities.admit('missing',p1),false);
s.until(()=>s.sim.medical.statistics().treating===2);
assert.equal(i1.job.worker,w1);assert.equal(i2.job.worker,w2);
assert.equal(i1.status,'treating');
const startX=p1.x,startZ=p1.z;
const before=Object.fromEntries(['hunger','thirst','toilet','boredom','elapsed','stamina','mood'].map(k=>[k,p1[k]]));
p1.departureReason='fixture';
s.park.speed=0;
const frozen=i1.progress;
s.tick(10,10,15);assert.equal(i1.progress,frozen);
s.park.speed=4;
for(let i=0;i<20;i++)s.tick(.05,10,15);
assert(Math.abs(i1.progress-frozen-4)<1e-8);
for(const k of ['hunger','thirst','toilet','boredom','elapsed'])assert.equal(p1[k],before[k],k+' must freeze during medical care');
assert(p1.stamina<before.stamina);assert(p1.mood<before.mood);assert.equal(p1.x,startX);assert.equal(p1.z,startZ);
assert.equal(p1.stage,Medical.stage);
assert(i2.progress>i1.progress);

const saved=M.normalize(JSON.parse(JSON.stringify(s.park)));
assert.equal(saved.medical.active.length,2);
const loaded=setup({park:saved,existing:true,securityOptions:{random:()=>.4}});
assert.deepEqual(loaded.sim.guests.map(g=>g.id),[p1.id,p2.id]);
assert.equal(loaded.sim.medical.statistics().assigned,0);
assert.equal(loaded.park.medical.active[0].progress,i1.progress);
loaded.until(()=>loaded.sim.medical.statistics().resolved===2);
assert(loaded.sim.guests.every(g=>g.stage!==Medical.stage));
assert.equal(loaded.park.medical.active.length,0);
for(let i=0;i<300;i++)loaded.tick();
assert.equal(M.normalize(M.defaults()).medical,undefined);

// Dismissal releases the exclusive claim but keeps partial treatment.
s.park.speed=1;
s.crew.dismiss(w1);
assert.equal(i1.job,null);
assert(i1.progress>0);
s.until(()=>i1.status==='resolved');
assert.equal(s.sim.medical.statistics().resolved,2);

// A critical welfare need interrupts treatment through the ordinary lounge.
const welfare=setup();
const lounge=M.place(welfare.park,'staff_lounge',21,34).build;
assert(lounge);finishBuildings(welfare.park);
welfare.sim.updateNetwork(welfare.park.builds);
welfare.crew.sync(welfare.park.builds,welfare.sim.network);
const guest=welfare.add(19,37),worker=welfare.crew.workers[0];
place(worker,guest.node);
const interrupted=welfare.sim.triggerMedical(guest);
welfare.until(()=>interrupted.progress>0);
worker.stamina=0;worker.welfareCheck=0;
const progress=interrupted.progress;
welfare.until(()=>!!worker.rest);
assert.equal(interrupted.job,null);
assert.equal(interrupted.progress,progress);
welfare.until(()=>interrupted.status==='resolved',2000);

// Loss of funding frees the medic without discarding already delivered care.
const funding=setup();
const fundedGuest=funding.add(19,37);
place(funding.crew.workers[0],fundedGuest.node);
const fundedCase=funding.sim.triggerMedical(fundedGuest);
funding.until(()=>fundedCase.progress>0);
funding.park.cash=0;
funding.park.payroll.credit=0;
const credited=fundedCase.progress;
funding.tick();
assert(funding.crew.payrollInfo().suspended);
assert.equal(fundedCase.job,null);
assert.equal(fundedCase.progress,credited);
funding.park.cash=1000;
funding.until(()=>fundedCase.status==='resolved');

const moving=setup({ids:[]});
const movingGuest=moving.add(19,37);
movingGuest.target=key(19,36);
assert(moving.sim.triggerMedical(movingGuest)?.pending);
moving.until(()=>moving.sim.medical.statistics().waiting===1);
assert.equal(movingGuest.node,key(19,36));
assert.equal(movingGuest.target,null);

const noMedic=setup({ids:[],medicalOptions:{maxWaitMinutes:2}});
const timeout=noMedic.sim.triggerMedical(noMedic.add(19,35));
noMedic.until(()=>timeout.status==='unmet');
assert.equal(noMedic.sim.medical.recent().at(-1).reason,'timeout');
assert.notEqual(timeout.guest.stage,Medical.stage);

const blocked=setup(),isolated=blocked.add(19,34),lost=blocked.sim.triggerMedical(isolated);
blocked.park.builds=blocked.park.builds.filter(b=>!(b.x===19&&b.z===35));
blocked.sim.updateNetwork(blocked.park.builds);
blocked.crew.sync(blocked.park.builds,blocked.sim.network);
blocked.tick();
assert.equal(lost.status,'unmet');
assert.equal(blocked.sim.medical.recent().at(-1).reason,'path-unavailable');
assert.notEqual(isolated.stage,Medical.stage);

const closure=setup(),closingCase=closure.sim.triggerMedical(closure.add(19,37));
closure.close();closure.tick();
assert.equal(closingCase.status,'unmet');
assert.equal(closingCase.guest.departureReason,'parkClosed');

// Actual shared discharge emits once per passenger after returning to paving.
function rideRun(medicalOptions,marked=true){
 const ridePark=M.defaults();
 const carousel=M.place(ridePark,'carousel',14,24).build;
 assert(M.placeQueue(ridePark,{x:14,z:28},{x:14,z:32}).ok);
 assert(M.placeQueue(ridePark,{x:14,z:32},{x:18,z:32}).ok);
 path(ridePark,19,28,19,39);
 path(ridePark,17,28,19,28);
 finishBuildings(ridePark);
 let randomCalls=0;
 const sim=V.create({random:()=>{randomCalls++;return .4;},cap:0,medicalOptions});
 sim.updateNetwork(ridePark.builds);
 const ride=sim.rides.rides.get(M.ownerKey(carousel));
 const riders=[1,2].map(id=>({...patient(id,ride.entryKey),spawnTraits:marked?{'injury-prone':true}:{},pace:2,money:50,walk:0,age:25,mood:75,boredom:20,hunger:20,thirst:20,toilet:20,stamina:95}));
 let paid=0;
 for(const g of riders){
  assert(sim.rides.join(g,ride,value=>{paid+=value}));
  sim.rides.tick(1,value=>{paid+=value});
 }
 for(let i=0;i<1200;i++)sim.rides.tick(.1,value=>{paid+=value});
 assert(riders.every(g=>g.node===ride.exitKey&&g.ridesTaken===1));
 return {sim,riders,randomCalls,paid};
}
const ordinary=rideRun(false),safe=rideRun({riskModifier:()=>0}),forced=rideRun({riskModifier:()=>100000}),unmarked=rideRun({riskModifier:()=>100000},false);
assert.equal(unmarked.sim.medical.statistics().checks,0);assert.equal(unmarked.sim.medical.statistics().active,0);assert(unmarked.riders.every(g=>g.stage!==Medical.stage));
assert.equal(ordinary.randomCalls,safe.randomCalls);
assert.equal(safe.randomCalls,forced.randomCalls);
assert.equal(ordinary.paid,forced.paid);
assert.equal(safe.sim.medical.statistics().checks,2);
assert.equal(safe.sim.medical.statistics().active,0);
assert.equal(forced.sim.medical.statistics().checks,2);
assert.equal(forced.sim.medical.statistics().active,2);
assert(forced.riders.every(g=>g.stage===Medical.stage));
console.log('MED-01 medical RNG, risk, dispatch, recruitment, treatment, interruption, fallback, timing and persistence passed.');

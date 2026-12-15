'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const V=require(root+'simulation/visitors/visitors.js');
const Staff=require(root+'simulation/staff/staff.js');
const Security=require(root+'simulation/security/incidents.js');
const Definitions=require(root+'simulation/security/definitions.js');
const Coverage=require(root+'simulation/security/coverage.js');
const Traits=require(root+'simulation/visitors/spawn-traits.js');

const key=(z,x=19)=>M.tileKey({x,z});
const park=M.defaults();
const recruitment=M.place(park,'recruitment',16,34).build;
assert(recruitment);
assert(M.placePaths(park,'plaza',{x:19,z:37},{x:19,z:39}).ok);
assert(M.placePaths(park,'plaza',{x:19,z:30},{x:19,z:32}).ok);
assert(M.placePaths(park,'plaza',{x:22,z:30},{x:22,z:37}).ok);
assert(M.placePaths(park,'plaza',{x:16,z:37},{x:22,z:37}).ok);
assert(M.placePaths(park,'plaza',{x:19,z:30},{x:22,z:30}).ok);
park.minutes=recruitment.completesAt;
M.finishConstruction(park.builds,park.minutes);
const net=V.graph(park.builds);
assert(net.distance[key(31)]>=0);
const visitor=(id,node=key(31))=>({
 id,node,target:null,inside:true,stage:'wandering',visitTime:0,mood:75,boredom:20,
 hunger:20,thirst:20,toilet:20,stamina:95,...V.center(node)
});
const place=(worker,node)=>Object.assign(worker,V.center(node),{node,target:null});
const stars=M.staffApplicants('security').map(([,applicant])=>applicant.stars);
assert.deepEqual(stars,[1,2,3,4,5]);
assert(Definitions.intervention(3,1)>Definitions.intervention(3,5));
assert.equal(Definitions.intervention(1,5),5);

function seeded(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
}
function rate(withGuard){
 let visitors=[];const sim=Security.create(M,{random:seeded(167),getVisitors:()=>visitors});
 sim.sync(net);
 if(withGuard)sim.coverage.updateGuard({id:'staff:guard',roleId:'security',node:key(31)});
 const cohorts=20,size=2500;
 for(let batch=0;batch<cohorts;batch++){
  visitors=Array.from({length:size},(_,i)=>visitor(batch*size+i));
  for(const guest of visitors){Traits.inject(guest);sim.init(guest);}
  for(let minute=0;minute<360;minute+=.5){
   sim.advance(.5,true);
   for(const guest of visitors){
    guest.visitTime=minute;
    if(guest.visitTime>=guest.securityCheckAt)sim.observe(guest);
   }
  }
  for(const guest of visitors)sim.removeGuest(guest);
 }
 return sim.statistics().created/(cohorts*size)*1000;
}
const unguarded=rate(false),guarded=rate(true);
assert(unguarded>=1&&unguarded<=7,`no-guard trial: ${unguarded} per thousand`);
assert(guarded<unguarded*.35,`guarded trial: ${guarded} per thousand`);
const coverage=Coverage.create(M,Definitions.policy);
const source={roleId:'security',node:key(20)};
coverage.updateGuard(source);
coverage.updateGuard({...source});
for(const [z,expected] of [[25,.8],[26,.5],[30,.5],[31,.2],[35,.2],[36,0]]){
 assert(Math.abs(coverage.query(key(z)).deterrence-expected)<1e-9);
}
assert.equal(coverage.query(key(25)).detected,true);
assert.equal(coverage.query(key(26)).detected,false);
let powered=false;
coverage.registerCategory({id:'fixture',operational:()=>powered,capacity:()=>1,
 query(_x,_z,out,capacity){assert.equal(capacity,1);out.detection=true;out.deterrence=.5;}});
powered=true;
assert(Math.abs(coverage.query(key(20)).deterrence-.9)<1e-9);

const offender=visitor(1),witness=visitor(2,key(30));
const sim=Security.create(M,{random:()=>0,settings:{cooldownMinutes:0,guardBands:[0,0,0]},getVisitors:()=>[offender,witness]});
sim.sync(net);
const incident=sim.report('disruption',offender);
assert(incident);
assert.equal(sim.report('disruption',offender),null);
assert.equal(witness.mood,74.5);
assert.equal(witness.experiences[0].kind,'securityIncident');
assert.equal(witness.securityDiscomfort,5);
assert.equal(sim.statistics().detected,0);
sim.advance(3,true);
assert.equal(sim.statistics().incidents[0].detectedBy,'visitor-report');
assert.equal(sim.statistics().warnings,0,'reports can remain unresolved without employees');

const provider=sim.createProvider(guest=>{guest.departureReason='securityExpulsion';});
const crew=Staff.create(park,()=>.5,{jobProviders:[provider],securityCoverage:sim.coverage});
crew.sync(park.builds,net);
const trainee=crew.hire(recruitment,'security_ava').worker;
const senior=crew.hire(recruitment,'security_mei').worker;
assert(trainee&&senior);
place(trainee,key(31));
place(senior,key(30));
assert(crew.setPatrol(trainee,[key(31),key(32)]));
const step=()=>{
 sim.advance(.1,true);
 park.minutes+=.1;
 crew.tick(.1);
};
function until(predicate,limit=300){
 for(let i=0;i<limit&&!predicate();i++)step();
 assert(predicate(),'expected security lifecycle state');
}
until(()=>trainee.job?.phase==='work');
assert(!senior.job);
assert.equal(sim.statistics().incidents[0].guardId,trainee.id);
const before=park.cash;
park.cash=0;
park.payroll.credit=.1;
until(()=>crew.payrollInfo().suspended,1000);
assert(!trainee.job&&!senior.job);
assert.equal(sim.statistics().warnings,0);
assert.equal(sim.statistics().incidents[0].guardId,null);
assert.equal(sim.coverage.query(key(31)).detected,false);

park.cash=before;
until(()=>trainee.job||senior.job);
if(trainee.job)assert(crew.dismiss(trainee));
else assert(crew.dismiss(senior));
until(()=>sim.statistics().warnings===1,600);
assert.equal(offender.securityWarnings,1);
assert.equal(offender.experiences[0].kind,'securityWarning');
assert(!offender.departureReason);
assert.deepEqual(witness.experiences.map(memory=>memory.kind),['securityIncident']);
assert(sim.report('disruption',offender));
until(()=>sim.statistics().expulsions===1,600);
assert.equal(offender.departureReason,'securityExpulsion');
assert.equal(offender.experiences[0].kind,'securityExpulsion');
assert(Object.isFrozen(sim.statistics().recent));
assert(crew.payrollInfo().daily>0);
sim.updateComfort(witness);
assert.equal(witness.securityDiscomfort,0);

const legacy=M.normalize({version:2,minutes:0,speed:1,cash:100,builds:[]});
assert(legacy);
const restored=M.normalize(structuredClone(park));
assert(restored.staff.some(record=>record.id.startsWith('security_')));
assert.equal(restored.securityIncidents,undefined);
const reloaded=Security.create(M);
assert.equal(reloaded.statistics().created,0);
// Moving target interception uses a public route and pauses the guest at a reached node.
const patrolPark=M.defaults();
assert(M.placePaths(patrolPark,'plaza',{x:16,z:37},{x:23,z:37}).ok);
assert(M.placePaths(patrolPark,'plaza',{x:19,z:38},{x:19,z:39}).ok);
const lounge=M.place(patrolPark,'staff_lounge',21,34).build;
assert(lounge);
patrolPark.minutes=lounge.completesAt;
M.finishConstruction(patrolPark.builds,patrolPark.minutes);
patrolPark.staff=[{id:'security_mei'}];
const visitors=V.create({random:()=>.4,cap:1,park:patrolPark,securityOptions:{
 random:()=>.2,settings:{guardBands:[0,0,0],misconductChance:0}
}});
visitors.updateNetwork(patrolPark.builds);
const patrol=Staff.create(patrolPark,()=>.5,{jobProviders:[visitors.securityResponse],securityCoverage:visitors.securityIncidents.coverage});
patrol.sync(patrolPark.builds,visitors.network);
const guard=patrol.workers[0];
place(guard,key(37,20));
visitors.securityIncidents.coverage.updateGuard(guard);
assert.equal(visitors.spawnGuests(1),1);
const moving=visitors.guests[0];
Object.assign(moving,visitor(moving.id,key(37)),{target:key(37,20),previous:key(38)});
assert(visitors.securityIncidents.report('disruption',moving));
function runPatrol(predicate,limit=400){
 for(let i=0;i<limit&&!predicate();i++){
  visitors.tick(.1);patrol.tick(.1);patrolPark.minutes+=.1;
 }
 assert(predicate(),'expected moving target or welfare transition');
}
runPatrol(()=>guard.job?.phase==='work');
assert.equal(moving.target,null);
assert.equal(moving.node,key(37,20));
guard.stamina=0;
guard.welfareCheck=0;
runPatrol(()=>!!guard.rest);
assert(!guard.job);
assert.equal(visitors.securityIncidents.statistics().incidents[0].guardId,null);
assert.equal(visitors.securityIncidents.coverage.query(guard.node).detected,false);
assert.equal(patrol.loungeInfo(lounge).reserved,1);

const unstaffed=Security.create(M,{random:()=>0,settings:{incidentMinutes:3}});
unstaffed.sync(net);
const litterer=visitor(30);
unstaffed.init(litterer);
let placed=0;
assert(unstaffed.report('deliberate-litter',litterer,{litter:()=>{placed++;return true;}}));
assert.equal(placed,1);
unstaffed.advance(4,true);
assert.equal(unstaffed.statistics().recent[0].outcome,'expired');
assert.equal(unstaffed.statistics().expulsions,0);

// Only departing visitors leave the FIFO. A seated family member finishes the live cycle.
const ridePark=M.defaults();
const carousel=M.place(ridePark,'carousel',14,24).build;
const point=(x,z)=>({x,z});
assert(M.placeQueue(ridePark,point(14,28),point(14,32)).ok);
assert(M.placeQueue(ridePark,point(14,32),point(18,32)).ok);
assert(M.placePaths(ridePark,'plaza',point(19,28),point(19,39)).ok);
assert(M.placePaths(ridePark,'plaza',point(17,28),point(19,28)).ok);
ridePark.minutes=carousel.completesAt;
M.finishConstruction(ridePark.builds,ridePark.minutes);
const rideVisitors=V.create({random:()=>.4,cap:0});
rideVisitors.updateNetwork(ridePark.builds);
const rides=rideVisitors.rides;
const ride=rides.rides.get(M.ownerKey(carousel));
const guests=Array.from({length:4},(_,i)=>({...visitor(50+i),pace:2,money:50,walk:0,elapsed:0}));
const [first,offence,next,seated]=guests;
for(const guest of [first,offence,next]){
 assert(rides.join(guest,ride));
 rides.tick(1,()=>assert.fail('Guests are still approaching the platform'));
}
offence.departureReason='securityExpulsion';
Object.assign(seated,{stage:'riding',seat:0,departureReason:'securityFamilyDeparture'});
ride.riders.push(seated);
ride.phase='running';
rides.tick(.1,()=>assert.fail('No fare during an in-progress cycle'));
assert.deepEqual(ride.queue,[first,next]);
assert(ride.exiting.includes(offence));
assert(ride.riders.includes(seated));
for(let i=0;i<300&&seated.stage==='riding';i++)rides.tick(.1,()=>{});
assert.equal(seated.node,ride.exitKey);
assert.equal(offence.node,ride.entryKey);
assert.equal(offence.money,50);
assert.equal(offence.experiences,undefined);
console.log(`SEC-01 seeded incidents per 1,000: ${unguarded.toFixed(2)} unguarded, ${guarded.toFixed(2)} guarded. Coverage, claims, payroll interruption, warnings, expulsions and saves passed.`);

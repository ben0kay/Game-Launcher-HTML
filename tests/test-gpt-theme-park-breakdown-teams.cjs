'use strict';

const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const Staff=require('../games/gpt-theme-park/simulation/staff/staff.js');
const {breakdownSeverities}=require('../games/gpt-theme-park/simulation/maintenance/condition.js');
const point=(x,z)=>({x,z}),mechanics=['maya','lucas','sam'];
const active=crew=>crew.workers.filter(worker=>worker.job?.provider.id==='ride-repair');
const near=(actual,expected)=>assert(Math.abs(actual-expected)<1e-8,actual+' vs '+expected);

function fixture(count){
 const park=M.defaults(),build=M.place(park,'carousel',14,24).build;
 assert(M.placeQueue(park,point(14,28),point(14,32)).ok);
 assert(M.placeQueue(park,point(14,32),point(18,32)).ok);
 assert(M.placePaths(park,'plaza',point(19,28),point(19,39)).ok);
 assert(M.placePaths(park,'plaza',point(17,28),point(19,28)).ok);
 park.minutes=build.completesAt;
 M.finishConstruction(park.builds,park.minutes);
 M.finance.enable(park);
 park.staff=mechanics.slice(0,count).map(id=>({id}));
 return {park,build};
}
function runtime(park,build){
 const sim=V.create(),crew=Staff.create(park,()=>.5);
 sim.updateNetwork(park.builds);
 const ride=sim.rides.rides.get(M.ownerKey(build));
 assert(ride.ready);
 crew.sync(park.builds,sim.network,sim.rides.rides);
 crew.workers.forEach(worker=>Object.assign(worker,V.center(ride.entryKey),{node:ride.entryKey,target:null}));
 return {crew,ride,sim};
}
function restore(park){
 const saved=M.normalize(structuredClone(park));
 assert(saved);
 return {park:saved,build:saved.builds.find(build=>build.id==='carousel')};
}
function until(crew,condition){
 for(let i=0;i<1200&&!condition();i++)crew.tick(.1);
 assert(condition(),'expected repair state');
}
function natural(park,build,draw){
 build.condition=95;build.wearMultiplier=1;
 const draws=[0,draw];
 M.tickWear([build],1,()=>{assert(draws.length,'unexpected additional breakdown roll');return draws.shift();},null,null,park);
 assert.equal(draws.length,0);
 const incident=build.breakdownIncident;
 M.tickWear([build],1,()=>{throw Error('rolled an active incident again');},null,null,park);
 assert.equal(build.breakdownIncident,incident);
 return incident;
}

for(const [draw,severity,count,multiplier] of [[.699,'breakdown',1,1],[.70,'major_breakdown',2,2],[.949,'major_breakdown',2,2],[.95,'critical_breakdown',3,4]]){
 const ctx=fixture(0),incident=natural(ctx.park,ctx.build,draw);
 assert.equal(incident.severity,severity);
 assert.equal(breakdownSeverities[severity].mechanics,count);
 assert.equal(breakdownSeverities[severity].duration,multiplier);
 assert.deepEqual(restore(ctx.park).build.breakdownIncident,incident);
}
const short=fixture(1);
M.maintenance.setPolicy(short.park,'reactive');
natural(short.park,short.build,.8);
const shortCrew=runtime(short.park,short.build).crew;
shortCrew.tick(.5);
assert.equal(active(shortCrew).length,0,'partial crews cannot reserve a mechanic');

const major=fixture(3),majorIncident=natural(major.park,major.build,.8);
const {crew,ride,sim}=runtime(major.park,major.build);
ride.phase='running';ride.evacuating=true;
crew.tick(.5);
assert.equal(active(crew).length,2);
assert(active(crew).every(worker=>worker.job.phase==='waiting'));
assert.equal(major.build.repairWork,undefined);
assert(!M.repairBuilding(major.build,major.park));
assert(!M.finishRepair(major.build));
assert(!M.setDownReason(major.build,'breakdown',false));
ride.phase='loading';ride.evacuating=false;
until(crew,()=>active(crew).every(worker=>worker.job.phase==='work'));
assert.equal(new Set(active(crew).map(worker=>worker.x+':'+worker.z)).size,2);
const crewMinutes=active(crew).reduce((sum,worker)=>sum+Staff.repairMinutes(major.build,worker),0);
const before=major.build.repairWork??0;
crew.tick(1);
near(major.build.repairWork-before,1/crewMinutes);
const progress=major.build.repairWork;
assert(crew.dismiss(active(crew)[1]));
crew.tick(.1);
near(major.build.repairWork,progress);
until(crew,()=>crew.repairInfo(major.build).present===2);
assert.equal(major.build.breakdownIncident,majorIncident);
assert((major.build.repairWork??0)>=progress);
const beforeDisconnect=major.build.repairWork;
ride.route=null;
crew.sync(major.park.builds,sim.network,sim.rides.rides);
crew.tick(.1);
assert.equal(major.build.repairWork,beforeDisconnect);
const resumed=restore(major.park);
assert.equal(resumed.build.repairWork,beforeDisconnect);
assert.deepEqual(resumed.build.breakdownIncident,majorIncident);
const resumedCrew=runtime(resumed.park,resumed.build).crew;
M.setDownReason(resumed.build,'manual',true);
M.setDownReason(resumed.build,'hazard',true);
until(resumedCrew,()=>resumedCrew.repairInfo(resumed.build).present===2);
resumedCrew.tick(300);
assert.deepEqual(M.downReasons(resumed.build),['manual','hazard']);
assert.equal(M.condition(resumed.build),100);
assert.equal(resumed.build.maintenanceCounts.repairs,1);

const critical=fixture(3),pending=natural(critical.park,critical.build,.99);
const quote=Math.max(100,Math.ceil(M.items.carousel.cost*.1));
assert.equal(pending.quote,quote);
const notApproved=runtime(critical.park,critical.build).crew;
notApproved.tick(.5);
assert.equal(active(notApproved).length,0);
assert(!M.repairBuilding(critical.build,critical.park));
assert(M.maintenance.approveBreakdown(critical.build,critical.park,pending,false).ok);
const declined=restore(critical.park);
assert.equal(declined.build.breakdownIncident.approval,'declined');
const cash=declined.park.cash;
declined.park.cash=quote-1;
assert(!M.maintenance.approveBreakdown(declined.build,declined.park,declined.build.breakdownIncident).ok);
assert.equal(declined.park.cash,quote-1);
declined.park.cash=cash;
const request=declined.build.breakdownIncident;
assert(M.maintenance.approveBreakdown(declined.build,declined.park,request).ok);
assert(!M.maintenance.approveBreakdown(declined.build,declined.park,request).ok);
assert(!M.maintenance.approveBreakdown(declined.build,declined.park,declined.build.breakdownIncident).ok);
assert.equal(declined.park.cash,cash-quote);
assert.equal(declined.park.finance.totals.maintenance[1],quote*100);
const paid=restore(declined.park);
assert.equal(paid.build.breakdownIncident.paid,quote);
assert(!M.repairBuilding(paid.build,paid.park));
const paidCrew=runtime(paid.park,paid.build).crew;
until(paidCrew,()=>paidCrew.repairInfo(paid.build).present===3);
assert.equal(new Set(active(paidCrew).map(worker=>worker.x+':'+worker.z)).size,3);
const duration=active(paidCrew).reduce((sum,worker)=>sum+Staff.repairMinutes(paid.build,worker),0)*4/3;
const initial=paid.build.repairWork??0;
paidCrew.tick(1);
near(paid.build.repairWork-initial,1/duration);
paidCrew.tick(400);
assert.equal(M.hasBreakdown(paid.build),false);
assert.equal(paid.park.finance.totals.maintenance[1],quote*100);
assert.equal(paid.build.maintenanceMetrics.spending,quote);
console.log('Breakdown teams: severity, crew claims, safe access, shared progress, interruption, approval, finance and reload passed.');

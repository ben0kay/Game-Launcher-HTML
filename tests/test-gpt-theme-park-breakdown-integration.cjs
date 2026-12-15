'use strict';
// OPS-04K: real model, dispatcher, visitor simulation, save normalizer and finance.
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const Staff=require('../games/gpt-theme-park/simulation/staff/staff.js');
const Population=require('../games/gpt-theme-park/persistence/population.js');
const {failureHazard,breakdownSeverities}=require('../games/gpt-theme-park/simulation/maintenance/condition.js');
const point=(x,z)=>({x,z}),ids=['maya','lucas','sam'];
const seeded=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,a+' vs '+b);
function addRide(park,x){
 const build=M.place(park,'carousel',x,24).build;
 assert(build,'place ride at '+x);
 assert(M.placeQueue(park,point(x,28),point(x,32)).ok);
 assert(M.placeQueue(park,point(x,32),point(x+4,32)).ok);
 assert(M.placePaths(park,'plaza',point(x+5,28),point(x+5,39)).ok);
 assert(M.placePaths(park,'plaza',point(x+3,28),point(x+5,28)).ok);
 return build;
}
function fixture(two=false){
 const park=M.defaults(),a=addRide(park,14),b=two?addRide(park,22):null;
 if(b)assert(M.placePaths(park,'plaza',point(20,39),point(26,39)).ok,'connect second ride');
 park.minutes=Math.max(a.completesAt,b?.completesAt??0);
 M.finishConstruction(park.builds,park.minutes);M.finance.enable(park);
 M.maintenance.setPolicy(park,'reactive');park.staff=ids.map(id=>({id}));
 return {park,a,b};
}
function runtime(park){
 const random=seeded(19283),sim=V.create({park,random,cap:2000}),crew=Staff.create(park,random);
 sim.updateNetwork(park.builds,undefined,undefined,park);crew.sync(park.builds,sim.network,sim.rides.rides);
 const rides=[...sim.rides.rides.values()];assert(rides.length);assert(rides.every(r=>r.ready&&r.route),'all fixture rides connected');
 const entry=rides[0].entryKey;
 for(const worker of crew.workers)Object.assign(worker,V.center(entry),{node:entry,target:null,hidden:false});
 return {sim,crew,rides};
}
function until(crew,condition,label){
 for(let i=0;i<2400&&!condition();i++)crew.tick(.1);
 assert(condition(),label);
}
const active=(crew,b)=>crew.workers.filter(w=>w.job?.provider.id==='ride-repair'&&w.job.target.build===b);
function incident(park,b,severity){
 assert(M.setDownReason(b,'breakdown',true,park,null,severity));return b.breakdownIncident;
}
// Conditional frequency and absolute hazard are independent. Compare equal
// seeded draws at fixed conditions (not a real park's measured annual rate).
const counts={breakdown:0,major_breakdown:0,critical_breakdown:0},roll=seeded(537);
const balance=fixture(),profile=M.items.carousel.conditionProfile;
const trials=20000;
let healthy=0,neglected=0;
const hazardRoll=seeded(741);
for(let i=0;i<trials;i++){
 const draw=hazardRoll(),h=-Math.expm1(-failureHazard(profile,95)),l=-Math.expm1(-failureHazard(profile,20));
 if(draw<h)healthy++;if(draw<l)neglected++;
}
assert(healthy>0&&neglected>healthy*10);
for(let i=0;i<trials;i++){
 const b=balance.a;delete b.breakdown;delete b.breakdownIncident;delete b.repairWork;
 b.condition=95;b.wearMultiplier=1;
 const draws=[0,roll()];
 M.tickWear([b],1,()=>draws.shift(),null,null,balance.park);
 assert(b.breakdownIncident);counts[b.breakdownIncident.severity]++;
}
for(const [key,def] of Object.entries(breakdownSeverities))assert(Math.abs(counts[key]/trials-def.weight/100)<.015,key+' frequency');
console.log('OPS-04K seeded calibration '+JSON.stringify({trials,healthy,neglected,counts}));
// One major crew competes with a critical ride: no partial team or double claims.
const c=fixture(true),{park,a,b}=c;
incident(park,a,'major_breakdown');const pending=incident(park,b,'critical_breakdown');
const {crew,sim}=runtime(park);
assert(crew.engineeringInfo().work.some(row=>row.build===b&&/Approval required/.test(row.status)));
until(crew,()=>crew.repairInfo(a).present===2,'major team assembled');
assert.equal(active(crew,b).length,0);
assert(crew.protects(a)&&crew.protectsQueue(a));
const before=park.cash;assert(M.maintenance.approveBreakdown(b,park,pending).ok);assert.equal(park.cash,before-pending.quote);
crew.tick(1);assert.equal(active(crew,b).length,0,'no partial critical reservation while major team is working');
assert.equal(active(crew,a).length,2);
const progress=a.repairWork;
park.cash=0;crew.tick(10);assert(crew.payrollInfo().suspended);close(a.repairWork,progress);
assert.equal(b.repairWork,undefined);assert.equal(park.cash,0);
park.cash=100000;
until(crew,()=>crew.repairInfo(a).present===2||crew.repairInfo(b).present===3,'one full team reassembles after payroll resumes');
for(let i=0;i<12000&&(M.hasBreakdown(a)||M.hasBreakdown(b));i++){
 crew.tick(.1);
 const aa=active(crew,a).filter(w=>w.job.phase!=='exit'),bb=active(crew,b).filter(w=>w.job.phase!=='exit');
 assert(aa.length<=2&&bb.length<=3&&aa.length+bb.length<=3);
 assert.equal(new Set([...aa,...bb]).size,aa.length+bb.length);
}
assert(!M.hasBreakdown(a)&&!M.hasBreakdown(b),'both competing repairs eventually complete');
assert.equal(a.maintenanceCounts.repairs,1);assert.equal(b.maintenanceCounts.repairs,1);
assert.equal(park.finance.totals.maintenance[1],pending.quote*100);
console.log('OPS-04K competing crews, payroll interruption, protection and exact-once repairs passed');
// Paid but unstaffed critical removal: model plans removal with attached queue,
// rejects stale approvals, retains the parts expense (no silent refund).
const removed=fixture(),quote=incident(removed.park,removed.a,'critical_breakdown');
assert(M.maintenance.approveBreakdown(removed.a,removed.park,quote).ok);
const paid=removed.a.breakdownIncident,cash=removed.park.cash;
const plan=M.demolitionPlan(removed.park,[removed.a]);assert(plan.ok&&plan.removed.includes(removed.a));
removed.park.builds=plan.builds;
assert(!M.maintenance.approveBreakdown(removed.a,removed.park,paid).ok);
assert.equal(removed.park.cash,cash);assert.equal(removed.park.finance.totals.maintenance[1],quote.quote*100);
console.log('OPS-04K paid incident removal and stale approval passed');
// Build one real 2,000-admitted-visitor checkpoint. Run two matched headless
// simulation windows (same layout, RNG, population, staff and tick count).
// Timing is diagnostic only: CI scheduling is noisy and this is not GPU/FPS.
const stress=fixture(),initial=runtime(stress.park),root=initial.sim.network.roots[0];
assert.notEqual(root,undefined);
const next=M.adjacentKeys(root).find(k=>initial.sim.network.paths.has(k));
assert.notEqual(next,undefined);
assert.equal(initial.sim.spawnGuests(2000,2000),2000);
const start=V.center(root),end=V.center(next);
for(let i=0;i<initial.sim.guests.length;i++){
 const guest=initial.sim.guests[i],t=(i%101)/100;
 Object.assign(guest,{inside:true,stage:'wandering',node:root,target:next,x:start.x+(end.x-start.x)*t,z:start.z+(end.z-start.z)*t,visitTime:80});
}
const snapshot=Population.capture(initial.sim,initial.crew.workers,M);
assert.equal(snapshot.guests.length,2000);
const checkpoint=structuredClone({...stress.park,population:snapshot});
function capture(critical){
 const p=M.normalize(structuredClone(checkpoint));assert(p);
 const a=p.builds.find(b=>b.id==='carousel'),{sim,crew}=runtime(p);
 sim.restorePopulation(p.population.guests);crew.restorePopulation(p.population.staff);
 assert.equal(sim.guests.length,2000);
 if(critical){const q=incident(p,a,'critical_breakdown');assert(M.maintenance.approveBreakdown(a,p,q).ok);}
 const step=()=>{p.minutes+=.1;sim.tick(.1);crew.tick(.1)};
 for(let i=0;i<20;i++)step();
 const times=[];
 for(let i=0;i<40;i++){const t=process.hrtime.bigint();step();times.push(Number(process.hrtime.bigint()-t)/1e6);}
 times.sort((a,b)=>a-b);
 assert(sim.guests.length>0&&sim.guests.length<=2000);
 return {visitors:sim.guests.length,ticks:times.length,meanMs:+(times.reduce((a,b)=>a+b,0)/times.length).toFixed(3),p95Ms:+times[Math.ceil(times.length*.95)-1].toFixed(3),crewAssigned:crew.repairInfo(a).assigned};
}
const baseline=capture(false),critical=capture(true);
console.log('OPS-04K 2000-visitor matched headless timing '+JSON.stringify({baseline,critical}));
console.log('OPS-04K integrated breakdown verification passed.');

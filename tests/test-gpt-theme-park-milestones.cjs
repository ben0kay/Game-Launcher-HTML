'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const Statistics=require('../games/gpt-theme-park/simulation/progression/statistics.js');
const Milestones=require('../games/gpt-theme-park/simulation/progression/milestones.js');
const definitions=require('../games/gpt-theme-park/assets/progression/milestones.js');

const initial=M.defaults();
const stats=Statistics.create(initial,M.items);
const goals=Milestones.create(definitions,M,initial,stats);
const evaluate=()=>goals.evaluate().map(goal=>goal.id);

for(let i=0;i<5;i++){
 stats.gateCrossed(true);
 stats.gateCrossed(false);
}
assert.deepEqual(evaluate(),[],'lifetime admissions do not satisfy an occupancy goal');
assert.equal(stats.snapshot().lifetimeAdmissions,5);
for(let i=0;i<10;i++)stats.gateCrossed(true);
assert.deepEqual(evaluate(),['first_five_visitors','peak_visitors_10']);
assert.equal(initial.cash,M.defaults().cash+250);
assert.deepEqual(evaluate(),[]);

for(let i=0;i<10;i++)stats.gateCrossed(false);
assert.equal(stats.snapshot().visitorsInside,0);
assert.equal(stats.snapshot().peakVisitors,10);
assert.equal(goals.progress().find(goal=>goal.id==='peak_visitors_10').targets[0].best,10);
assert(goals.progress().find(goal=>goal.id==='peak_visitors_1000').future);

const gentle={available:true,kind:'ride',assetId:'ferris_wheel_legacy'};
const thrill={available:true,kind:'ride',assetId:'coaster'};
const shop={available:true,kind:'shop',assetId:'lemonade',busy:true};
stats.refreshFacilities([gentle,{...thrill,available:false},shop]);
assert.equal(stats.snapshot().operatingAssets,2);
assert.deepEqual(evaluate(),[]);
stats.refreshFacilities([thrill,shop]);
assert.deepEqual(evaluate(),[],'historical ride counts cannot be combined');
stats.refreshFacilities([gentle,thrill,shop]);
assert.deepEqual(evaluate(),['gentle_and_thrill']);
stats.refreshFacilities([shop]);
assert.equal(stats.snapshot().gentleRides,0);
assert.equal(stats.snapshot().best.operatingAssets,3);
assert(goals.progress().find(goal=>goal.id==='gentle_and_thrill').completed);

stats.guestPayment(50);
stats.guestPayment(-5);
const damaged={id:'carousel',condition:80};
const cost=M.repairCost(damaged);
assert(M.repairBuilding(damaged,initial));
assert.equal(stats.snapshot().grossSales,50);
assert.equal(stats.snapshot().operatingProfit,45-cost);

const data=new Map();
const storage={getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)};
assert(M.saveMap(storage,'Milestone park',initial).ok);
const loaded=M.savedMaps(storage)[0].park;
const resumed=Statistics.create(loaded,M.items);
const loadedGoals=Milestones.create(definitions,M,loaded,resumed);
assert.equal(resumed.snapshot().lifetimeAdmissions,15);
assert.equal(resumed.snapshot().peakVisitors,10);
assert.equal(resumed.snapshot().visitorsInside,0);
assert.equal(resumed.snapshot().operatingProfit,45-cost);
assert.deepEqual(loadedGoals.evaluate(),[]);
assert.equal(loaded.cash,initial.cash);
for(let i=0;i<1000;i++)resumed.gateCrossed(true);
assert.deepEqual(loadedGoals.evaluate(),[],'future milestones are disabled even above their targets');
assert.equal(Statistics.create(M.defaults(),M.items).snapshot().lifetimeAdmissions,0);

const park=M.defaults(),attendance=Statistics.create(park,M.items);
let open=true,sawOutsideArrival=false,sawDeparture=false;
const sim=V.create({cap:20,vehicleArrivals:true,random:()=>.45,parkOpen:()=>open,
 onGateCrossing:entered=>attendance.gateCrossed(entered)});
assert(M.placePaths(park,'garden',{x:19,z:39},{x:19,z:28}).ok);
sim.updateNetwork(park.builds);

for(let i=0;i<1000;i++){
 if(i===500)open=false;
 sim.tick(.4);
 const live=sim.stats(),cached=attendance.snapshot();
 assert.equal(cached.visitorsInside,live.inside);
 assert.equal(cached.lifetimeAdmissions,live.arrivals);
 sawOutsideArrival||=sim.guests.some(guest=>guest.stage==='arriving'&&!guest.inside);
 sawDeparture||=live.departures>0;
}
assert(sawOutsideArrival&&sawDeparture);
assert(attendance.snapshot().peakVisitors>0&&attendance.snapshot().peakVisitors<=20);
const bench=M.place(park,'bench',18,36,3).build;
assert(bench);
sim.updateNetwork(park.builds);
attendance.refreshFacilities(sim.facilities.all());
assert.equal(attendance.snapshot().operatingAssets,1);
assert(M.remove(park,bench.x,bench.z));
sim.updateNetwork(park.builds);
attendance.refreshFacilities(sim.facilities.all());
assert.equal(attendance.snapshot().operatingAssets,0);
assert.equal(attendance.snapshot().best.operatingAssets,1);

const paused=attendance.snapshot();
sim.tick(0);
assert.deepEqual(attendance.snapshot(),paused);
console.log('Milestones: gate events, accelerated time, pauses, operating status, repairs, rewards and save/load passed.');

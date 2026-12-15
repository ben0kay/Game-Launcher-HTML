'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js'),T=require('../games/gpt-theme-park/simulation/transport/transport.js');
const park=M.defaults(),I=M.infrastructure,ids=M.MAP.transportSites.filter(s=>s.type==='parking').map(s=>s.id);
park.cash=100000;
let seed=42;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const sim=T.create({park,random,limit:T.physicalLimit,arrivalDemand:{interval:20,carChance:1,coachChance:0}});
assert.equal(sim.parkingCapacity,T.physicalLimit-1);
for(const id of ids){assert(I.purchase(park,id).ok);assert.equal(sim.parkingStats(id).capacity,0)}
park.minutes+=60;assert(I.finishConstruction(park));
const expanded=ids.reduce((n,id)=>n+I.siteFor(id).stalls.filter(s=>!s.local.accessible).length,0);
assert.equal(sim.parkingCapacity,T.physicalLimit-1+expanded);
const seen=new Set();let returned=0;
for(let i=0;i<18000;i++){
 sim.tick(.1,{gate:true,unload:v=>{if(v.parking.siteId!=='starter-parking'){seen.add(v.parking.siteId);assert(v.walk.some(p=>p.y>5));assert(v.walk.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)));}return v.count},groupPresent:()=>false});
 const cars=sim.vehicles.filter(v=>v.type==='car');assert.equal(new Set(cars.map(v=>v.parking.id)).size,cars.length);
 if(cars.some(v=>v.state==='outbound'&&v.parking.siteId!=='starter-parking'))returned++;
}
assert.equal(seen.size,ids.length);assert(returned>0);
for(const id of ids){const row=sim.parkingStats(id);assert(row.passengers>0);assert.equal(row.available+row.occupied,row.capacity)}
const restored=M.normalize(park),reloaded=T.create({park:restored,limit:T.physicalLimit,arrivalDemand:{}});
assert.equal(reloaded.parkingCapacity,sim.parkingCapacity);
console.log('GATE-10: construction activation, capacity, exclusive reservations, all lot routes, bridge heights and reload passed.');

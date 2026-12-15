'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),T=require('../games/gpt-theme-park/simulation/transport/transport.js');
const p=(x,z)=>({x,z}),s=M.defaults();assert(M.placePaths(s,'plaza',p(19,28),p(20,39)).ok);
assert.equal(M.PARKING_SLOTS.length,new Set(M.PARKING_SLOTS.map(s=>s.x+':'+s.z)).size);
for(const s of M.PARKING_SLOTS){assert(Math.abs(s.x-40)>6);assert(M.FRONTAGE.driveways.every(x=>Math.abs(s.x-x)>5));assert.equal(T.carIn(s).at(-1).x,s.x);assert.equal(T.carIn(s).at(-1).z,s.z);assert.equal(T.walkCar(s).at(-1).z,81)}
for(const cap of [20,36]){
 let seed=123;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),sim=V.create({random,cap,vehicleArrivals:true});
 for(let i=0;i<300;i++)sim.tick(.1);assert.equal(sim.transport.vehicles.length,0);assert.equal(sim.guests.length,0);
 sim.updateNetwork(s.builds);let carGroups=new Set(),coachGroups=new Set(),returning=false,departing=false,parked=false;
 for(let i=0;i<10000;i++){
  sim.tick(.1);assert(sim.guests.length<=cap);assert(sim.transport.vehicles.length<=(cap===20?5:8));const occupied=new Set();
  for(const v of sim.transport.vehicles){assert([v.x,v.z,v.heading].every(Number.isFinite));if(v.slot){assert(!occupied.has(v.slot));occupied.add(v.slot)}if(v.type==='car'&&v.state==='parked')parked=true;if(v.type==='car'&&v.state==='outbound'){departing=true;assert(!sim.guests.some(g=>g.groupId===v.id))}}
  for(const g of sim.guests){
   const lower=V.profileForAge(g.age,g.mobility,1.55,()=>.5),upper=V.profileForAge(g.age,g.mobility,2.35,()=>.5);
   assert.equal(g.ageGroup,lower.ageGroup);
   assert.equal(g.scale,lower.scale);
   assert(g.pace>=lower.pace-1e-9&&g.pace<=upper.pace+1e-9,'apply final family or coach age to walking pace');
   if(g.arrivalType==='car'){carGroups.add(g.groupId);if(g.stage==='outside'&&g.returnWalk)returning=true}else if(g.arrivalType==='coach')coachGroups.add(g.groupId);if(g.inside&&g.stage!=='riding'&&g.stage!=='queue'){const k=M.tileKey({x:Math.floor(g.x/2),z:Math.floor(g.z/2)});assert(sim.network.paths.has(k))}}
 }
 assert(carGroups.size&&coachGroups.size&&returning&&departing&&parked);assert(sim.stats().arrivals>0);
}
assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);
console.log('Road arrivals: parking reservations, family return, coach groups, gate connectivity, desktop/mobile limits and saves passed.');

// Rating-driven ordinary traffic must not serialize the entire road network.
{
 const sim=T.create({random:()=>.5,limit:T.physicalLimit,arrivalDemand:{interval:20,carChance:1,coachChance:0}});
 let parallel=false,bidirectional=false;
 for(let i=0;i<3000;i++){
  sim.tick(.1,{gate:true,unload:v=>v.count,groupPresent:()=>false});
  const cars=sim.vehicles.filter(v=>v.type==='car'),moving=cars.filter(v=>v.state==='inbound'||v.state==='outbound');
  assert.equal(new Set(cars.map(v=>v.slot)).size,cars.length);
  assert(sim.vehicles.length<=T.physicalLimit);
  parallel ||= moving.length>1;
  bidirectional ||= moving.some(v=>v.state==='inbound')&&moving.some(v=>v.state==='outbound');
 }
 assert(parallel);assert(bidirectional);assert.equal(sim.stats().demand.requestedCars,15);assert.equal(sim.stats().demand.dispatchedCars,15);assert.equal(sim.stats().demand.droppedCars,0);
}

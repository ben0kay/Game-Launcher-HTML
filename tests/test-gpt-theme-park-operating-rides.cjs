'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),R=require('../games/gpt-theme-park/simulation/rides/rides.js'),F=require('../games/gpt-theme-park/rendering/path-fx.js');
const s=M.defaults(),p=(x,z)=>({x,z});
assert(M.place(s,'carousel',14,24).ok);
assert(M.placeQueue(s,p(14,28),p(14,32)).ok);assert(M.placeQueue(s,p(14,32),p(18,32)).ok);
assert(M.placePaths(s,'plaza',p(19,32),p(19,39)).ok);assert(M.placePaths(s,'plaza',p(17,28),p(19,28)).ok);assert(M.placePaths(s,'plaza',p(19,29),p(19,31)).ok);
s.minutes+=10;M.finishConstruction(s.builds,s.minutes);
let seed=123,paid=0;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const sim=V.create({random,cap:36,onPayment:n=>paid+=n});sim.updateNetwork(s.builds);
const r=sim.rides.rides.get('14:24');assert(r.ready);r.build.price=7;
let maxQueue=0,chair=false;
for(let i=0;i<4000;i++){sim.tick(.1);maxQueue=Math.max(maxQueue,r.queue.length);assert.equal(new Set(r.riders.map(g=>g.seat)).size,r.riders.length);for(let j=1;j<r.queue.length;j++)assert(r.queue[j-1].queueS-r.queue[j].queueS>=1.55-1e-7);for(const g of r.riders){const pt=R.seat(r,g.seat);assert(Math.hypot(pt.x-g.x,pt.z-g.z)<1e-7);if(g.mobility==='wheelchair'){chair=true;assert(r.def.slots[g.seat].accessible)}}}
assert(r.cycles>0);assert(paid>0);assert(maxQueue>1);assert(chair);r.build.open=false;for(let i=0;i<3000;i++)sim.tick(.1);assert.equal(r.queue.length,0);assert.equal(r.riders.length,0);
const restored=M.normalize(JSON.parse(JSON.stringify(s))).builds.find(b=>b.id==='carousel');assert.equal(restored.price,7);assert.equal(restored.open,false);
const crowded=M.normalize(structuredClone(s));
crowded.builds.find(b=>b.id==='carousel').open=true;
const waitSim=V.create({random:()=>.8,cap:2});
waitSim.updateNetwork(crowded.builds);
const busyRide=waitSim.rides.rides.get('14:24');
assert(busyRide.queueCapacity>M.queueInfo(crowded,busyRide.id).chain.length);
for(let i=0;i<60;i++)waitSim.tick(.1);
const entrance=V.center(busyRide.entryKey);
for(const [i,g] of waitSim.guests.entries()){
 Object.assign(g,entrance,{inside:true,node:busyRide.entryKey,target:null,stage:'headingRide',rideId:busyRide.id,turnWait:0,queueWait:0,mood:i?27:80});
}
busyRide.phase='running';busyRide.time=0;
// A stopped tail at the entrance reproduces the entry blockage while the ride is running.
busyRide.queue=Array.from({length:busyRide.queueCapacity},(_,i)=>({queueS:(busyRide.queueCapacity-1-i)*1.55,pace:0,walk:0}));
assert.equal(waitSim.rides.destination(waitSim.guests[0],()=>0),busyRide);
waitSim.tick(1);
assert(waitSim.guests.every(g=>g.stage==='headingRide'&&g.node===busyRide.entryKey));
for(let i=0;i<50;i++)waitSim.tick(.1);
const [disappointed,leaving]=waitSim.guests;
assert.equal(disappointed.stage,'wandering');assert(disappointed.target!==null&&disappointed.mood<=70);
assert.equal(disappointed.thought,'queueFull');assert.equal(waitSim.rides.destination(disappointed,()=>0),null);
assert(leaving.mood<18,'queue failure lowers happiness');
// Current departure policy checks periodically after arrival grace, rather than immediately at queue failure.
Object.assign(leaving,{visitTime:30,lastDepartureCheck:0,mood:10});waitSim.tick(.1);
assert.equal(leaving.stage,'leaving');assert.equal(leaving.departureReason,'unhappy');
const fx=F.create();fx.add([{id:'plaza',x:1,z:1},{id:'garden',x:1,z:2}],1000);fx.add([{id:'queue',x:2,z:2}],1100);assert.equal(fx.frame(1250).tiles.length,3);assert.equal(fx.frame(3000),null);assert.equal(M.prefs({motion:false}).pathMotion,true);
console.log('Operating rides: destinations, spacing, seats, accessibility, income, closing, save settings and shared path effects passed.');

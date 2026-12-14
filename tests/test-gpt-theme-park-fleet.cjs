'use strict';

const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const V=require(root+'simulation/visitors/visitors.js');
const Fleet=require(root+'simulation/rides/fleet.js');
const Motion=require(root+'simulation/rides/motion.js');
const point=(x,z)=>({x,z});

const park=M.defaults();
const {build}=M.place(park,'splash',14,29);
for(const [x,z] of [[15,13],[30,13],[30,22],[18,22],[18,28]]){
 const result=M.addTrack(park,build,point(x,z));
 assert(result.ok,result.reason);
}
assert(build.route.complete);
assert(M.placePaths(park,'garden',point(18,33),point(18,39)).ok);
assert(M.placePaths(park,'garden',point(15,36),point(17,36)).ok);
assert(M.placeQueue(park,point(15,33),point(15,35)).ok);
park.minutes=build.completesAt;
M.finishConstruction(park.builds,park.minutes);
let income=0;
const payment=value=>income+=value;
const sim=V.create({random:()=>.53,onPayment:payment});
sim.updateNetwork(park.builds);
const rides=sim.rides,r=rides.rides.get(M.ownerKey(build)),api=M.configuration;
const request=(id,value)=>api.request(build,id,value,sim.configuration);
assert(r.ready);
assert.equal(r.fleetPlan.count,1);
assert.equal(r.slots.length,4);
assert.equal(r.fleetPlan.dispatch,10);
assert.equal(request('fleetCount',5).ok,false);
assert(request('fleetPassengers',2).ok);
assert(request('fleetCount',2).ok);
const reservations=r.fleet.schedule;
assert(!reservations.safe(0,0),'dock departure is reserved');
assert(!reservations.safe(r.duration-.01,r.duration+.01),'return to the dock is reserved');
assert.equal(r.slots.length,2);
assert.equal(r.def.slots.length,4);

let id=0;
function queue(){
 const g={id:++id,node:r.entryKey,money:30,age:30,pace:1.2,walk:0,happiness:50};
 assert(rides.join(g,r));
 g.queueS=r.lane.length;
 return g;
}
const first=queue();
rides.tick(.1,payment);
const second=queue();
rides.tick(.1,payment);
assert.equal(first.rideCarrier,0);
assert.equal(second.rideCarrier,0);
assert.equal(r.fleet.carriers[0].state,'travelling');
const third=queue();
for(let i=0;i<400&&third.stage!=='riding';i++)rides.tick(.1,payment);
assert.equal(third.rideCarrier,1);
assert.equal(r.fleet.station.id,1);
const fourth=queue();
rides.tick(.1,payment);
assert.equal(fourth.rideCarrier,1);
assert(r.fleet.carriers.every(carrier=>carrier.state==='travelling'));
const elapsed=r.fleet.clock;
rides.tick(0,payment);
assert.equal(r.fleet.clock,elapsed);
assert.strictEqual(Motion.partPose(build,r,'boat',r.fleet.carriers[0]),Motion.partPose(build,r,'boat',r.fleet.carriers[0]));
assert.equal(income,24);

assert(request('fleetPassengers',1).pending);
assert(M.isDown(build));
assert(api.cancel(build,'fleetPassengers'));
assert(!M.isDown(build));
assert(request('fleetPassengers',1).pending);
M.setDownReason(build,'manual',true);
rides.tick(r.duration*2,payment);
sim.tick(.1);
assert.equal(r.cycles,2);
assert.equal(first.ridesTaken,1);
assert.equal(third.ridesTaken,1);
assert.equal(r.riders.length,0);
assert.equal(income,24);
assert.deepEqual(M.downReasons(build),['manual']);
assert.equal(r.slots.length,1);
assert(!build.pendingConfiguration);

M.setDownReason(build,'manual',false);
assert(request('fleetPassengers',2).ok);
const refunded=queue();
rides.tick(.1,payment);
assert.equal(refunded.money,24);
assert(request('fleetCount',1).pending);
sim.tick(.1);
assert.equal(refunded.money,30);
assert.equal(income,24);
assert.equal(r.fleetPlan.count,1);
assert.equal(r.fleet,null);
assert(request('fleetCount',2).ok);
const restored=M.normalize(JSON.parse(JSON.stringify(park))).builds.find(entry=>entry.id==='splash');
assert.deepEqual(restored.configuration,{fleetPassengers:2,fleetCount:2});
assert(!Object.hasOwn(restored,'fleet'));

// A figure-eight can conflict even when arc-length headway is ample.
const vertices=[[0,0],[20,20],[0,20],[20,0],[0,0]];
let length=0;
const points=vertices.map(([x,z],i)=>{
 if(i)length+=Math.hypot(x-vertices[i-1][0],z-vertices[i-1][1]);
 return {x,z,s:length};
});
const crossing=Fleet.compile({points,length},length,4);
assert.equal(crossing.safe(20+Math.sqrt(800),20+Math.sqrt(800)),false);
assert(crossing.safe(15,16));
assert(Fleet.compile({points,length},length,4).window>0);
const square=[[0,0],[100,0],[100,100],[0,100],[0,0]];
const longTrack={length:400,points:square.map(([x,z],i)=>({x,z,s:i*100}))};
const schedule=Fleet.compile(longTrack,400/2.7,4);
assert.equal(schedule.capacity(10,4),4);
const short=Fleet.compile({length:24,points:[[0,0],[6,0],[6,6],[0,6],[0,0]].map(([x,z],i)=>({x,z,s:i*6}))},24/2.7,4);
assert.equal(short.capacity(10,4),1);
const fleet=Fleet.create(4,schedule);
for(const time of [0,35,70,105]){
 fleet.clock=time;
 const c=Fleet.reserve(fleet,10);
 assert(c,'certified route admits each of four carriers');
 Fleet.dispatch(fleet,c);
}
assert.equal(fleet.carriers.filter(c=>c.state==='travelling').length,4);
console.log('Fleet: two live carriers, four-carrier schedule, short-route limits, cached motion, station and crossing reservations, safe drain, refund and saves passed.');

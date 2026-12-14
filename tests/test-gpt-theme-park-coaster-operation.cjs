'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const Motion=require(root+'simulation/rides/motion.js');
const Rides=require(root+'simulation/rides/rides.js');
const Geometry=require(root+'assets/models/geometry.js');
const Train=require(root+'assets/models/rides/custom-coaster-train.js');
const Station=require(root+'assets/models/rides/custom-coaster-station.js');
const Body=require(root+'assets/models/characters/body.js');
const Clothing=require(root+'assets/models/characters/clothing.js');
const Hair=require(root+'assets/models/characters/hair.js');
const Equipment=require(root+'assets/models/characters/equipment.js');
const Staff=require(root+'assets/models/characters/staff.js');

const park=M.defaults(),id='custom_coaster_station',b=M.place(park,id,15,22).build;
const pill=(positions,handle)=>positions.map(([x,z,yaw],i)=>({id:'p'+i,x,z,y:1.05,yaw:yaw*Math.PI/180,pitch:0,bank:0,...(handle?{handle}:{})}));
const pillars=pill([[54,47.7,90],[64,37.7,180],[54,27.7,-90],[39,27.7,-90],[24,27.7,-90],[14,37.7,0],[24,47.7,90]],5);
const paid=M.coaster.edit(park,b,{...b.coasterRoute,pillars,closed:true});
assert(paid.ok,paid.reason);
const circuit=Motion.compileCustomCoaster(b);
assert.equal(circuit.clearanceIssue,'');
assert.strictEqual(circuit,Motion.compileCustomCoaster(b));
for(let i=0;i<circuit.cars;i++){
 const start=circuit.pose(i,0),stop=circuit.pose(i,1);
 assert(Math.hypot(start.x-stop.x,start.y-stop.y,start.z-stop.z)<1e-7);
}
const [entrance,exit]=M.buildingPorts(b);
const outside={x:entrance.x,z:entrance.z+1};
assert(M.placePaths(park,'plaza',outside,outside).ok);
assert(M.placePaths(park,'plaza',exit,exit).ok);
assert(M.placeQueue(park,entrance,entrance).ok);
const api=Rides.create(),distance=[];
api.sync(park.builds,{distance,paths:new Set()},park);
assert(!api.available(api.rides.get(M.ownerKey(b))));
M.finishConstruction(park.builds,b.completesAt);
distance[M.tileKey(outside)]=1;
distance[M.tileKey(exit)]=1;
const net={distance,neighbors:()=>[],paths:new Set([M.tileKey(outside),M.tileKey(exit)])};
api.sync(park.builds,net,park);
const ride=api.rides.get(M.ownerKey(b));
assert(api.available(ride),ride.circuitIssue??ride.warnings.map(w=>w.label).join(', '));
assert.equal(ride.duration,circuit.duration);
assert.equal(ride.def.slots.length,12);
assert(api.beginTrackEdit(b));
assert(!api.available(ride));
api.endTrackEdit(b);
const guest={id:1,node:ride.entryKey,money:30,age:30,pace:1.2,walk:0,happiness:50};
let income=0;
const collect=fee=>income+=fee;
assert(api.join(guest,ride));
assert(!api.beginTrackEdit(b));
for(let i=0;i<120&&ride.phase!=='running';i++)api.tick(.25,collect);
assert.equal(ride.phase,'running');
assert.equal(income,9);
api.tick(ride.duration/3,collect);
assert.deepEqual(guest.rideBasis,Motion.seat(ride,guest.seat).rideBasis);
assert(guest.y>0);
api.setOpen(ride,false);
api.tick(ride.duration,collect);
assert.equal(guest.node,ride.exitKey);
assert.equal(guest.stage,'wandering');
assert.equal(guest.ridesTaken,1);
assert.equal(ride.cycles,1);
assert(!api.available(ride));
const loaded=M.normalize(JSON.parse(JSON.stringify(park)));
const restored=loaded.builds.find(b=>b.id===id);
assert.equal(Motion.compileCustomCoaster(restored).clearanceIssue,'');
assert.equal(restored.open,false);

const legacy=M.defaults(),tight=M.place(legacy,id,10,22).build;
assert(M.coaster.edit(legacy,tight,{...tight.coasterRoute,closed:true,pillars:pill([[45,47,90],[51,39,180],[45,31,-90],[31,31,-90],[17,31,-90],[9,37,0],[11,47,90]])}).ok);
assert.equal(Motion.compileCustomCoaster(tight).clearanceIssue,'','temporary adjacent-car tolerance admits the tight paid fixture');
assert(M.normalize(JSON.parse(JSON.stringify(legacy))).builds[0].coasterRoute.closed);

const config=M.configuration, runtime={idle:()=>true,configurationIssue:api.configurationIssue,
 refreshFleet:api.refreshFleet,effectiveSetting:api.effectiveFleetSetting};
assert(config.request(b,'trainCars',4,runtime).ok);
assert(config.request(b,'trainPassengers',2,runtime).ok);
assert.equal(ride.circuit.cars,4);
assert.equal(ride.capacity,8);
assert.equal(ride.physicalCapacity,16);
assert.equal(ride.slots.at(-1).car,3);
assert(config.request(b,'fleetDispatch',15,runtime).ok);
assert.equal(ride.trainPlan.dispatch,15);
assert(!config.request(b,'trainCars',5,runtime).ok);
const savedConfig=M.normalize(JSON.parse(JSON.stringify(park))).builds.find(x=>x.id===id);
assert.deepEqual(savedConfig.configuration,{trainCars:4,trainPassengers:2,fleetDispatch:15});
assert(config.request(b,'trainCars',undefined,runtime).ok);
assert(config.request(b,'trainPassengers',undefined,runtime).ok);
assert.equal(ride.circuit.cars,3);
assert.equal(ride.capacity,12);
const compose=cars=>Motion.compileCustomCoaster(b,{cars,passengersPerCar:2});
for(const count of [1,2,4]){
 const composed=compose(count);
 assert.equal(composed?.clearanceIssue,'');
 assert.equal(composed.cars,count);
 assert.strictEqual(composed,compose(count));
 assert.equal(composed.slots.length,count*2);
 assert.equal(composed.physicalSlots.length,count*4);
 assert.equal(composed.slots.at(-1).car,count-1);
 assert.equal(composed.pose(count,0),null);
}
assert.equal(compose(12),null,'station rejects an overlong train');
const profile=M.coaster.profile(b),bound=profile.trainClearance,verts=[],geo=Geometry.create(()=>verts);
const eachVertex=(fn)=>{for(let i=0;i<verts.length;i+=10)fn(...verts.slice(i,i+3));};
const inCar=(x,y,z)=>assert(Math.abs(x)<=bound.halfWidth+1e-8&&Math.abs(z)<=bound.halfLength+1e-8&&y>=-bound.below-1e-8&&y<=bound.above+1e-8,[x,y,z].join(','));
Train.build(geo,profile);
eachVertex(inCar);
const equipment=Equipment.create(geo);
const body=Body.create(geo,Clothing.create(geo),Hair.create(geo),equipment,Staff.create(geo,equipment));
for(const style of ['crop','side_part','messy','bob','shoulder','ponytail','bun','pigtails']){
 verts.length=0;
 body.visitorBody({mobility:'cane',skin:'#aa907a',appearance:{style,head:1.1,shoulder:1.17,waist:.97,torso:1.02,top:'hoodie',bottom:'skirt',
  hairColor:'#333333',topColor:'#446688',bottomColor:'#556677',shoes:'#333333'}},1,.12,true,false);
 for(const slot of profile.slots)eachVertex((x,y,z)=>inCar(x+slot.lateral,y+slot.y,z+slot.forward));
}
verts.length=0;
Station.create(geo).build();
const railZ=profile.anchors.entry.z,lane=M.coaster.stationLane(b);
for(let i=0;i<verts.length;i+=30){
 const z=[verts[i+2],verts[i+12],verts[i+22]],y=[verts[i+1],verts[i+11],verts[i+21]];
 // Rails and running gear intentionally meet at the rail interface.
 assert(Math.max(...z)<=railZ-lane.halfWidth||Math.min(...z)>=railZ+lane.halfWidth||
  Math.max(...y)<=profile.anchors.entry.y+profile.rail.radius+1e-7||Math.min(...y)>=lane.ceiling);
}
console.log('Steel Viper: production mesh envelopes, certified circuit, occupied edit guard, fare, dispatch, POV pose, safe closure and save passed.');

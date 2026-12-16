'use strict';
// COASTER-06C: second named operational profile, using actual registry,
// model, ride lifecycle, motion, staff repair and shared visual interfaces.
// This is a deterministic CPU integration fixture, not a GPU/FPS benchmark.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createRequire}=require('node:module');
const root=path.resolve(__dirname,'../games/gpt-theme-park'),at=p=>path.join(root,p);
const M0=require(at('model.js')),P=require(at('simulation/tracks/profiles.js')),Definitions=require(at('assets/definitions.js'));
const Train=require(at('assets/models/rides/custom-coaster-train.js')),Geometry=require(at('assets/models/geometry.js')),VisualRegistry=require(at('assets/models/registry.js'));
const Repairs=require(at('simulation/staff/ride-repairs.js'));
function load(p,bindings){
 const file=at(p),module={exports:{}};
 new Function(...Object.keys(bindings),'require','module',fs.readFileSync(file,'utf8'))(...Object.values(bindings),createRequire(file),module);
 return module.exports;
}
const base=P.drafts.get('custom_steel_coaster'),design=P.stationDesign;
const variant={...base,id:'coaster_test_two',train:{...base.train,cars:2},slots:base.slots.filter(s=>s.car<2),trainMotion:{...base.trainMotion,flat:3,downhill:5},cost:80,supportCost:50,limits:{...base.limits,maxPillars:64}};
const asset={...Definitions.find(i=>i.id===design.id),id:'coaster_test_station',name:'Test Coaster',catalogueOrder:Math.max(...Definitions.filter(i=>Number.isInteger(i.catalogueOrder)).map(i=>i.catalogueOrder))+1,cost:4500,coasterProfile:variant.id,coasterStation:{...design,id:'coaster_test_station'},settings:[],ride:{kind:'coaster',motion:'pillar-coaster',appeal:['thrill'],price:7,slots:variant.slots}};
const M=M0.createForMap(undefined,{additionalAssets:[asset],constructionProfiles:P.create([base,variant])});
const Motion=load('simulation/rides/motion.js',{ParkModel:M});
const Rides=load('simulation/rides/rides.js',{ParkModel:M,ParkRideMotion:Motion});
const Station=load('assets/models/rides/custom-coaster-station.js',{ParkTrackProfiles:P,ParkSteelViperCar:Train,ParkRideMotion:Motion});
const park=M.defaults();park.cash=1e6;
const coords=[[54,47.7,90],[64,37.7,180],[54,27.7,-90],[39,27.7,-90],[24,27.7,-90],[14,37.7,0],[24,47.7,90]];
const builds=[],costs=[],distance=[],paths=new Set();
for(const [id,z] of [[design.id,30],[asset.id,11]]){
 const placed=M.place(park,id,15,z);assert(placed.ok,placed.reason);
 const b=placed.build,shift=(z-22)*2;builds.push(b);
 const edit=M.coaster.edit(park,b,{...b.coasterRoute,closed:true,pillars:coords.map(([x,z,yaw],i)=>({id:'p'+i,x,z:z+shift,y:1.05,yaw:yaw*Math.PI/180,pitch:0,bank:0,handle:5}))});
 assert(edit.ok,edit.reason);costs.push(edit.cost);
 const c=Motion.compileCustomCoaster(b);assert(c&&!c.clearanceIssue,c?.clearanceIssue);
 const [entrance,exit]=M.buildingPorts(b),outside={x:entrance.x,z:entrance.z+1};
 for(const r of [M.placePaths(park,'plaza',outside,outside),M.placePaths(park,'plaza',exit,exit),M.placeQueue(park,entrance,entrance)])assert(r.ok,r.reason);
 for(const p of [outside,exit]){distance[M.tileKey(p)]=1;paths.add(M.tileKey(p))}
}
assert(costs[1]<costs[0]);assert.equal(M.coaster.profile(builds[1]).limits.maxPillars,64);
M.finishConstruction(park.builds,Math.max(...builds.map(b=>b.completesAt)));
const api=Rides.create({random:()=>.5}),net={distance,neighbors:()=>[],paths};api.sync(park.builds,net,park);
const rides=builds.map(b=>api.rides.get(M.ownerKey(b)));assert(rides.every(r=>api.available(r)));
assert.deepEqual(rides.map(r=>r.def.slots.length),[12,8]);assert(rides[1].duration>rides[0].duration);
const circuits=rides.map(r=>r.circuit);
const guests=rides.map((r,i)=>({id:i+1,node:r.entryKey,money:30,age:30,pace:1.2,walk:0,mood:50,stamina:100,visitTime:10,elapsed:20,personality:{thrill:1}}));
let income=0;const collect=n=>income+=n;
for(let i=0;i<2;i++){assert(api.join(guests[i],rides[i]));assert(!api.beginTrackEdit(builds[i]))}
for(let i=0;i<120&&rides.some(r=>r.phase!=='running');i++)api.tick(.25,collect);
assert(rides.every(r=>r.phase==='running'));assert.equal(income,16);
const verts=[],visual=Station.create(Geometry.create(()=>verts));
const registry=VisualRegistry.create({[design.id]:M.items[design.id],[asset.id]:{...M.items[asset.id],capabilities:{model:design.id}}},{[design.id]:visual});
let uploads=0,draws=0;
VisualRegistry.prepare(registry,M.items,make=>{uploads++;verts.length=0;make();assert(verts.length>0&&verts.length%30===0);return {count:verts.length/10}});
assert.equal(uploads,1);
for(let frame=0;frame<60;frame++){
 api.tick(.01,collect);
 for(let i=0;i<2;i++){
  const r=rides[i];assert.strictEqual(Motion.compileCustomCoaster(builds[i]),circuits[i]);
  const first=Motion.partPose(builds[i],r,'car',0);assert.strictEqual(Motion.partPose(builds[i],r,'car',0),first);
  const seat=Motion.seat(r,guests[i].seat);assert.deepEqual(guests[i].rideBasis,seat.rideBasis);
  registry[builds[i].id].motion.draw((mesh,_a,_p,_s,_pivot,_tint,pose)=>{assert(mesh.count>0&&pose.forward.every(Number.isFinite));draws++},builds[i],r,0);
 }
}
assert.equal(draws,60*5);assert.equal(uploads,1);
M.setDownReason(builds[1],'breakdown',true);
const repair=Repairs.create(M,undefined,park).provider,target=repair.target(rides[1]);
assert(target&&!target.safe(),'repair must wait until riders have exited');
api.tick(Math.max(...rides.map(r=>r.duration)),collect);
for(let i=0;i<2;i++){
 const g=guests[i],r=rides[i];assert.equal(g.node,r.exitKey);assert.equal(g.stage,'wandering');assert.equal(g.ridesTaken,1);assert(g.mood>50);assert(g.experiences.some(e=>e.kind==='ride'));
}
assert(target.safe());assert(target.advance({stars:3},10000));target.complete({id:'fixture_mechanic',stars:3,role:'mechanic'});assert(!M.hasBreakdown(builds[1]));assert.equal(M.condition(builds[1]),100);
api.setOpen(rides[0],false);assert(!api.available(rides[0]));assert(api.beginTrackEdit(builds[0]));api.endTrackEdit(builds[0]);
const saved=M.normalize(JSON.parse(JSON.stringify(park)));assert(saved);
for(const b of builds){
 const copy=saved.builds.find(x=>x.id===b.id);assert(copy);assert.deepEqual(copy.coasterRoute,b.coasterRoute);
 assert.equal(Motion.compileCustomCoaster(copy).clearanceIssue,'');
}
console.log('COASTER-06C: two named operational profiles, independent fares/speeds/capacity, shared dispatch, enjoyment, repair, save, pose identity and one prepared mesh / 300 draw submissions passed.');

'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),R=require('../games/gpt-theme-park/simulation/rides/rides.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),C=require('../games/gpt-theme-park/assets/tracks/coaster.js');
const p=(x,z)=>({x,z}),s=withBlueprint(),b=M.place(s,'ferris_wheel',14,24).build;
function withBlueprint(){
 const park=M.defaults(),id='unlock_ferris_wheel';
 park.progression.completedResearch=[id];park.progression.acquiredBlueprints=[id];
 return M.normalize(park);
}
assert(b);assert.equal(b.layout,2);assert.equal(M.items[b.id].w,8);assert.equal(M.items[b.id].h,4);assert(M.catalogue.rides.ids.includes(b.id));assert.deepEqual(M.buildingTags(b.id),['Ride','Flat ride','Gentle','Family']);
assert(M.placeQueue(s,p(15,28),p(15,30)).ok);assert(M.placePaths(s,'plaza',p(15,31),p(19,31)).ok);
assert(M.placePaths(s,'plaza',p(20,28),p(20,31)).ok);assert(M.placePaths(s,'plaza',p(19,32),p(19,39)).ok);
assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);
s.minutes=b.completesAt;M.finishConstruction(s.builds,s.minutes);
const sim=R.create();sim.sync(s.builds,V.graph(s.builds));const r=sim.rides.get(M.ownerKey(b));assert(r.ready);
const make=()=>({pace:2,walk:0,money:100,stamina:100,mood:60,boredom:0,patience:100,elapsed:0,hunger:10,thirst:10,toilet:10});
let cash=0;const tick=(dt=.1)=>sim.tick(dt,n=>cash+=n);
const board=()=>{const g=make();assert(sim.join(g,r));g.queueS=r.lane.length;tick();return g};
tick(10);assert.equal(r.phase,'loading');assert.equal(r.angle,0);
const a=board(),a2=board();assert.equal(r.phase,'running');assert.equal(a.seat,0);assert.equal(a2.seat,1);assert.equal(cash,12);
tick(.9);assert(r.angle>0&&r.angle<Math.PI/4);assert(a.y>R.seat({...r,angle:0},a.seat).y);
tick(.9);assert.equal(r.wheelSteps,1);assert.equal(r.phase,'loading');
const other=board();assert.equal(r.def.slots[other.seat].car,7);
for(let i=0;i<1000&&r.wheelSteps<8;i++){tick();assert(r.riders.length<=16);if(r.wheelSteps<8)assert.equal(a.stage,'riding')}
assert.equal(r.wheelSteps,8);assert.equal(a.stage,'wandering');assert.equal(a2.stage,'wandering');assert.equal(a.node,r.exitKey);assert.equal(other.stage,'riding');assert.equal(a.ridesTaken,1);assert.equal(cash,18);
const waiting=make();assert(sim.join(waiting,r));sim.setOpen(r,false);
for(let i=0;i<500&&r.evacuating;i++)tick();
assert(!r.evacuating);assert.equal(r.riders.length,0);assert.equal(r.queue.length,0);assert.equal(other.ridesTaken,1);assert.equal(waiting.money,100);assert.equal(cash,18);
for(let rot=0;rot<4;rot++){const build={...b,rot},pose=R.wheelPose(build,Math.PI/4,7),zero=R.wheelPose(build,0,0);assert(Math.hypot(pose.x-zero.x,pose.y-zero.y,pose.z-zero.z)<1e-7);assert.deepEqual(pose.up,[0,1,0]);assert(R.wheelPose(build,Math.PI/3).side.every(Number.isFinite))}
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),dir=path.join(__dirname,'../games/gpt-theme-park');
let uploads=0;const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:(_p,k)=>k,createBuffer:()=>({}),bufferData:(_t,a)=>{uploads++;assert(a.every(Number.isFinite))},isContextLost:()=>false},{get:(o,k)=>o[k]??(()=>{})});
const cv={clientWidth:1280,clientHeight:720,getContext:()=>gl,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720}),addEventListener(){}};
const S=vm.runInNewContext(require('./helpers/gpt-theme-park-scene.cjs')()+'\nParkScene;', {document:{getElementById:i=>i==='world'?cv:{hidden:true}},window:{devicePixelRatio:1},ParkModel:M,ParkCoaster:C,ParkRides:R,console});
assert(S.available);assert(S.draw(false,0,1,s.builds,null,false,1,null,[],true,sim.rides,b)>0);const count=uploads;r.angle+=.2;S.draw(false,0,1,s.builds,null,false,1,null,[],true,sim.rides,b);assert.equal(uploads,count,'wheel geometry cached');
console.log('Ferris wheel: connected ride, two-seat gondola, partial dispatch, full-revolution exit, closure, rotated upright poses, saves and cached meshes passed.');

// A legacy save with an adjacent building and its original queue remains valid.
const old=withBlueprint(),legacy=M.place(old,'ferris_wheel_legacy',10,10).build;
assert(legacy);assert(M.place(old,'tree',16,10).ok);
assert(M.placeQueue(old,p(11,14),p(11,15)).ok);
legacy.id='ferris_wheel';legacy.condition=83;legacy.price=9;
const restored=M.normalize(old);assert(restored);const classic=restored.builds[0];
assert.equal(classic.id,'ferris_wheel_legacy');assert.equal(M.items[classic.id].w,6);assert.equal(classic.condition,83);assert.equal(classic.price,9);
assert(Math.abs((M.items.ferris_wheel.ride.wheel.hub-M.items.ferris_wheel.ride.wheel.radius)-(M.items[classic.id].ride.wheel.hub-M.items[classic.id].ride.wheel.radius))<1e-8);
const move=M.structureMovePlan(restored,classic,p(24,20));assert(move.ok,move.reason);assert.equal(move.build.id,'ferris_wheel');assert.equal(move.build.layout,2);assert.equal(move.build.condition,83);
assert(S.draw(false,0,1,restored.builds,null,false,2,null,[],true,new Map(),classic)>0);

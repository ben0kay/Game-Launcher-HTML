'use strict';
const assert=require('node:assert/strict'),base='../games/railfront-gpt/';
for(const p of ['core/config','world/route','world/terrain','train/vehicles','train/state','train/physics','train/controls','rendering/mesh','rendering/railway','rendering/scenery','rendering/chunks','rendering/materials','rendering/stream','content/releases','train/cab-labels','train/instruments','train/cab-controls','train/cab','rendering/camera'])require(base+p+'.js');
const R=globalThis.Rail,C=R.config;
assert.equal(R.route.definition.end-R.route.definition.start,16384);
assert.equal(R.terrain.height(0,100),0);
assert.equal(R.terrain.bounds(0,0).x1,R.terrain.bounds(1,0).x0);
assert.deepEqual(R.terrain.trees(1,1),R.terrain.trees(1,1));
assert(R.terrain.trees(0,0).every(t=>Math.abs(t.x)>=13));
const close=R.chunks.build(0,0,0),far=R.chunks.build(0,0,2);
assert(close.vertices.length>far.vertices.length);
for(const mesh of [close,far,{vertices:R.cab.build()}]){assert.equal(mesh.vertices.length%30,0);assert(mesh.vertices.every(Number.isFinite));}
const d=R.chunks.desired({x:0,z:0});
assert(d.length<=225);assert.equal(new Set(d.map(x=>x.key)).size,d.length);
assert(d.reduce((n,x)=>n+R.chunks.build(x.x,x.z,x.lod).vertices.byteLength,0)<C.maxBytes);
const camera=R.camera.create(),train=R.train.create();R.camera.look(camera,0,20,true);assert(camera.pitch>-.045);R.camera.look(camera,0,20,false);assert(Math.abs(camera.pitch+.045)<1e-8);
R.camera.update(camera,train,16/9);assert(camera.forward[2]<0);assert.equal(train.speed,0);
console.log('Railfront terrain, route, LOD, mesh budget and camera contracts pass.');

assert.equal(R.releases[0].version,C.version);
assert.equal(new Set(R.releases.map(r=>r.version)).size,R.releases.length);
assert.deepEqual(R.terrain.samples(-64,64,true).filter(x=>Math.abs(x)<=5),[-5,-3.1,0,3.1,5]);
for(const z of [-64,0,64])for(const x of [-3.1,0,3.1])assert(Math.abs(R.terrain.surface(x,z))<1e-9);
assert.equal(R.chunks.lodAt(C.treeNear+10,0),0);
assert.equal(R.chunks.lodAt(C.treeNear-10,1),1);
assert.equal(R.chunks.lodAt(C.treeNear+30,0),1);
let uploads=0,releases=0;
const stream=R.stream.create(m=>{uploads++;return {lod:m.lod,bytes:m.vertices.byteLength};},()=>releases++,()=>{},{sync:true});
for(let i=0;i<226;i++){const before=uploads;stream.tick({x:0,z:0});assert(uploads-before<=1);}
assert(!stream.busy);assert(!stream.needsFrame);assert.equal(uploads,stream.target);assert(stream.bytes<C.maxBytes);
stream.dispose();assert.equal(releases,uploads);assert.equal(stream.bytes,0);assert(!stream.busy);
// A pending worker request is not a reason to schedule another frame.
const original=globalThis.Worker;let worker;
globalThis.Worker=class {constructor(){worker=this;}postMessage(m){this.message=m;}terminate(){this.terminated=true;}};
try{
 let wake=0;
 const asyncStream=R.stream.create(m=>({lod:m.lod,bytes:m.vertices.byteLength}),()=>{},()=>wake++);
 asyncStream.tick({x:0,z:0});assert(asyncStream.busy);assert(!asyncStream.needsFrame);
 const {x,z,lod,token}=worker.message;worker.onmessage({data:{token,mesh:R.chunks.build(x,z,lod)}});
 assert.equal(wake,1);assert(asyncStream.needsFrame);asyncStream.tick({x:0,z:0});assert.equal(asyncStream.resident.size,1);assert(!asyncStream.needsFrame);
 asyncStream.dispose();assert(worker.terminated);
}finally{if(original===undefined)delete globalThis.Worker;else globalThis.Worker=original;}
console.log('Railfront loading, track clearance, release metadata and streaming contracts pass.');

const tree=R.terrain.trees(1,1)[0];
assert(tree);
const counts=[0,1,2].map(lod=>{const m=R.mesh.builder();R.scenery.append(m,[tree],lod);const v=m.finish();assert(v.every(Number.isFinite));return v.length;});
assert(counts[0]>counts[1]&&counts[1]>counts[2]);
for(const type of ['grass','gravel']){
 const tex=R.materials.pixels(type);assert.equal(tex.length,256*256*4);
 assert(tex.some((v,i)=>i%4!==3&&v<180));assert.equal(tex[3],255);
}
const m=R.mesh.builder();m.bevelBox(0,0,0,1,1,1,.1,[.4,.5,.6]);m.tube([0,0,0],[0,1,0],.2,.1,12,[.3,.4,.5]);assert(m.finish().every(Number.isFinite));
const spawn=R.chunks.desired({x:.46,z:.36});const total=spawn.reduce((n,d)=>n+R.chunks.build(d.x,d.z,d.lod).vertices.byteLength,0);assert(total<C.maxBytes);
console.log('Railfront organic vegetation, textures, beveled primitives and revised geometry budget pass.');

const sim=(t,seconds)=>{for(let i=0;i<Math.round(seconds*60);i++)R.physics.step(t);};
const drive=R.train.create();
assert.equal(drive.consist.mass,120000);
assert.equal(drive.engine,'off');assert.equal(drive.brake,1);
R.physics.setThrottle(drive,8);sim(drive,2);assert.equal(drive.speed,0);
R.physics.toggleEngine(drive);sim(drive,1);assert.equal(drive.engine,'starting');assert.equal(drive.speed,0);
sim(drive,2);assert.equal(drive.engine,'running');assert.equal(drive.throttle,0);
R.physics.setBrake(drive,0);sim(drive,2);assert.equal(drive.brakeApplied,0);
R.physics.setThrottle(drive,8);sim(drive,1);assert(drive.speed>0&&drive.speed<2);
sim(drive,9);const speed=drive.speed;assert(speed>5&&speed<20);assert(drive.distance>0);
const hud=R.instruments.readout(drive);assert.equal(hud.speed,Math.round(speed*3.6));
R.physics.toggleEngine(drive);sim(drive,.1);assert(drive.speed>0);assert.equal(drive.engine,'off');
sim(drive,5);assert(drive.speed>0);
R.physics.setBrake(drive,1);sim(drive,.1);assert(drive.speed>0);
sim(drive,45);assert.equal(drive.speed,0);assert.equal(drive.brakeApplied,1);
const solo=R.train.create(),heavy=R.train.create(['diesel-01','coach-01','coach-01']);
for(const t of [solo,heavy]){R.physics.toggleEngine(t);sim(t,3);R.physics.setBrake(t,0);sim(t,2);R.physics.setThrottle(t,8);sim(t,10);}
assert.equal(heavy.consist.mass,204000);assert(heavy.speed<solo.speed);
const boundary=R.train.create();Object.assign(boundary,{distance:R.route.definition.end-800,speed:25,engine:'running',throttle:8,brake:0,brakeApplied:0});sim(boundary,120);
assert(boundary.endProtection);assert.equal(boundary.speed,0);assert(boundary.distance<R.route.definition.end);
const ctrlTrain=R.train.create(),ctrlCamera=R.camera.create();R.camera.update(ctrlCamera,ctrlTrain,16/9);
for(const d of R.controls.definitions){const p=R.controls.project(ctrlCamera,ctrlTrain,d);assert.equal(R.controls.pick(ctrlCamera,ctrlTrain,p.x,p.y)?.id,d.id);}
assert.equal(R.controls.pick(ctrlCamera,ctrlTrain,0,.9),null);
R.controls.change(ctrlTrain,'throttle',99);assert.equal(ctrlTrain.throttle,8);R.controls.change(ctrlTrain,'brake',-.3);assert.equal(ctrlTrain.brake,0);
const key=R.cabControls.key(ctrlTrain);R.controls.activate(ctrlTrain,'engine');assert(key!==R.cabControls.key(ctrlTrain));assert(R.cabControls.build(ctrlTrain).every(Number.isFinite));
const clock=R.physics.clock(),clockTrain=R.train.create();assert.equal(clock.advance(clockTrain,100),0);assert.equal(clock.advance(clockTrain,200),6);clock.reset();assert.equal(clock.advance(clockTrain,90000),0);
console.log('Railfront fixed-step driving, engine interlock, coasting, braking, heavier consists, route protection, pick volumes and instruments pass.');

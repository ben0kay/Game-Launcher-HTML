'use strict';
const assert=require('node:assert/strict'),base='../games/railfront-gpt/';
for(const p of ['core/config','world/route','world/terrain','train/vehicles','train/accessories','train/state','train/physics','train/cab-layout','train/controls','rendering/mesh','rendering/railway','rendering/scenery','rendering/chunks','rendering/materials','rendering/stream','content/releases','train/cab-labels','train/instruments','train/cab-interior','train/wipers','train/cab-controls','train/steam','train/cab','rendering/camera'])require(base+p+'.js');
const R=globalThis.Rail,C=R.config;
assert(R.route.definition.end-R.route.definition.start>16384&&R.route.definition.end-R.route.definition.start<16600);
assert.equal(R.terrain.height(0,0),0);
assert.equal(R.terrain.bounds(0,0).x1,R.terrain.bounds(1,0).x0);
assert.deepEqual(R.terrain.trees(1,1),R.terrain.trees(1,1));
assert(R.terrain.trees(0,0).every(t=>Math.abs(R.terrain.offset(t.x,t.z))>=13));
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
assert(R.terrain.row(R.terrain.bounds(0,0),0).includes(-3.7));
for(const q of [-64,0,64,300,600])for(const offset of [-3.1,0,3.1]){const p=R.route.crossSection(q,offset,.025);assert(p[1]>R.terrain.surface(p[0],p[2]));}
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
assert.equal(drive.consist.mass,105000);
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
const solo=R.train.create(),heavy=R.train.create(['steam-01','coach-01','coach-01']);
for(const t of [solo,heavy]){R.physics.toggleEngine(t);sim(t,3);R.physics.setBrake(t,0);sim(t,2);R.physics.setThrottle(t,8);sim(t,10);}
assert.equal(heavy.consist.mass,189000);assert(heavy.speed<solo.speed);
const boundary=R.train.create();Object.assign(boundary,{distance:R.route.definition.end-800,speed:25,engine:'running',throttle:8,brake:0,brakeApplied:0});sim(boundary,120);
assert(boundary.endProtection);assert.equal(boundary.speed,0);assert(boundary.distance<R.route.definition.end);
const ctrlTrain=R.train.create(),ctrlCamera=R.camera.create();R.camera.update(ctrlCamera,ctrlTrain,16/9);
for(const d of R.controls.definitions){const p=R.controls.project(ctrlCamera,ctrlTrain,d);assert.equal(R.controls.pick(ctrlCamera,ctrlTrain,p.x,p.y)?.id,d.id);}
assert.equal(R.controls.pick(ctrlCamera,ctrlTrain,0,.9),null);
R.controls.change(ctrlTrain,'throttle',99);assert.equal(ctrlTrain.throttle,8);R.controls.change(ctrlTrain,'brake',-.3);assert.equal(ctrlTrain.brake,0);
const key=R.cabControls.key(ctrlTrain);R.controls.activate(ctrlTrain,'engine');assert(key!==R.cabControls.key(ctrlTrain));assert(R.cabControls.build(ctrlTrain).every(Number.isFinite));
const clock=R.physics.clock(),clockTrain=R.train.create();assert.equal(clock.advance(clockTrain,100),0);assert.equal(clock.advance(clockTrain,200),6);clock.reset();assert.equal(clock.advance(clockTrain,90000),0);
console.log('Railfront fixed-step driving, engine interlock, coasting, braking, heavier consists, route protection, pick volumes and instruments pass.');

const Q=R.route,T=R.terrain,routeLength=Q.definition.end-Q.definition.start;
assert(Math.abs(Q.sample(0).x)<1e-8);
assert(Q.sample(600).x>50&&Q.sample(600).y>4);
assert(Q.sample(600).yaw>0&&Q.sample(600).pitch>0);
assert(Q.sample(5000).grade<0);
assert(Q.profile.gradeAmplitude/Q.profile.gradeScale<.008);
assert(Math.abs(Q.sample(Q.definition.end).z+8192)<1e-6);
assert(Math.abs(Q.sample(Q.definition.start).z-8192)<1e-6);
for(let q=-8100;q<=8100;q+=113){
 const d=Q.distanceAt(q),p=Q.sample(d);assert(Math.abs(p.q-q)<1e-6);
 assert(Math.abs(p.grade)<=.008);
 const next=Q.sample(d+1);assert(Math.abs(Math.hypot(next.x-p.x,next.y-p.y,next.z-p.z)-1)<.001);
 for(const off of [-3.1,-1.65,0,1.65,3.1]){
  const a=Q.crossSection(q,off,.025);assert(a[1]-T.surface(a[0],a[2])>.015);
 }
 const f=Q.frame(p),rail=Q.point(f,[0,Q.definition.railTop,0]);assert(Math.hypot(rail[0]-p.x,rail[1]-p.y,rail[2]-p.z)<1e-8);
 const hit=Q.project(...[p.x,p.z]);assert(Math.abs(hit.distance-d)<1e-5);
}
const a=Q.crossSection(600,-Q.definition.gauge/2,Q.definition.railTop),b=Q.crossSection(600,Q.definition.gauge/2,Q.definition.railTop);
assert(Math.abs(Math.hypot(a[0]-b[0],a[2]-b[2])-Q.definition.gauge)<1e-8);
assert(T.height(100,0)-T.height(0,0)>5);
for(const distance of [150,600,1200,5000]){
 const t=R.train.create();t.distance=distance;const c=R.camera.create();R.camera.update(c,t,16/9);
 for(const d of R.controls.definitions){const p=R.controls.project(c,t,d);assert.equal(R.controls.pick(c,t,p.x,p.y)?.id,d.id);}
 const position=Q.sample(distance),desired=R.chunks.desired(position);
 assert(desired.reduce((n,d)=>n+R.chunks.build(d.x,d.z,d.lod).vertices.byteLength,0)<C.maxBytes);
}
// On the same initial speed and released brakes, uphill loses more speed.
const up=R.train.create(),down=R.train.create();
for(const t of [up,down])Object.assign(t,{speed:10,brake:0,brakeApplied:0});
down.distance=5000;sim(up,5);sim(down,5);assert(up.speed<10&&down.speed>up.speed);
// Shared chunk-boundary rows expose identical unique terrain breakpoints.
for(let z=-6;z<=6;z++){
 const b0=T.bounds(0,z),b1=T.bounds(0,z+1),edge=b0.z1;
 assert.equal(edge,b1.z0);
 assert.deepEqual([...new Set(T.row(b0,edge,T.nearRoute(b0)))],[...new Set(T.row(b1,edge,T.nearRoute(b1)))]);
}
console.log('Railfront curved arc-length route, gauge, trackbed clearance, rolling hills, grade physics, aligned picking, seam rows and memory pass.');

const accessory=R.train.create(),park=R.accessories.angle(accessory);
assert.equal(accessory.wipers,false);assert.equal(accessory.cabLight,false);assert.equal(R.physics.active(accessory),false);
const originalKey=R.cabControls.key(accessory);
R.controls.activate(accessory,'wiper');assert(R.physics.active(accessory));assert(accessory.wipers);
sim(accessory,.6);assert(Math.abs(R.accessories.angle(accessory))<1e-8);assert.equal(accessory.speed,0);
const sweepingKey=R.cabControls.key(accessory);assert(sweepingKey!==originalKey);
sim(accessory,.6);assert(Math.abs(R.accessories.angle(accessory)+park)<1e-8);
assert.equal(R.cabControls.key(accessory),sweepingKey,'wiper movement must not rebuild the dynamic instrument buffer');
R.controls.activate(accessory,'wiper');assert(R.physics.active(accessory));assert.equal(R.controls.value(R.controls.byId.wiper,accessory),'Parking');
sim(accessory,1.3);assert.equal(accessory.wiperPhase,0);assert.equal(R.accessories.angle(accessory),park);assert(!R.physics.active(accessory));
R.controls.activate(accessory,'cab-light');assert(accessory.cabLight);assert(!R.physics.active(accessory));assert.equal(R.controls.value(R.controls.byId['cab-light'],accessory),'On');assert(R.cabControls.key(accessory)!==originalKey);
for(const mesh of [R.wipers.build(),R.cabInterior.glass(),R.cab.build(),R.cabControls.build(accessory)]){assert(mesh.length>0&&mesh.length%30===0);assert(mesh.every(Number.isFinite));}
assert.equal(R.cabInterior.glass().length/30,12);
for(const distance of [0,600,5000]){
 accessory.distance=distance;const cab=R.route.frame(R.train.pose(accessory));
 const wf=R.wipers.frames(cab,accessory);assert.equal(wf.length,2);
 for(let i=0;i<2;i++){
  assert.deepEqual(wf[i].origin,R.route.point(cab,R.wipers.pivots[i]));
  const v=R.route.vector(wf[i],[0,1,0]);assert(Math.abs(Math.hypot(...v)-1)<1e-9);
 }
}
// Both wipers remain inside their own panes for the entire angular sweep.
for(const pivot of R.wipers.pivots)for(const angle of [-.68,0,.68]){
 const x=pivot[0]-.815*Math.sin(angle),y=pivot[1]+.815*Math.cos(angle);
 assert(Math.abs(x)>.078&&Math.abs(x)<1.325);assert(y>1.99&&y<3.25);
}
console.log('Railfront cab accessories, automatic wiper parking, stationary sleep, independent mesh transforms and glass geometry pass.');

const layout=R.cabLayout,staticCab=R.cab.build(),eye=[.46,2.81,.36];
// Moller-Trumbore ray intersection, using the exact submitted opaque triangles.
// Parameter 1 is the target. A hit substantially before it is an occluder.
function firstCabHit(target){
 const sub=(a,b)=>a.map((n,i)=>n-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
 const direction=sub(target,eye);let best=Infinity;
 for(let i=0;i<staticCab.length;i+=30){
  const a=Array.from(staticCab.subarray(i,i+3)),b=Array.from(staticCab.subarray(i+10,i+13)),c=Array.from(staticCab.subarray(i+20,i+23)),e1=sub(b,a),e2=sub(c,a),h=cross(direction,e2),det=dot(e1,h);
  if(Math.abs(det)<1e-9)continue;
  const s=sub(eye,a),u=dot(s,h)/det;if(u<0||u>1)continue;
  const q=cross(s,e1),v=dot(direction,q)/det;if(v<0||u+v>1)continue;
  const d=dot(e2,q)/det;if(d>0&&d<best)best=d;
 }
 return best;
}
for(const g of R.instruments.gauges){
 assert(g.y-g.r*1.12>layout.desk.top+.025);
 for(const [x,y] of [[0,-.85],[0,0],[0,.85],[-.7,0],[.7,0]])assert(firstCabHit([g.x+x*g.r,g.y+y*g.r,g.z+.023])>=.995,'Gauge '+g.id+' obscured');
}
const display=layout.display;
for(const y of [-.06,.04])assert(firstCabHit([display.x,display.y+y,display.z+.026])>=.995);
const layoutTrain=R.train.create();
for(const d of R.controls.definitions){
 const label=layout.label(d);
 assert(label.y>layout.desk.top);
 assert(firstCabHit([label.x,label.y+.001,label.z])>=.995,d.id+' label obscured');
 if(d.type==='button')assert(firstCabHit(R.controls.center(d,layoutTrain))>=.995,d.id+' button obscured');
 else for(const value of [0,d.max/2,d.max]){
  layoutTrain[d.id]=value;
  assert(firstCabHit(R.controls.center(d,layoutTrain))>=.995,d.id+' handle obscured at '+value);
 }
}
assert(staticCab.length/30<30000);
console.log('Railfront flat desk, gauge and display visibility, labels and lever travel sightlines pass.');

const st=R.train.create(),view=R.camera.create(),S=R.steam;
assert.equal(st.consist.vehicles[0],'steam-01');assert.equal(st.consist.frontOverhang,-S.spec.front);
assert.equal(R.camera.setMode(view,'orbit',st),true);R.camera.update(view,st,16/9);
const orbitStart=[view.x,view.y,view.z],radius=view.radius;assert(R.camera.zoom(view,-100));assert(view.radius<radius);
st.distance=600;R.camera.update(view,st,16/9);assert(Math.hypot(view.x-orbitStart[0],view.z-orbitStart[2])>500);
R.camera.setMode(view,'free',st);R.camera.update(view,st,16/9);
const freeStart=[view.x,view.y,view.z];st.distance=1200;R.camera.update(view,st,16/9);assert.deepEqual([view.x,view.y,view.z],freeStart);
R.camera.key(view,'KeyW',true);assert(R.camera.active(view));R.camera.step(view,.1);assert(Math.hypot(...view.position.map((n,i)=>n-freeStart[i]))>1);
assert.equal(st.distance,1200);R.camera.key(view,'KeyW',false);assert(!R.camera.active(view));
R.camera.key(view,'KeyQ',true);for(let i=0;i<100;i++)R.camera.step(view,.1);assert(view.position[1]>=R.terrain.height(view.position[0],view.position[2])+1.49);
R.camera.setMode(view,'cab',st);assert.equal(view.keys.size,0);R.camera.update(view,st,16/9);assert.equal(view.mode,'cab');
for(const d of R.controls.definitions){const p=R.controls.project(view,st,d);assert.equal(R.controls.pick(view,st,p.x,p.y)?.id,d.id);}
const cabFrame=R.route.frame(R.train.pose(st)),aGear=S.frames(cabFrame,st);assert.equal(aGear.length,12);
st.distance+=S.spec.driverRadius*Math.PI;const bGear=S.frames(cabFrame,st);assert(Math.abs(aGear[0].frame.basis[4]+bGear[0].frame.basis[4])<1e-8);
for(const mesh of [S.wheel(S.spec.driverRadius,12),S.wheel(S.spec.pilotRadius,8),S.rods(),R.cab.build()]){assert(mesh.length%30===0);assert(mesh.every(Number.isFinite));}
console.log('Railfront steam default, running gear, orbit tracking, independent free flight, terrain clearance and cab return pass.');

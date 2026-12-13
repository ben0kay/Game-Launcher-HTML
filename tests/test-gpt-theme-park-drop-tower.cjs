'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),Motion=require('../games/gpt-theme-park/simulation/rides/motion.js'),G=require('../games/gpt-theme-park/assets/models/geometry.js'),D=require('../games/gpt-theme-park/assets/models/rides/drop-tower.js');
const item=M.items.abyss_drop,def=item.ride,d=def.verticalDrop,close=(a,b)=>assert(Math.abs(a-b)<1e-7);
assert.equal(item.w,8);assert.equal(item.h,8);assert.equal(item.height,30);assert.equal(def.slots.length,32);assert(!item.track);assert.equal(def.duration,30);
assert.equal(new Set(def.slots.map(s=>s.x.toFixed(5)+':'+s.z.toFixed(5))).size,32);
close(Motion.dropHeight(def,0),d.load);close(Motion.dropHeight(def,15),d.peak);close(Motion.dropHeight(def,18),d.peak);close(Motion.dropHeight(def,21),d.load+d.brakeHeight);close(Motion.dropHeight(def,23),d.load);close(Motion.dropHeight(def,30),d.load);
let previous=d.load;
for(let i=0;i<=300;i++){const t=i/10,y=Motion.dropHeight(def,t);assert(y>=d.load-1e-8&&y<=d.peak+1e-8);assert(t<=15?y>=previous-1e-8:y<=previous+1e-8);previous=y}
const velocity=t=>(Motion.dropHeight(def,t+1e-5)-Motion.dropHeight(def,t-1e-5))/2e-5;
assert(Math.abs(velocity(20-1e-4)-velocity(20+1e-4))<.01);
for(let rot=0;rot<4;rot++){
 const b={id:item.id,x:4,z:5,rot},ports=M.buildingPorts(b);assert.equal(ports.length,2);assert.equal(ports[0].dx,ports[1].dx);assert.equal(ports[0].dz,ports[1].dz);
 for(const t of [0,7.5,15,18,19,20,21,23,30]){
  const r={build:b,def,phase:'running',time:t,duration:30},p=Motion.partPose(b,r,'carriage');close(p.y,Motion.dropHeight(def,t));
  for(let i=0;i<32;i++){const s=def.slots[i],g=Motion.seat(r,i);
   close(g.x,p.x+s.x*p.side[0]+s.z*p.forward[0]);close(g.z,p.z+s.x*p.side[2]+s.z*p.forward[2]);close(g.y,p.y+s.y);
   close(Math.hypot(...g.rideBasis.forward),1);close(Math.hypot(...g.rideBasis.right),1);
  }
 }
}
let verts=[],uploads=0;const geo=G.create(()=>verts),visual=D.create(geo,M,Motion).abyss_drop,b={id:item.id,x:0,z:0,rot:0};
visual.build({b,item,x:8,z:8,part:null});assert(verts.every(Number.isFinite));const staticTris=verts.length/30;close(Math.max(...verts.filter((_,i)=>i%10===1)),30);
for(let i=0;i<verts.length;i+=10)assert(verts[i]>=0&&verts[i]<=16&&verts[i+2]>=0&&verts[i+2]<=16);
verts=[];visual.preview(b);const loading=verts.slice();assert(loading.length>0);
verts=[];const delays=visual.build({b,item,x:8,z:8,part:'track'});assert.deepEqual(verts,loading);assert.equal(delays.length,verts.length/10);
let carriageTris=0;visual.motion.prepare(fn=>{verts=[];fn();uploads++;carriageTris=verts.length/30;return {count:verts.length/10}},item);
let draws=0;
for(const time of [0,15,19,30])visual.motion.draw((m,_a,_p,_s,_pivot,_t,pose)=>{draws++;assert.equal(m.count,carriageTris*3);close(pose.y,Motion.dropHeight(def,time))},b,{phase:'running',time},0);
assert.equal(draws,4);assert.equal(uploads,1);console.log('Abyss Drop: 32 seats, continuous fall/brake, four rotations, construction and single cached carriage; '+staticTris+' static / '+carriageTris+' moving triangles.');

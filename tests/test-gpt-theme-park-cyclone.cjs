'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const Motion=require('../games/gpt-theme-park/simulation/rides/motion.js');
const item=M.items.cyclone,d=item.ride.tiltSpinner;
assert.equal(item.tier,1);assert.equal(item.catalogueGroup,'thrill');assert.equal(item.ride.slots.length,8);
const dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
for(let rot=0;rot<4;rot++){
 const b={id:item.id,x:14,z:18,rot},r={build:b,def:item.ride,phase:'running',time:0};
 const rest=Motion.partPose(b,null,'ring');
 for(let i=0;i<=120;i++){
  r.time=item.ride.duration*i/120;
  const p=Motion.partPose(b,r,'ring');
  assert.equal(p,Motion.partPose(b,r,'ring'));
  for(const v of [p.side,p.up,p.forward])near(dot(v,v),1);
  near(dot(p.side,p.up),0);near(dot(p.side,p.forward),0);near(dot(p.up,p.forward),0);
  assert.ok(p.y-d.radius*Math.sqrt(1-p.up[1]**2)-.13>.38);
  if(i===60){assert.ok(p.y>2.8);near(p.up[1],Math.cos(d.maxTilt))}
  for(let j=0;j<item.ride.slots.length;j++){
   const q=Motion.seat(r,j),slot=item.ride.slots[j];
   for(const [k,n] of ['x','y','z'].entries())near(q[n],p[n]+p.side[k]*slot.x+p.up[k]*slot.y+p.forward[k]*slot.z);
   near(dot(q.rideBasis.right,q.rideBasis.forward),0);
  }
 }
 const end=Motion.partPose(b,r,'ring');
 for(const k of ['x','y','z'])near(end[k],rest[k]);
 for(const k of ['side','up','forward'])for(let i=0;i<3;i++)near(end[k][i],rest[k][i]);
}
console.log('Cyclone tilt, lift, clearance, rotations and seat basis passed');

'use strict';
const assert=require('node:assert/strict');
const base='../games/gpt-theme-park/';
const Profiles=require(base+'simulation/tracks/profiles.js');
const Geometry=require(base+'assets/models/geometry.js');
const Models=require(base+'assets/models/rides/custom-track.js');
const p=Profiles.drafts.get('custom_steel_coaster');
const a={x:10,y:3,z:10,yaw:Math.PI/2,pitch:.12,bank:.3};
const end={x:20,y:8,z:15,yaw:.7,pitch:.25,bank:.6};
const section=Profiles.pillarSection(p,'sample',a,end,{supports:[end]});
const verts=[],model=Models.create(Geometry.create(()=>verts),{},{});
const counts=[];
function withinStaticEnvelope(x,y,z){
 return section.samples.slice(1).some((b,i)=>{
  const a=section.samples[i],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
  const t=Math.max(0,Math.min(1,((x-a.x)*dx+(y-a.y)*dy+(z-a.z)*dz)/(dx*dx+dy*dy+dz*dz)));
  return Math.hypot(x-a.x-dx*t,y-a.y-dy*t,z-a.z-dz*t)<=p.constructionClearance.staticRadius+1e-8;
 });
}
for(const level of [0,1,2]){
 verts.length=0;model.coasterSection({section,a,end},p,level);
 assert(verts.length>0&&verts.length%30===0&&verts.every(Number.isFinite));
 counts.push(verts.length/30);
 // Every vertex fits either the registered support volume or the conservative
 // track sphere around a sample (margin allows the bounded sample spacing).
 for(let i=0;i<verts.length;i+=10){
  const [x,y,z]=verts.slice(i,i+3);
  assert(y>=-1e-8);
  assert(section.supports.some(b=>x>=b.minX-1e-8&&x<=b.maxX+1e-8&&y>=b.minY-1e-8&&y<=b.maxY+1e-8&&z>=b.minZ-1e-8&&z<=b.maxZ+1e-8)||
    withinStaticEnvelope(x,y,z),'visual escapes construction envelope');
 }
}
assert(counts[0]<counts[1]&&counts[1]<counts[2]);
assert(Object.isFrozen(p.visual));
assert.equal(Profiles.builtins.get('splash_channel').placementRadius,.79);
console.log('COASTER-03 visual geometry and LOD:',counts);

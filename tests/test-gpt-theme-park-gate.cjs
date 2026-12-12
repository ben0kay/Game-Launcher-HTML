'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/assets/models/environment/entrance.js'),'utf8');
const a=source.indexOf(' function gateLeafPose('),b=source.indexOf(' // A solid, layered elliptical arch',a);
assert(a>=0&&b>a);
const parts=[];
const {gateLeafPose,gateLeaf}=vm.runInNewContext(source.slice(a,b)+'\n({gateLeafPose,gateLeaf});',{
 rod:(a,b,r)=>parts.push({a,b,r}),cylinder:(x,y,z,r)=>parts.push({a:[x,y,z],b:[x,y,z],r})
});
const near=(a,b)=>assert(Math.abs(a-b)<1e-8);
for(const side of [-1,1]){
 const x=40+side*4.05,z=81.36;
 const closed=gateLeafPose(x,z,-side,0);
 near(closed.point(closed.width,0)[0],40);
 near(closed.point(closed.width,0)[2],z);
 const half=gateLeafPose(x,z,-side,.5);
 near(half.point(half.width,0)[0],x);
 near(half.point(half.width,0)[2],z-half.width);
 const open=gateLeafPose(x,z,-side,1);
 near(open.point(open.width,0)[0],40+side*8.1);
 near(open.point(open.width,0)[2],z);
 for(const f of [0,.5,1]){
  parts.length=0;gateLeaf(x,z,-side,f);
  assert(parts.length>20);
  for(const p of parts)for(const q of [p.a,p.b]){
   assert(q.every(Number.isFinite));
   if(f===1){assert(side*(q[0]-40)>=4.05-1e-8);assert(q[2]-p.r>80);}
  }
 }
}
console.log('Grand entrance: hinge geometry, mirrored swing and clear open frontage passed.');

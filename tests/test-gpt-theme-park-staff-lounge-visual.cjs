'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const {createMeshProbe}=require('../games/gpt-theme-park/tools/audit-asset-heights.cjs');
const item=M.items.staff_lounge,probe=createMeshProbe(M);
assert.equal(item.w,5);assert.equal(item.h,3);assert.equal(item.staffRest.capacity,10);
assert.equal(item.height,3.9);
assert.equal(M.items.staff_lounge_legacy.staffRest.capacity,4);
for(const level of [0,1,2])for(const smooth of [false,true])for(const rot of [0,1,2,3]){
 const b={id:item.id,x:3,z:5,rot},f=M.footprint(b.id,b.x,b.z,rot);
 const verts=probe({b,level,smooth});
 assert(verts.length>0&&verts.length%30===0&&verts.length/30<=2000);
 assert(verts.every(Number.isFinite));
 for(let i=0;i<verts.length;i+=10){
  assert(verts[i]>=f.x*2-1e-6&&verts[i]<=(f.x+f.w)*2+1e-6);
  assert(verts[i+2]>=f.z*2-1e-6&&verts[i+2]<=(f.z+f.h)*2+1e-6);
  assert(verts[i+1]>=0&&verts[i+1]<=item.height+1e-6);
 }
}
console.log('Staff lounge: unchanged footprint/capacity, bounded geometry across all rotations and profiles.');

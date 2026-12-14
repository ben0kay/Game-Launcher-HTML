'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js'),Geometry=require(root+'assets/models/geometry.js');
const Facility=require(root+'assets/models/facilities.js'),Visuals=require(root+'assets/models/registry.js');
const Placed=require(root+'rendering/placed-models.js');
const id='recycling_centre',item=M.items[id],waste=M.catalogue.facilities.groups.find(g=>g.key==='waste');
assert.deepEqual([item.w,item.h,item.height],[8,14,5.4]);assert(waste.ids.includes(id));assert(!waste.future?.includes('Recycling building'));
assert.equal(item.cat,'staff');assert(item.tags.includes('staff-only'));assert(!item.wasteDisposal&&!item.service&&!item.ride&&!item.staffWelfare&&!item.mechanicBase);
assert(M.usesFrontage(id));assert(item.construction);
let verts=[];const geo=Geometry.create(()=>verts),family=Facility.create(geo,M).models;
const visuals=Visuals.create({[id]:item},family);
const placed=Placed.create(geo,M,visuals,()=>{},()=>verts,10);
for(const level of [0,1,2]){
 geo.setModelProfile(require(root+'assets/models/model-detail.js').profile(level,true));
 for(let rot=0;rot<4;rot++){
  verts=[];const b={id,x:10,z:20,rot},f=M.footprint(id,b.x,b.z,rot);
  placed(b);assert(verts.length>0&&verts.every(Number.isFinite)&&verts.length%30===0);
  let maxY=0;
  for(let i=0;i<verts.length;i+=10){
   assert(verts[i]>=f.x*2-1e-6&&verts[i]<=(f.x+f.w)*2+1e-6,'x bound');
   assert(verts[i+2]>=f.z*2-1e-6&&verts[i+2]<=(f.z+f.h)*2+1e-6,'z bound');
   assert(verts[i+1]>=0&&verts[i+1]<=item.height+1e-6,'y bound');
   maxY=Math.max(maxY,verts[i+1]);
  }
  assert(Math.abs(maxY-item.height)<1e-6,'declared height matches mesh');
  assert(verts.length/30<8000,'bounded static triangles');
 }
}
console.log('Recycling Centre: registered visual-only facility, catalogue, construction and rotated geometry bounds passed.');

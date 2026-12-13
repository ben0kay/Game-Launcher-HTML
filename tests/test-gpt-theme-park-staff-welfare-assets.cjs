'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const Models=require('../games/gpt-theme-park/assets/models/facilities.js');
const ids=['staff_canteen','staff_restroom'];
const park=M.defaults();
for(const [i,id] of ids.entries()){
 const item=M.items[id];
 assert(item&&item.cat==='staff'&&item.catalogueGroup==='staff');
 assert(item.tags.includes('staff-only'));
 assert.equal(item.capabilities.access,'publicFrontage');
 assert(!item.service&&!item.amenity&&!item.staffRest&&!item.researchPosts&&!item.recruitment);
 assert.equal(item.construction.geometry,'generic');
 assert(M.catalogue.facilities.groups.find(g=>g.key==='staff').ids.includes(id));
 assert(M.buildingTagIds(id).includes('staff-only'));
 const b=M.place(park,id,10+i*6,10).build;
 assert(b,id+' placeable');assert(M.constructing(b));
}
assert(M.items.staff_canteen.tags.includes('food')&&M.items.staff_canteen.tags.includes('drinks'));
assert(M.items.staff_restroom.tags.includes('toilet'));
assert(M.items.restroom.service.effects.toilet&&!M.items.restroom.tags.includes('staff-only'));
park.minutes=Math.max(...park.builds.map(b=>b.completesAt));M.finishConstruction(park.builds,park.minutes);
const restored=M.normalize(structuredClone(park));assert(restored);
assert.deepEqual(restored.builds.map(b=>b.id),ids);
const sim=V.create();sim.updateNetwork(restored.builds);
assert(sim.facilities.all().every(f=>!ids.includes(f.assetId)));
let boxes=[],quads=[];
const geo={surface:c=>c,box:(...args)=>boxes.push(args),quad:(...args)=>quads.push(args)};
const models=Models.create(geo,M).models;
for(const id of ids){
 boxes=[];quads=[];models[id].build({x:0,z:0,part:null});
 assert(boxes.length>10&&quads.length>10,id+' model geometry');
 const item=M.items[id];
 for(const [x,y,z,w,h,d] of boxes){
  assert([x,y,z,w,h,d].every(Number.isFinite));
  assert(Math.abs(x)+w/2<=item.w+1e-8);
  assert(Math.abs(z)+d/2<=item.h+1e-8);
  assert(y>=0&&y+h<=item.height+1e-8);
 }
 for(const q of quads)for(const [x,y,z] of q.slice(0,4)){
  assert(Math.abs(x)<=item.w&&Math.abs(z)<=item.h&&y>=0&&y<=item.height);
 }
}
console.log('Staff welfare shells: catalogue, tags, construction, persistence, guest-service exclusion and bounded model geometry passed.');

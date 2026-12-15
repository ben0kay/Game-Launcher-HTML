'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const Models=require('../games/gpt-theme-park/assets/models/facilities.js');
const item=M.items.trauma_centre;
assert.equal(item.w,10);assert.equal(item.h,9);
assert.equal(item.medicalFacility.capacity,6);
assert.deepEqual(item.medicalFacility.severities,['major','critical']);
assert(Object.isFrozen(item.medicalFacility));assert(Object.isFrozen(item.medicalFacility.severities));
assert.equal(item.catalogueGroup,'medical');assert(M.usesFrontage('trauma_centre'));assert(!item.service);
for(const rot of [0,1,2,3]){
 const f=M.footprint('trauma_centre',15,20,rot);
 assert.equal(f.w,rot%2?9:10);assert.equal(f.h,rot%2?10:9);
 assert(M.shopFront({id:'trauma_centre',x:15,z:20,rot}));
}
let count=0,highest=0;
function bounds(x,y,z,rx,h,rz){
 assert([x,y,z,rx,h,rz].every(Number.isFinite));
 assert(Math.abs(x)+rx<=10+1e-8,'width');
 assert(Math.abs(z)+rz<=9+1e-8,'depth');
 assert(y>=0&&y+h<=item.height+1e-8,'height');
 highest=Math.max(highest,y+h);count++;
}
const geo={surface:c=>c,box:(x,y,z,w,h,d)=>bounds(x,y,z,w/2,h,d/2),sphere:(x,y,z,rx,ry,rz)=>bounds(x,y-ry,z,rx,2*ry,rz)};
Models.create(geo,M).models.trauma_centre.build({x:0,z:0});
assert(count>80);assert(Math.abs(highest-item.height)<1e-8);
console.log('Trauma Centre metadata, rotated footprint, and static geometry bounds passed.');

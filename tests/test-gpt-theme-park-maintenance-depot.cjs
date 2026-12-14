'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const {audit}=require('../games/gpt-theme-park/tools/audit-asset-heights.cjs');
const item=M.items.maintenance_depot;
assert.equal(item.cat,'staff');assert.equal(item.w,6);assert.equal(item.h,4);
assert.equal(item.capabilities.access,'publicFrontage');
assert(item.tags.includes('staff-only'));
assert.equal(item.construction.geometry,'generic');
assert(!item.service&&!item.amenity&&!item.staffRest&&!item.staffWelfare&&!item.researchPosts&&!item.recruitment);
assert(M.catalogue.facilities.groups.find(g=>g.key==='staff').ids.includes(item.id));
assert(M.canFavorite(item.id));
const [row]=audit({assetId:item.id});assert.equal(row.measured,4.7);assert.equal(row.declared,4.7);assert(row.cases>=24);
for(const b of row.bounds){assert(Math.max(-b.min[0],b.max[0])<=b.width/2+1e-6);assert(Math.max(-b.min[2],b.max[2])<=b.depth/2+1e-6);}
const park=M.defaults();const build=M.place(park,item.id,10,10).build;assert(build);assert(M.constructing(build));
park.minutes=build.completesAt;M.finishConstruction(park.builds,park.minutes);
const loaded=M.normalize(structuredClone(park));assert(loaded.builds.some(b=>b.id===item.id));
console.log('Maintenance depot: registry, all rotation bounds, generic construction and save round trip passed.');

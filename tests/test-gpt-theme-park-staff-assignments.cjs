'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js'),A=require('../games/gpt-theme-park/simulation/staff/assignments.js'),Posts=require('../games/gpt-theme-park/simulation/staff/ride-attendant-posts.js');
const ids=Object.values(M.items).filter(i=>i.ride&&i.ride.operational!==false);
assert(ids.length>=9);
for(const item of ids){
 assert(item.attendantPost,item.id);
 for(let rot=0;rot<4;rot++){
  const b={id:item.id,x:10,z:10,rot},p=Posts.create(M).worldPoint(b,item.attendantPost),f=M.footprint(b.id,b.x,b.z,rot);
  assert(p.x>=f.x*2&&p.x<=(f.x+f.w)*2&&p.z>=f.z*2&&p.z<=(f.z+f.h)*2,item.id);
  const exit=M.buildingPorts(b).find(p=>p.role==='exit');assert(exit);
  assert(Math.hypot(p.x-(exit.x+.5)*2,p.z-(exit.z+.5)*2)<4,item.id);
 }
}
const b={id:'coaster',x:5,z:5,rot:0},c={...b,x:20},w={roleId:'ride_attendant',record:{}},other={roleId:'ride_attendant',record:{}},workers=[w,other],a=A.create(M.items,workers),provider='ride-attendant-post';
a.sync([b,c]);assert(a.set(w,provider,b));assert(!a.set(other,provider,b));assert(!a.allows(w,provider,c));assert(!a.allows(other,provider,b));assert(a.allows(other,provider,c));
w.rest={phase:'resting'};a.sync([b,c]);assert.equal(a.assigned(provider,b),w);assert(!a.allows(other,provider,b));assert(a.set(w,provider,c));assert(a.allows(other,provider,b));assert(!a.allows(w,provider,b));
const record=JSON.parse(JSON.stringify(w.record));assert.deepEqual(A.normalize(record.assignment,w.roleId,[b,c],M.items,new Set()),record.assignment);
assert.equal(A.normalize(record.assignment,'mechanic',[b,c],M.items,new Set()),undefined);
const claimed=new Set();assert(A.normalize(record.assignment,w.roleId,[b,c],M.items,claimed));assert.equal(A.normalize(record.assignment,w.roleId,[b,c],M.items,claimed),undefined);
const moved={...c,z:18};A.moved([w.record],c,moved);a.sync([b,moved]);assert.equal(a.assigned(provider,moved),w);a.sync([b]);assert.equal(w.record.assignment,undefined);
a.set(other,provider,b);a.clear(other);assert.equal(a.assigned(provider,b),null);
console.log('OPS-03E/F: all operational ride posts, rotation, exclusive intent, welfare, reassignment, normalization, move and removal passed.');

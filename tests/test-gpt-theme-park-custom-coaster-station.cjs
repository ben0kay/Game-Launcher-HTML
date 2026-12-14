'use strict';
const assert=require('node:assert/strict');
const Geometry=require('../games/gpt-theme-park/assets/models/geometry.js');
const Station=require('../games/gpt-theme-park/assets/models/rides/custom-coaster-station.js');
const {design}=Station;
const verts=[];
const builder=Station.create(Geometry.create(()=>verts));
for(const [x,z] of [[0,0],[13,-21]]){
 verts.length=0;builder.build({x,z});
 assert(verts.length>0&&verts.length%30===0);
 for(let i=0;i<verts.length;i+=10){
  const [X,Y,Z]=verts.slice(i,i+3);
  assert(verts.slice(i,i+10).every(Number.isFinite));
  assert(Math.abs(X-x)<=design.w+1e-8,'station X exceeds footprint');
  assert(Y>=0&&Y<=design.height,'station Y exceeds height');
  assert(Math.abs(Z-z)<=design.h+1e-8,'station Z exceeds footprint');
 }
}
assert.equal(design.track.anchors.entry.x,-design.w);
assert.equal(design.track.anchors.exit.x,design.w);
assert.equal(design.track.anchors.entry.z,design.track.centerZ);
assert.equal(design.track.anchors.exit.y,design.track.railY);
assert.equal(design.ports.length,2);
console.log('Custom coaster station static bounds and socket metadata passed');

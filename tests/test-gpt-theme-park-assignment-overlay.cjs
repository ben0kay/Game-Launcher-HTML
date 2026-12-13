'use strict';
const assert=require('node:assert/strict');
const O=require('../games/gpt-theme-park/rendering/overlays.js');
const M=require('../games/gpt-theme-park/model.js');
const calls=[];
const renderer=O.create({box:(...args)=>calls.push(args),quad(){},tri(){}},M,{});
for(const item of Object.values(M.items).filter(i=>i.attendantPost)){
 assert(Number.isFinite(item.height)&&item.height>0,item.id);
 for(let rot=0;rot<4;rot++){
  calls.length=0;
  const f=M.footprint(item.id,10,20,rot);
  renderer.makeGhost({assignmentFootprints:[{...f,height:item.height}]});
  assert.equal(calls.length,20,item.id);
  assert(calls.every(c=>c.slice(0,6).every(Number.isFinite)&&c[4]>0));
  assert(Math.max(...calls.map(c=>c[1]+c[4]))>item.height);
  assert(Math.min(...calls.map(c=>c[0]-c[3]/2))<f.x*2);
  assert(Math.max(...calls.map(c=>c[0]+c[3]/2))>(f.x+f.w)*2);
  assert(Math.min(...calls.map(c=>c[2]-c[5]/2))<f.z*2);
  assert(Math.max(...calls.map(c=>c[2]+c[5]/2))>(f.z+f.h)*2);
  assert(calls.every(c=>c[6]==='#75ff9a'||c[6]==='#c6ffcd'));
 }
}
calls.length=0;renderer.makeGhost({assignmentFootprints:[]});assert.equal(calls.length,0);
renderer.makeGhost({assignmentFootprints:[{x:1,z:2,w:3,h:4}]});assert.equal(calls.length,8);
calls.length=0;renderer.makeGhost({f:{x:1,z:2,w:3,h:4},ok:false});assert.equal(calls.length,8);assert(calls.every(c=>c[6]==='#ee6c6c'));
console.log('OPS-03H.2: full-height rotated assignment boxes, empty selection, legacy height fallback and unchanged placement outlines passed.');

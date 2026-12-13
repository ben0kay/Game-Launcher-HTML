'use strict';
const assert=require('node:assert/strict');
const D=require('../games/gpt-theme-park/assets/models/environment/title-diorama.js');
const G=require('../games/gpt-theme-park/assets/models/geometry.js');
let verts=[],uploads=0;
const geo=G.create(()=>verts,10),stub=(x,z)=>geo.box(x,0,z,.2,1,.2,geo.palette.cream);
const wheelRim=(x,y,z,r)=>geo.rod([x-r,y,z],[x+r,y,z],.08,geo.palette.dark);
const scene=D.create(geo,stub,stub,stub,stub,stub,wheelRim);
const upload=make=>{verts=[];make();assert(verts.length>0&&verts.every(Number.isFinite));return {id:++uploads,count:verts.length/10}};
const prepared=scene.prepare(upload,()=>geo.box(0,0,0,1,1,2,geo.palette.red));
const count=uploads;
function frame(phase,compact=false){
 const draws=[];prepared.draw((m,...args)=>{
  assert(m.count>0);
  for(const value of args){if(typeof value==='number')assert(Number.isFinite(value));if(value&&typeof value==='object'&&!Array.isArray(value))assert([value.x,value.y,value.z,...value.side,...value.up,...value.forward].every(Number.isFinite))}
  draws.push([m.id,args]);
 },phase,compact);return draws;
}
const atRest=frame(0),moving=frame(1.25);
const M=require('../games/gpt-theme-park/model.js');
assert.equal(M.prefs({motion:false}).menuMotion,true);
assert.equal(M.prefs({menuMotion:false}).menuMotion,false);
assert.equal(M.prefs(null,true).menuMotion,false);
assert.equal(M.prefs({menuMotion:true},true).menuMotion,true,'explicit menu choice overrides reduced-motion default');
const walkers=draws=>draws.slice(7,13).map(([,args])=>args[5]);
const start=walkers(frame(0)),after=walkers(frame(.15));
assert.equal(start.length,6);
for(let i=0;i<6;i++)assert(Math.hypot(after[i].x-start[i].x,after[i].z-start[i].z)>.5,'each walker moves in one second');
assert.notDeepEqual(atRest,moving);assert.deepEqual(frame(0),atRest);
assert.equal(frame(1.25,true).length,moving.length-2);
for(let i=0;i<200;i++){const calls=frame(i*Math.PI/100);assert(calls.length<=17);assert(calls.length>=15)}
assert.equal(uploads,count,'menu motion must not upload geometry');
console.log('Title diorama cached geometry, finite animation poses, static repeatability and compact crowd passed.');

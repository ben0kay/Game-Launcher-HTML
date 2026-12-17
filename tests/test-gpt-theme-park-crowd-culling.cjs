'use strict';
const assert=require('node:assert/strict'),Camera=require('../games/gpt-theme-park/rendering/camera.js'),C=require('../games/gpt-theme-park/rendering/crowd.js'),B=require('../games/gpt-theme-park/rendering/mesh-buffers.js');
const model={STARTER:{x:0,z:0,w:80,h:80},FRONTAGE:{},TILE:2};
for(const [w,h] of [[2552,922],[390,844],[761,761],[1914,691]]){
 const camera=Camera.create({clientWidth:w,clientHeight:h,getBoundingClientRect:()=>({width:w,height:h,left:0,top:0})},model);
 camera.focusAt(40,40,false);camera.zoom(.01);
 for(let rot=0;rot<8;rot++){
  const uniforms={},gl={uniform4f:(k,...v)=>uniforms[k]=v,uniform3f:(k,...v)=>uniforms[k]=v,uniform2f:(k,...v)=>uniforms[k]=v},loc=Object.fromEntries(['uRight','uUp','uForward','uCenter','uScale','uOffset','uClip'].map(k=>[k,k]));
  camera.applyProjection(gl,loc,false,w,h);
  const test=camera.sphereVisibility(w,h,8),r=uniforms.uRight,u=uniforms.uUp,f=uniforms.uForward;
  const center=uniforms.uCenter,hw=1/uniforms.uScale[0],hh=1/uniforms.uScale[1],margin=16*hh/h;
  const point=(a,b,d=0)=>center.map((v,i)=>v+a*r[i]+b*u[i]+d*f[i]);
  for(const sign of [-1,1]){
   assert(test(...point(sign*(hw+margin+2.49),0),2.5),'edge overlap');
   assert(!test(...point(sign*(hw+margin+2.51),0),2.5),'outside horizontal');
   assert(test(...point(0,sign*(hh+margin+2.49)),2.5),'elevated/vertical edge');
   assert(!test(...point(0,sign*(hh+margin+2.51)),2.5),'outside vertical');
  }
  assert(test(...point(0,0,30),2.5));assert(test(NaN,0,0,2.5));assert(test(1000,0,0,Infinity));
  camera.rotate(Math.PI/4);
 }
}
let builds=0,uploads=0,bytes=0;
const T={create(){const cache=new Map();return {guestTemplate(g){if(!cache.has(g.id)){builds++;cache.set(g.id,new Float32Array(30).fill(.1))}return cache.get(g.id)},prune(active){for(const id of cache.keys())if(!active.has(id))cache.delete(id)},clear(){cache.clear()}}}};
const renderer=C.create({createBuffer:()=>({}),bufferUpload(_b,data){uploads++;bytes=data.byteLength}},0,{},T,B);
const base={y:0,z:0,scale:1,heading:0,walk:0,stage:'wandering',mobility:'walking'};
const people=[{...base,id:1,x:0},{...base,id:2,x:50},{...base,id:3,x:0,hidden:true},{...base,id:4,x:0,y:15,stage:'riding',rideBasis:{right:[0,1,0],up:[1,0,0],forward:[0,0,-1]}}];
const counts={},prof={mark:()=>0,end(){},count(k,v){counts[k]=(counts[k]??0)+v}};
const near=x=>Math.abs(x)<10,far=x=>x>40;
assert.equal(renderer.upload(people,true,false,prof,true,near).count,6);
assert.equal(counts.eligiblePeople,3);assert.equal(counts.culledPeople,1);assert.equal(counts.visiblePeople,2);assert.equal(builds,2);assert.equal(bytes,6*28);
assert.equal(renderer.upload(people,true,false,null,false,far).count,3);assert.equal(builds,3);
assert.equal(renderer.upload(people,true,false,null,true,near).count,6);assert.equal(builds,3,'offscreen cache preserved');
const oldUploads=uploads;assert.equal(renderer.upload(people,true,false,null,true,()=>false).count,0);assert.equal(uploads,oldUploads,'zero survivors means zero upload');
assert.equal(renderer.upload(people,true,false,null,true,null).count,9);assert.equal(builds,3);
people.splice(1,1);renderer.upload(people,true,false,null,true,near);people.push({...base,id:2,x:50});renderer.upload(people,true,false,null,true,far);assert.equal(builds,4,'departures pruned');
assert.equal(C.characterRadius({scale:.72}),2.5);assert.equal(C.characterRadius({scale:2}),5);
console.log('Crowd culling: orthographic shader parity, viewport edges, orbit, elevated poses, cache, toggles and zero uploads passed.');

 // RED-CROWD overview: three triangles, no per-person frustum/atlas work.
 {
  let builds=0,poses=0,prepares=0,uploaded;
  const T={create(){return {guestTemplate(){builds++;return new Float32Array(30).fill(.1)},prune(){},clear(){}}}};
  const r=C.create({createBuffer:()=>({}),bufferUpload(_b,data){uploaded=new Float32Array(data.slice().buffer)}},0,{},T,B);
  const b={rx:1,rz:0,ux:0,uy:1,uz:0,nx:0,ny:0,nz:1,minW:.5,minH:.75};
  const g=[{...base,id:1,x:0,shirt:'#ff0000',hair:'#ffffff',appearance:{hairColor:'#0000ff'}},{...base,id:2,x:10,shirt:'#00ff00',hair:'#ffff00'},{...base,id:3,x:5,hidden:true}];
  const gpu={prepare(ps,ts,a,w,p,changed){prepares++;if(prepares===1)assert(changed);return new Set(ps)},atlasBytes:1024,budget:2048};
  const pos=g=>{poses++;return g},never=()=>{throw Error('Unexpected individual frustum')};
  const counters={},prof={mark:()=>0,end(){},count(k,v){counters[k]=v}};
  const render=(selected=[])=>r.upload(g,false,true,prof,true,never,gpu,{billboard:b,selected},null,pos);
  assert.equal(render().count,18);assert.equal(builds,0);assert.equal(prepares,0);assert.equal(poses,2);assert.equal(counters.lodUltraPeople,2);assert.equal(counters.lodUltraTriangles,6);assert.equal(counters.characterTriangles,6);assert.equal(uploaded[3],1);assert.equal(uploaded[4],0);assert.equal(uploaded[9*7+4],1);
  for(let j=6;j<9;j++)assert.deepEqual(Array.from(uploaded.slice(j*7+3,j*7+6)),[0,0,1]);
  for(let j=15;j<18;j++)assert.deepEqual(Array.from(uploaded.slice(j*7+3,j*7+6)),[1,1,0]);
  assert.deepEqual(Array.from(uploaded.slice(6*7,6*7+3)),Array.from(uploaded.slice(5*7,5*7+3)));
  assert.deepEqual(Array.from(uploaded.slice(7*7,7*7+3)),Array.from(uploaded.slice(2*7,2*7+3)));
  assert(uploaded[8*7+1]>uploaded[7*7+1]);
  for(let i=0;i<uploaded.length;i++)if(i%7!==6)assert(Number.isFinite(uploaded[i]));
  assert.deepEqual(Array.from(uploaded.slice(0,3)),Array.from(uploaded.slice(3*7,3*7+3)));
  assert.equal(render([1]).count,12);assert.equal(builds,1);assert.equal(counters.lodUltraPeople,1);assert.equal(counters.lodHighPeople,1);assert.equal(counters.lodUltraTriangles,3);assert.equal(counters.characterTriangles,4);
  r.upload(g,false,false,null,true,null,gpu,null,null,pos);assert.equal(prepares,1);
  poses=0;r.upload(g,false,false,null,true,null,gpu,null,null,pos);assert.equal(poses,0);
  assert(C.overviewDetail(4.5));assert(!C.overviewDetail(4.5001));
  assert(!C.overviewDetail(5));assert(C.overviewDetail(5,true));
  assert(C.overviewDetail(5.4999,true));assert(!C.overviewDetail(5.5,true));
  assert(!C.overviewDetail(5.4999,false));assert(C.overviewDetail(4.5,false));
  for(const invalid of [0,-1,NaN,Infinity,undefined]){assert(!C.overviewDetail(invalid));assert(!C.overviewDetail(invalid,true));}
 }
 console.log('RED-CROWD: ultra-low batch, hidden/selected people, GPU resume, no redundant pose or frustum checks passed.');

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

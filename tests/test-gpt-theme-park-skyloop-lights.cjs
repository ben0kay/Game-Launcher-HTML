'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park');
const M=require(path.join(dir,'model.js')),C=require(path.join(dir,'assets/tracks/coaster.js')),G=require(path.join(dir,'assets/models/geometry.js')),L=require(path.join(dir,'rendering/ground-lights.js'));
const Models=new Function(fs.readFileSync(path.join(dir,'assets/models/rides/coaster.js'),'utf8')+'\nreturn ParkCoasterModels')();
const item=M.items.coaster,lights=item.lights,key=(x,z)=>x.toFixed(4)+':'+z.toFixed(4);
const posts=new Set(C.fencePanels(item.ports).flatMap(p=>[key(...p.a),key(...p.b)]));
assert.equal(lights.length,20);assert.equal(new Set(lights.map(l=>key(l.x,l.z))).size,20);
for(const l of lights){
 assert(posts.has(key(l.x,l.z)),'light must be mounted on a real fence post');
 assert.equal(l.color,'#8beaff');assert.equal(l.radius,2.4);assert.equal(l.strength,.24);
 if(l.z===11.9)for(const p of item.ports)assert(Math.abs(l.x-((p.x+.5)*2-12))>=1.18-1e-8);
}
// Real geometry: all fixture caps are emitted at the same authored points, with
// unchanged positions, vertex count and construction delays when lighting is disabled.
let vertices=[];const geo=G.create(()=>vertices);
const capture=(asset,part)=>{vertices=[];const model=Models.create(geo,{items:{coaster:asset}},C,{});const delays=model.coaster.build({x:20,z:20,part});return {vertices:vertices.slice(),delays}};
for(const part of [null,'station','site','track']){
 const lit=capture(item,part),plain=capture({...item,lights:[]},part);
 assert.equal(lit.vertices.length,plain.vertices.length);assert.deepEqual(lit.delays,plain.delays);
 const caps=new Map();
 for(let i=0;i<lit.vertices.length;i+=10){
  const a=lit.vertices,b=plain.vertices;
  assert(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]);
  if(Math.floor(a[i+9]/2)!==G.materials.emissive.id||Math.floor(b[i+9]/2)===G.materials.emissive.id)continue;
  const light=lights.find(l=>Math.abs(a[i]-20-l.x)<=.081&&Math.abs(a[i+2]-20-l.z)<=.081);
  assert(light,'emissive cap belongs to an authored light');assert(a[i+1]>=1.13-1e-8&&a[i+1]<=1.22+1e-8);
  caps.set(key(light.x,light.z),true);
 }
 assert.equal(caps.size,part===null||part==='track'?20:0);
}
// Ground decals follow the same points in all rotations; no lights before completion.
let data=[],draws=[],uploads=0,releases=0;
const gl={enable(){},disable(){},blendFuncSeparate(){},depthMask(){},uniform1f(){}};
const pass=L.create(gl,{},M,{getVertices:()=>data,upload:fn=>{data=[];const tint=fn();return {data,tint,id:++uploads}},release:()=>releases++});
let rev=0;
function render(builds,night=1){draws=[];pass.draw(builds,++rev,night,()=>true,m=>draws.push(m));return draws}
for(let rot=0;rot<4;rot++){
 const b={id:'coaster',x:6,z:8,rot},cx=24,cz=28,a=rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
 assert.equal(render([b],0).length,0);assert.equal(render([{...b,completesAt:999}]).length,0);
 const meshes=render([b]),actual=[];
 for(const mesh of meshes)for(let i=0;i<mesh.data.length;i+=60){
  const v=mesh.data.slice(i,i+60),xs=v.filter((_,j)=>j%10===0),zs=v.filter((_,j)=>j%10===2);
  actual.push([(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2]);
  assert(mesh.tint.slice(i/10,i/10+6).every(t=>t===0x8beaff+1));
 }
 assert.equal(actual.length,20);
 for(const l of lights)assert(actual.some(([x,z])=>Math.abs(x-(cx+l.x*c-l.z*s))<1e-8&&Math.abs(z-(cz+l.x*s+l.z*c))<1e-8));
 const count=uploads;assert.deepEqual(render([b,{id:'tree',x:1,z:1,rot:0}]),meshes);assert.equal(uploads,count);
}
assert.equal(render([]).length,0);assert(releases>0);pass.clear();
console.log('Skyloop: 20 cyan fence caps, identical geometry/stage delays, all rotations, batched night pools and cleanup passed.');

'use strict';
const assert=require('node:assert/strict');
const Model=require('../games/gpt-theme-park/model.js');
const GroundLights=require('../games/gpt-theme-park/rendering/ground-lights.js');
const calls=[],draws=[];
let verts=[],uploads=0,releases=0;
const gl={
 BLEND:'blend',SRC_ALPHA:'source alpha',ONE:'one',ZERO:'zero',
 enable:key=>calls.push(['enable',key]),disable:key=>calls.push(['disable',key]),
 blendFuncSeparate:(...args)=>calls.push(['blend',...args]),
 depthMask:value=>calls.push(['depth',value]),
 uniform1f:(key,value)=>calls.push([key,value])
};
const pass=GroundLights.create(gl,{uGroundLight:'night'},Model,{
 getVertices:()=>verts,
 upload:build=>{verts=[];build();return {id:++uploads,data:verts}},
 release:()=>{releases++}
});
const lantern={id:'lantern',x:3,z:4,rot:0},tall={id:'tall_lamp',x:4,z:4,rot:0};
const distant={id:'lantern',x:30,z:4,rot:0};
const park=[lantern,tall,distant,{id:'tree',x:5,z:4,rot:0}];
const render=(builds,revision,night)=>pass.draw(builds,revision,night,x=>x<24,mesh=>draws.push(mesh));
render(park,1,0);
assert.equal(uploads,0);
assert.deepEqual(calls,[]);
render(park,1,.5);
assert.equal(uploads,1,'only one visible chunk uploads');
assert.equal(draws[0].data.length,120,'two fixtures share a single draw with six vertices each');
assert(draws[0].data[1]>.165,'light sits above standard paving');
for(const [i,id,radius,strength] of [[0,'lantern',2.9375,.30],[1,'tall_lamp',5.55,.32]]){
 const data=draws[0].data.slice(i*60,(i+1)*60);
 const xs=data.filter((_,j)=>j%10===0),zs=data.filter((_,j)=>j%10===2);
 assert.equal(Model.items[id].groundLight.radius,radius);
 assert(Math.abs(Math.max(...xs)-Math.min(...xs)-2*radius)<1e-8);
 assert(Math.abs(Math.max(...zs)-Math.min(...zs)-2*radius)<1e-8);
 assert(data.filter((_,j)=>j%10===5).every(s=>s===strength));
}
assert.deepEqual(calls,[['enable','blend'],['blend','source alpha','one','zero','one'],['depth',false],['night',.5],['night',0],['depth',true],['disable','blend']]);
render([...park,{id:'tree',x:7,z:4,rot:0}],2,1);
assert.equal(uploads,1,'unrelated placement keeps the light mesh');
assert.equal(draws[1],draws[0]);
render([tall,distant],3,1);
assert.equal(uploads,2);
assert.equal(releases,1);
assert.equal(draws[2].data.length,60,'bulldozed lamp removes its light');
pass.clear();
assert.equal(releases,2);
console.log('Ground light daylight skip, culling, batching, reuse, removal and GL state verified.');

 // Geometry heights use real mesh primitives, not only metadata.
 {
  const G=require('../games/gpt-theme-park/assets/models/geometry.js');
  const D=require('../games/gpt-theme-park/assets/models/decor.js');
  const T=require('../games/gpt-theme-park/assets/models/scenery-tools.js');
  let vertices=[];const geo=G.create(()=>vertices),models=D.create(geo,T);
  for(const [id,height,halfWidth] of [['lantern',2.7625,.29],['tall_lamp',4.98,.73]]){
   vertices=[];models.variants[id](id,0,0);
   const xs=vertices.filter((_,i)=>i%10===0),ys=vertices.filter((_,i)=>i%10===1),zs=vertices.filter((_,i)=>i%10===2);
   assert(vertices.every(Number.isFinite));assert(Math.abs(Math.max(...ys)-height)<1e-8);
   assert(Math.abs(Model.items[id].height-height)<1e-8);
   assert(Math.max(...xs)<=halfWidth+1e-8&&Math.min(...xs)>=-halfWidth-1e-8);
   assert(Math.max(...zs)<1&&Math.min(...zs)>-1);
   assert.equal(Model.items[id].w,1);assert.equal(Model.items[id].h,1);
  }
 }
 console.log('Taller lamp geometry, declared heights and scaled light pools passed.');

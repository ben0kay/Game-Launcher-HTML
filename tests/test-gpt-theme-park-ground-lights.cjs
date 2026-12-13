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

'use strict';
const assert=require('node:assert/strict'),Buffers=require('../games/gpt-theme-park/rendering/mesh-buffers.js');
function exercise(make){
 const events=[];let serial=0,bound=null;const live=new Map();
 const gl={ARRAY_BUFFER:'array',STATIC_DRAW:'static',DYNAMIC_DRAW:'dynamic',
 createBuffer(){const b={id:++serial};live.set(b,0);events.push(['create',b.id]);return b},
 bindBuffer(target,b){bound=b;events.push(['bind',target,b?.id??null])},
 bufferData(target,data,usage){if(!live.has(bound))throw Error('upload to dead buffer');live.set(bound,data.byteLength);events.push(['upload',target,bound.id,usage,Array.from(new Uint8Array(data.buffer,data.byteOffset,data.byteLength))])},
 deleteBuffer(b){live.delete(b);events.push(['delete',b?.id??null])}};
 let api;
 function upload(spec,existing=null){const buffer=existing?.buffer??api.createBuffer(),data=Uint8Array.from(spec.bytes);api.bufferUpload(buffer,data,spec.dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);const delayBuffer=spec.delays?api.createBuffer():null;if(delayBuffer)api.bufferUpload(delayBuffer,new Float32Array(spec.delays),gl.STATIC_DRAW);return {buffer,count:spec.bytes.length,delayBuffer}}
 api=make(gl,upload);
 const stats=[];function capture(label){const bytes=[...live.values()].reduce((a,b)=>a+b,0);if(api.bufferBytes!==bytes)throw Error(label+' byte accounting');stats.push([label,api.bufferBytes,events.length,live.size])}
 let world=upload({bytes:[1,2,3,4,5,6]});capture('static');
 let people=upload({bytes:[3,4,5],dynamic:true});capture('dynamic');
 const id=people.buffer;people=upload({bytes:[2,8,4,7,0,6,1],dynamic:true},people);if(people.buffer!==id)throw Error('reuse');capture('grow');
 people=upload({bytes:[9],dynamic:true},people);capture('shrink');
 const start=events.length;capture('unchanged');if(events.length!==start)throw Error('unchanged upload');
 let build=upload({bytes:[1,4,2,8],delays:[0,.25,.75]});capture('construction');
 build=api.replace(build,{bytes:[9,8,7,6,5],delays:[0,.5]},upload);capture('replace geometry and aux');
 world=api.replace(world,{bytes:[1,1,2]},upload);capture('replace static');
 let water=upload({bytes:[1,2],delays:[0,2,4]});capture('water distance');
 for(const m of [world,build,water,people]){api.releaseBuffer(m.buffer);if(m.delayBuffer)api.releaseBuffer(m.delayBuffer);capture('release')}
 api.releaseBuffer(null);capture('null release');
 return {events,stats};
}
const actual=exercise(gl=>Buffers.create(gl));
// Captured from v0.5.121's original buffer lifecycle and replace functions.
assert.deepEqual(actual,{"events":[["create",1],["bind","array",1],["upload","array",1,"static",[1,2,3,4,5,6]],["create",2],["bind","array",2],["upload","array",2,"dynamic",[3,4,5]],["bind","array",2],["upload","array",2,"dynamic",[2,8,4,7,0,6,1]],["bind","array",2],["upload","array",2,"dynamic",[9]],["create",3],["bind","array",3],["upload","array",3,"static",[1,4,2,8]],["create",4],["bind","array",4],["upload","array",4,"static",[0,0,0,0,0,0,128,62,0,0,64,63]],["delete",3],["delete",4],["create",5],["bind","array",5],["upload","array",5,"static",[9,8,7,6,5]],["create",6],["bind","array",6],["upload","array",6,"static",[0,0,0,0,0,0,0,63]],["delete",1],["create",7],["bind","array",7],["upload","array",7,"static",[1,1,2]],["create",8],["bind","array",8],["upload","array",8,"static",[1,2]],["create",9],["bind","array",9],["upload","array",9,"static",[0,0,0,0,0,0,0,64,0,0,128,64]],["delete",7],["delete",5],["delete",6],["delete",8],["delete",9],["delete",2],["delete",null]],"stats":[["static",6,3,1],["dynamic",9,6,2],["grow",13,8,2],["shrink",7,10,2],["unchanged",7,10,2],["construction",23,16,4],["replace geometry and aux",20,24,4],["replace static",17,28,4],["water distance",31,34,6],["release",28,35,5],["release",15,37,3],["release",1,39,1],["release",0,40,0],["null release",0,41,0]]});
const released=[],gl={createBuffer:()=>({}),deleteBuffer:b=>released.push(b),bindBuffer(){},bufferData(){},ARRAY_BUFFER:1};
const a=Buffers.create(gl),b=Buffers.create(gl),primary=a.createBuffer(),aux=a.createBuffer();
a.bufferUpload(primary,new Uint8Array(7),0);a.bufferUpload(aux,new Uint8Array(3),0);
assert.equal(a.bufferBytes,10);assert.equal(b.bufferBytes,0);a.releaseMesh({buffer:primary,delayBuffer:aux});assert.deepEqual(released,[primary,aux]);assert.equal(a.bufferBytes,0);
console.log('GPU buffer lifecycle: exact allocation, upload, reuse, replacement and release trace; byte accounting and independent contexts passed.');

// Static mesh attributes use six floats, four packed bytes and a separate scalar.
const attributes=[],layoutGL={
 ARRAY_BUFFER:1,FLOAT:2,UNSIGNED_BYTE:3,
 bindBuffer:(...args)=>attributes.push(['bind',...args]),
 enableVertexAttribArray:()=>{},
 vertexAttribPointer:(...args)=>attributes.push(['attribute',...args]),
 disableVertexAttribArray:index=>attributes.push(['disable',index]),
 vertexAttrib1f:(...args)=>attributes.push(['constant',...args])
};
const layout=Buffers.create(layoutGL),loc={aPos:0,aColor:1,aNormalShade:2,aDelay:3};
layout.bindAttributes({buffer:'mesh',delayBuffer:'aux'},loc,true);
assert.deepEqual(attributes,[
 ['bind',1,'mesh'],['attribute',0,3,2,false,28,0],['attribute',1,3,2,false,28,12],
 ['attribute',2,4,3,true,28,24],['bind',1,'aux'],['attribute',3,1,2,false,4,0]
]);
attributes.length=0;
layout.bindAttributes({buffer:'mesh'},loc,false);
assert.deepEqual(attributes,[
 ['bind',1,'mesh'],['attribute',0,3,2,false,28,0],['attribute',1,3,2,false,28,12],
 ['disable',3],['constant',3,0]
]);

'use strict';
const assert=require('node:assert/strict'),G=require('../games/gpt-theme-park/rendering/gpu-crowd.js'),B=require('../games/gpt-theme-park/rendering/mesh-buffers.js');
let textureUploads=[],draws=[],divisors=new Map(),deletes=0,bufferUploads=[],activeTexture,program;
const ext={drawArraysInstancedANGLE:(mode,start,n,count)=>draws.push([n,count]),vertexAttribDivisorANGLE:(a,d)=>divisors.set(a,d)};
const gl={MAX_VERTEX_TEXTURE_IMAGE_UNITS:1,MAX_VERTEX_ATTRIBS:2,MAX_TEXTURE_SIZE:3,NO_ERROR:0,TEXTURE0:0,TEXTURE1:1,STATIC_DRAW:1,DYNAMIC_DRAW:2,
 getExtension:n=>n==='ANGLE_instanced_arrays'?ext:{},getParameter:k=>k===3?4096:8,
 createShader:()=>({}),createProgram:()=>({}),createTexture:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,
 getAttribLocation:(_p,k)=>['aVertex','aPose','aWalk'].indexOf(k),getUniformLocation:(_p,k)=>k,getError:()=>0,
 texSubImage2D:(...a)=>textureUploads.push(Array.from(a.at(-1))),deleteTexture:()=>deletes++,activeTexture:n=>activeTexture=n,useProgram:p=>program=p};
const fake=new Proxy(gl,{get:(o,k)=>o[k]??(()=>{})});
const buffers={createBuffer:()=>({}),bufferUpload:(_b,data)=>bufferUploads.push(Array.from(data)),releaseBuffer(){}};
const gpu=G.create(fake,buffers,B);
const g=(id,extra={})=>({id,x:id,y:0,z:2,heading:.3,walk:.8,scale:1,stage:'wandering',...extra});
const people=[g(1),g(2),g(3,{stage:'riding'}),g(4,{rideBasis:{}})];
const t=n=>new Float32Array(Array.from({length:30},(_,i)=>i*.01+n));
const templates=people.map((_,i)=>t(i)),active=new Set(people.map(g=>g.id));
const counts={},prof={mark:()=>0,end(){},count(k,v){counts[k]=(counts[k]??0)+v}};
assert.equal(gpu.prepare(people,templates,active,true,prof).size,2);assert.equal(textureUploads.length,2);
assert.equal(textureUploads[0][0],templates[0][0]);assert.equal(textureUploads[1][0],templates[1][0]);
assert.equal(textureUploads[0][12],templates[0][3]);assert.equal(textureUploads[1][12],templates[1][3]);
const restore={};const stats=gpu.draw({applyProjection(){}},100,100,[1,1,1],true,prof,restore);
assert.equal(stats.triangles,2);assert.equal(stats.drawCalls,1);assert.equal(draws[0][1],2);
assert.equal(bufferUploads.at(-1).length,16);assert.equal(program,restore);assert.equal(activeTexture,0);assert([...divisors.values()].every(v=>v===0));
assert.equal(gpu.prepare(people,templates,active,true,prof).size,2);assert.equal(textureUploads.length,2);
gpu.prepare(people.slice(2),templates.slice(2),new Set([3,4]),true,prof);assert.equal(gpu.atlasBytes,0);assert.equal(deletes,1);
gpu.clear();assert.equal(gpu.atlasBytes,0);
const low=G.create(fake,buffers,{vertexStride:10,budget:1});assert.equal(low.prepare(people,templates,active,true,prof).size,0);low.clear();
const unsupported=G.create({...fake,getExtension:()=>null},buffers,B);assert.equal(unsupported.prepare(people,templates,active,true,prof).size,0);
assert(!G.supportedPose(g(5,{shopSeat:0})));assert(!G.supportedPose(g(6,{stage:'resting'})));
console.log('GPU crowd atlas distinct templates, batch, pose fallback, upload reuse, cleanup, budget and extension fallback passed.');

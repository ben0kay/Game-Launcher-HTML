'use strict';
const assert=require('node:assert/strict'),G=require('../games/gpt-theme-park/rendering/gpu-crowd.js'),B=require('../games/gpt-theme-park/rendering/mesh-buffers.js');
let textureUploads=[],draws=[],divisors=new Map(),deletes=0,bufferUploads=[],activeTexture,program;
const ext={drawArraysInstancedANGLE:(mode,start,n,count)=>draws.push([n,count]),vertexAttribDivisorANGLE:(a,d)=>divisors.set(a,d)};
const gl={MAX_VERTEX_TEXTURE_IMAGE_UNITS:1,MAX_VERTEX_ATTRIBS:2,MAX_TEXTURE_SIZE:3,NO_ERROR:0,TEXTURE0:0,TEXTURE1:1,STATIC_DRAW:1,DYNAMIC_DRAW:2,
 getExtension:n=>n==='ANGLE_instanced_arrays'?ext:{},getParameter:k=>k===3?4096:8,
 createShader:()=>({}),createProgram:()=>({}),createTexture:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,
 getAttribLocation:(_p,k)=>['aVertex','aPose','aWalk','aRight','aUp','aForward'].indexOf(k),getUniformLocation:(_p,k)=>k,getError:()=>0,
 texSubImage2D:(...a)=>textureUploads.push(Array.from(a.at(-1))),deleteTexture:()=>deletes++,activeTexture:n=>activeTexture=n,useProgram:p=>program=p};
const fake=new Proxy(gl,{get:(o,k)=>o[k]??(()=>{})});
const buffers={createBuffer:()=>({}),bufferUpload:(_b,data)=>bufferUploads.push(Array.from(data)),releaseBuffer(){}};
const gpu=G.create(fake,buffers,B);
const g=(id,extra={})=>({id,x:id,y:0,z:2,heading:.3,walk:.8,scale:1,stage:'wandering',...extra});
const people=[g(1),g(2),g(3,{stage:'riding'}),g(4,{rideBasis:{}})];
const t=n=>new Float32Array(Array.from({length:30},(_,i)=>i*.01+n));
const templates=people.map((_,i)=>t(i)),active=new Set(people.map(g=>g.id));
const counts={},prof={mark:()=>0,end(){},count(k,v){counts[k]=(counts[k]??0)+v}};
assert.equal(gpu.prepare(people,templates,active,true,prof).size,3);assert.equal(textureUploads.length,3);
assert.equal(textureUploads[0][0],templates[0][0]);assert.equal(textureUploads[1][0],templates[1][0]);
assert.equal(textureUploads[0][12],templates[0][3]);assert.equal(textureUploads[1][12],templates[1][3]);
const restore={};const stats=gpu.draw({applyProjection(){}},100,100,[1,1,1],true,prof,restore);
assert.equal(stats.triangles,3);assert.equal(stats.drawCalls,1);assert.equal(draws[0][1],3);
assert.equal(bufferUploads.at(-1).length,48);assert.equal(program,restore);assert.equal(activeTexture,0);assert([...divisors.values()].every(v=>v===0));
assert.equal(gpu.prepare(people,templates,active,true,prof).size,3);assert.equal(textureUploads.length,3);
gpu.prepare([],[],new Set(),true,prof);assert.equal(gpu.atlasBytes,0);assert.equal(deletes,1);
gpu.clear();assert.equal(gpu.atlasBytes,0);
const low=G.create(fake,buffers,{vertexStride:10,budget:1});assert.equal(low.prepare(people,templates,active,true,prof).size,0);low.clear();
const unsupported=G.create({...fake,getExtension:()=>null},buffers,B);assert.equal(unsupported.prepare(people,templates,active,true,prof).size,0);
assert(G.supportedPose(g(5,{shopSeat:0})));assert(G.supportedPose(g(6,{stage:'resting'})));assert(!G.supportedPose(g(7,{rideBasis:{}})));
console.log('GPU crowd atlas distinct templates, batch, pose fallback, upload reuse, cleanup, budget and extension fallback passed.');

const pose=new Float32Array(G.STRIDE),basis={right:[0,1,0],up:[-1,0,0],forward:[0,0,1]};
G.writeInstance(pose,0,g(9,{y:5,stage:'riding',rideBasis:basis}),7,true);
assert.equal(pose[0],9);assert.equal(pose[1],5);assert.equal(pose[3],7);assert.equal(pose[6],0);
assert.deepEqual(Array.from(pose.slice(7)),[0,1,0,-1,0,0,0,0,1]);
G.writeInstance(pose,0,g(10,{shopSeat:0}),0,true);assert.equal(pose[6],0);
G.writeInstance(pose,0,g(10,{mobility:'wheelchair'}),0,true);assert.equal(pose[6],0);
G.writeInstance(pose,0,g(10),0,true);assert(pose[6]>0);assert(pose[1]>0);
const Shaders=require('../games/gpt-theme-park/rendering/shaders.js'),world=Shaders.create(fake,{});
const sources=G.enhancedSources(world.vertex,world.fragment);assert(sources.vertex.includes('sourceNormal'));assert(sources.vertex.includes('materialResponse'));assert(sources.fragment.includes('groundTint'));assert(!sources.vertex.includes('attribute vec3 aPos'));assert(!G.enhancedSources('invalid','invalid'));
const enhanced=G.create(fake,buffers,{...B,worldVertex:world.vertex,worldFragment:world.fragment});
enhanced.configure(true);const start=textureUploads.length;
assert.equal(enhanced.prepare(people,templates,active,true,prof).size,3);
assert.equal(textureUploads[start].length,36);assert.equal(textureUploads[start][24],templates[0][6]);
let projection;enhanced.draw({applyProjection(...args){projection=args}},100,90,[1,1,1],true,prof,restore,{perspective:true,graphics:{},sun:{direction:[0,1,0],day:1},directional:true,reflection:0});
assert.equal(projection.length,4);assert.equal(projection[2],100);assert.equal(projection[3],90);
assert(enhanced.atlasBytes<3*G.PAGE_SIZE*3*16);
enhanced.configure(false);assert.equal(enhanced.atlasBytes,0);enhanced.clear();
console.log('GPU pose packing, shared enhanced shader, compact pages and POV projection passed.');

// Live atlas ceiling changes: increasing preserves templates; reducing below usage releases them.
const adjustable=G.create(fake,buffers,{vertexStride:10,budget:1});
assert.equal(adjustable.prepare(people,templates,active,true,prof).size,0);
adjustable.setBudget(G.BUDGET);assert.equal(adjustable.prepare(people,templates,active,true,prof).size,3);
const allocated=adjustable.atlasBytes,uploaded=textureUploads.length;
adjustable.setBudget(G.budgetFromMiB(512));assert.equal(adjustable.budget,512*1048576);assert.equal(adjustable.atlasBytes,allocated);
assert.equal(adjustable.prepare(people,templates,active,true,prof).size,3);assert.equal(textureUploads.length,uploaded);
adjustable.setBudget(1);assert.equal(adjustable.atlasBytes,0);assert.equal(adjustable.prepare(people,templates,active,true,prof).size,0);
adjustable.setBudget();assert.equal(adjustable.budget,G.BUDGET);assert.equal(G.budgetFromMiB(999),G.BUDGET);assert.equal(G.budgetFromMiB(undefined),G.BUDGET);adjustable.clear();
console.log('Live atlas budget changes, cached page reuse, safe shrink and default passed.');

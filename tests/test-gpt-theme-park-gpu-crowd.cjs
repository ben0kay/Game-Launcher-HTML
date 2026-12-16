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

// Multi-page consolidated bytes and offsets match original draws.
const pointerCalls=[];gl.vertexAttribPointer=(...args)=>pointerCalls.push(args);
const sample=Array.from({length:70},(_,i)=>g(100+i)),meshes=sample.map((_,i)=>t(i)),ids=new Set(sample.map(v=>v.id));
const oldBatch=G.create(fake,buffers,B),newBatch=G.create(fake,buffers,B),view={applyProjection(){}};
oldBatch.prepare(sample,meshes,ids,true,prof);let startUpload=bufferUploads.length,startDraw=draws.length;
const oldStats=oldBatch.draw(view,100,100,[1,1,1],true,prof,restore),oldBytes=bufferUploads.slice(startUpload).flat(),oldDraws=draws.slice(startDraw);
newBatch.setBatchOptions({singleUpload:true});newBatch.prepare(sample,meshes,ids,true,prof);startUpload=bufferUploads.length;startDraw=draws.length;pointerCalls.length=0;
assert.deepEqual(newBatch.draw(view,100,100,[1,1,1],true,prof,restore),oldStats);
assert.equal(bufferUploads.length-startUpload,1);assert.deepEqual(bufferUploads.at(-1),oldBytes);assert.deepEqual(draws.slice(startDraw),oldDraws);
assert.deepEqual(pointerCalls.filter(a=>a[0]===1).map(a=>a[5]),[0,32*64,64*64]);
newBatch.setBatchOptions({singleUpload:true,pack:true,pageCapacity:128});assert.equal(newBatch.atlasBytes,0);
assert.equal(newBatch.prepare(sample,meshes,ids,true,prof).size,70);assert.equal(newBatch.draw(view,100,100,[1,1,1],true,prof,restore).drawCalls,1);
assert(newBatch.atlasBytes<=newBatch.budget);newBatch.clear();oldBatch.clear();
const smallGl=new Proxy({...gl,getParameter:k=>k===3?128:8},{get:(o,k)=>o[k]??(()=>{})});
const bounded=G.create(smallGl,buffers,B);bounded.setBatchOptions({singleUpload:true,pack:true,pageCapacity:256});
assert.equal(bounded.prepare(sample,meshes,ids,true,prof).size,70);assert.equal(bounded.draw(view,100,100,[1,1,1],true,prof,restore).drawCalls,2);bounded.clear();
const packed=G.create(fake,buffers,B);packed.setBatchOptions({singleUpload:true,pack:true,pageCapacity:32});
const few=sample.slice(0,2);packed.prepare(few,meshes.slice(0,2),new Set(few.map(v=>v.id)),true,prof);
packed.prepare(sample.slice(0,12),meshes.slice(0,12),new Set(sample.slice(0,12).map(v=>v.id)),true,prof);
const survivors=[...sample.slice(0,2),...sample.slice(8,12)],survivorMeshes=[...meshes.slice(0,2),...meshes.slice(8,12)],survivorIds=new Set(survivors.map(v=>v.id));
for(let i=0;i<28;i++)packed.prepare(survivors,survivorMeshes,survivorIds,true,prof);
assert.equal(packed.draw(view,100,100,[1,1,1],true,prof,restore).drawCalls,1);assert.equal(packed.prepare(survivors,survivorMeshes,survivorIds,true,prof).size,6);packed.clear();
console.log('Consolidated bytes/offsets, larger pages, device cap and bounded compaction passed.');

// FOUND-01: gradual arrivals grow compatible pages instead of allocating eight slots repeatedly.
const stream=Array.from({length:200},(_,i)=>g(1000+i)),streamMeshes=stream.map((_,i)=>t(i));
function measureAtlas(renderer,people,templates,active){
 const metrics={},p={mark:()=>0,end(){},count(k,v){metrics[k]=(metrics[k]??0)+v}};
 const accepted=renderer.prepare(people,templates,active,true,p);
 return {accepted:accepted.size,...metrics};
}
const progressive=G.create(fake,buffers,B);progressive.setBatchOptions({singleUpload:true,pack:true,pageCapacity:128});
let atlas;
for(let count=2;count<=stream.length;count++){
 const visible=stream.slice(0,count);
 atlas=measureAtlas(progressive,visible,streamMeshes.slice(0,count),new Set(visible.map(v=>v.id)));
 assert(progressive.atlasBytes<=progressive.budget);
}
assert.equal(atlas.accepted,200);assert.equal(atlas.gpuAtlasPages,5);
assert.deepEqual([8,16,32,64,128].map(n=>atlas['gpuAtlasPages'+n]),[1,1,1,1,1]);
assert.equal(atlas.gpuAtlasSlots,248);assert.equal(atlas.gpuAtlasUsedSlots,200);
assert.equal(atlas.gpuBatches,5);assert.equal(progressive.draw(view,100,100,[1,1,1],true,prof,restore).drawCalls,5);
// A rare family remains small and offscreen templates survive camera changes.
const beforeZoom=progressive.atlasBytes,uploadsBeforeZoom=textureUploads.length,allIds=new Set(stream.map(v=>v.id));
measureAtlas(progressive,stream.slice(0,2),streamMeshes.slice(0,2),allIds);
atlas=measureAtlas(progressive,stream,streamMeshes,allIds);
assert.equal(progressive.atlasBytes,beforeZoom);assert.equal(textureUploads.length,uploadsBeforeZoom);assert.equal(atlas.accepted,200);
progressive.clear();assert.equal(progressive.atlasBytes,0);
const rare=G.create(fake,buffers,B);rare.setBatchOptions({pack:true,pageCapacity:128});
atlas=measureAtlas(rare,stream.slice(0,2),streamMeshes.slice(0,2),new Set(stream.slice(0,2).map(v=>v.id)));
assert.equal(atlas.gpuAtlasSlots,8);rare.clear();
// Budget pressure falls back rather than exceeding the hard ceiling.
const limited=G.create(fake,buffers,{...B,budget:96*12});limited.setBatchOptions({pack:true,pageCapacity:128});
atlas=measureAtlas(limited,stream,streamMeshes,allIds);assert(limited.atlasBytes<=96*12);assert(atlas.accepted<200);assert(atlas.accepted>0);limited.clear();
// Texture allocation failure must not admit unsupported instances or leak a page.
const failedGl=new Proxy({...gl,createTexture:()=>null},{get:(o,k)=>o[k]??(()=>{})});
const failedAtlas=G.create(failedGl,buffers,B);failedAtlas.setBatchOptions({pack:true,pageCapacity:128});
atlas=measureAtlas(failedAtlas,stream.slice(0,2),streamMeshes.slice(0,2),new Set(stream.slice(0,2).map(v=>v.id)));
assert.equal(atlas.accepted,0);assert.equal(failedAtlas.atlasBytes,0);failedAtlas.clear();
// The actual texture cap is a power of two in slots, including enhanced 3-row templates.
const capped=G.create(smallGl,buffers,{...B,worldVertex:world.vertex,worldFragment:world.fragment});capped.configure(true);capped.setBatchOptions({pack:true,pageCapacity:256});
atlas=measureAtlas(capped,stream,streamMeshes,allIds);assert.equal(atlas.gpuAtlasPageCapacity,32);assert.equal(atlas.accepted,200);assert(atlas.gpuAtlasPages32>0);capped.clear();
console.log('FOUND-01 progressive allocation, capacity histogram, zoom reuse, memory and texture bounds, allocation fallback and reset passed.');

// Identity-based removal of replaced visitors even if the numeric ID is reused.
const life=G.create(fake,buffers,B);life.setBatchOptions({singleUpload:true,pack:true,pageCapacity:128});
const members=[g(900),g(901)],memberMeshes=[t(0),t(1)],membership=new Map(members.map(g=>[g.id,g]));
let lifeStats=measureAtlas(life,members,memberMeshes,membership);assert.equal(lifeStats.gpuAtlasUsedSlots,2);
const previousUploadCount=textureUploads.length,pruneCounts={},lprof={mark:()=>0,end(){},count(k,v){pruneCounts[k]=(pruneCounts[k]??0)+v}};
for(let i=0;i<10;i++)assert.equal(life.prepare(members,memberMeshes,membership,true,lprof,false).size,2);
assert.equal(textureUploads.length,previousUploadCount);assert.equal(pruneCounts.gpuPrunePasses??0,0);
members[0]=g(900,{x:9});memberMeshes[0]=t(9);membership.set(900,members[0]);
lifeStats=measureAtlas(life,members,memberMeshes,membership);assert.equal(lifeStats.gpuAtlasUsedSlots,2);assert.equal(lifeStats.accepted,2);assert.equal(textureUploads.length,previousUploadCount+1);
assert.equal(life.draw(view,100,100,[1,1,1],true,prof,restore).drawCalls,1);life.clear();
console.log('FOUND-02 stable GPU membership, replaced identity, flat instance pairs and exact upload reuse passed.');

assert.equal(G.BUDGET,256*1048576,'default atlas budget');

// Appearance replacement retires just its own GPU entry; other visible/offscreen slots remain valid.
const wardrobe=G.create(fake,buffers,B),pair=[g(9001),g(9002)],pairMeshes=[t(1),t(2)],pairIds=new Map(pair.map(p=>[p.id,p]));
assert.equal(wardrobe.prepare(pair,pairMeshes,pairIds,true,prof).size,2);
const wardrobeBytes=wardrobe.atlasBytes,wardrobeUploads=textureUploads.length;
assert(wardrobe.retireTemplate(pairMeshes[0]));assert(!wardrobe.retireTemplate(pairMeshes[0]));
assert.equal(wardrobe.atlasBytes,wardrobeBytes);
pairMeshes[0]=t(3);assert.equal(wardrobe.prepare(pair,pairMeshes,pairIds,true,prof,false).size,2);
assert.equal(textureUploads.length,wardrobeUploads+1,'only replacement uploaded');
assert(wardrobe.retireTemplate(pairMeshes[0]));assert(wardrobe.retireTemplate(pairMeshes[1]));assert.equal(wardrobe.atlasBytes,0);wardrobe.clear();
console.log('MERCH-01 targeted atlas retirement, slot reuse and empty-page cleanup passed.');

// ASTRA-04C.1: retained ordered GPU membership, with original rebuild fallback.
{
 const original=G.create(fake,buffers,B),retained=G.create(fake,buffers,B);
 const setOptions=(renderer,retainMembership)=>renderer.setBatchOptions({singleUpload:true,pack:true,pageCapacity:128,retainMembership});
 setOptions(original,false);setOptions(retained,true);
 const members=Array.from({length:8},(_,i)=>g(10000+i)),meshes=members.map((_,i)=>t(i)),live=new Map(members.map(v=>[v.id,v]));
 let visible=members.slice(),shownMeshes=meshes.slice(),changed=true,expectReuse=false,reused=0,rebuilds=0;
 function step(){
  const report={},p={mark:()=>0,end(){},count(k,v){report[k]=(report[k]??0)+v}};
  const old=original.prepare(visible,shownMeshes,live,true,null,changed);
  const next=retained.prepare(visible,shownMeshes,live,true,p,changed);
  assert.deepEqual([...next],[...old],'accepted membership and order');
  const begin=bufferUploads.length,oldDraw=original.draw(view,100,100,[1,1,1],true,null,restore),oldData=bufferUploads.slice(begin).flat();
  const from=bufferUploads.length,nextDraw=retained.draw(view,100,100,[1,1,1],true,null,restore);
  assert.deepEqual(nextDraw,oldDraw,'batch and triangle parity');assert.deepEqual(bufferUploads.slice(from).flat(),oldData,'dynamic transforms and slot parity');
  assert.equal(report.gpuBatchReuseFrames??0,expectReuse?1:0);
  assert.equal(report.gpuBatchRebuildFrames??0,expectReuse?0:1);
  reused+=report.gpuBatchReuseFrames??0;rebuilds+=report.gpuBatchRebuildFrames??0;
  changed=false;
 }
 step();
 expectReuse=true;
 for(let i=0;i<8;i++){members[0].x+=.25;members[1].heading+=.01;members[2].walk+=.1;step()}
 expectReuse=false;visible=members.slice(1);shownMeshes=meshes.slice(1);step(); // hidden indoors or off screen
 expectReuse=true;step();
 expectReuse=false;visible=members.slice();shownMeshes=meshes.slice();step(); // visible again
 expectReuse=true;step();
 expectReuse=false;members[0].rideBasis={};step(); // unsupported pose falls back
 expectReuse=true;step();
 expectReuse=false;delete members[0].rideBasis;step();
 assert(original.retireTemplate(meshes[1]));assert(retained.retireTemplate(meshes[1]));meshes[1]=t(99);shownMeshes=meshes.slice();step(); // appearance change
 expectReuse=true;step();
 expectReuse=false;members[2]=g(members[2].id);meshes[2]=t(88);live.set(members[2].id,members[2]);visible=members.slice();shownMeshes=meshes.slice();changed=true;step(); // same-ID replacement
 expectReuse=true;step();
 expectReuse=false;setOptions(retained,false);step();step();
 setOptions(retained,true);step();expectReuse=true;step();
 // Periodic compaction cadence is preserved, even on stable input.
 for(let i=25;i<=31;i++){expectReuse=i!==30;step()}
 expectReuse=false;retained.clear();original.clear();step();
 expectReuse=true;step();
 expectReuse=false;retained.setBudget(1);original.setBudget(1);step();
 retained.setBudget(G.BUDGET);original.setBudget(G.BUDGET);step();
 assert(reused>0&&rebuilds>0);
 retained.clear();original.clear();
 console.log('ASTRA retained GPU membership, movement bytes, visibility, pose, appearance, identity, switch, compaction and budget parity passed.');
}

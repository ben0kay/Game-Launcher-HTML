'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createHash}=require('node:crypto');
const root='../games/gpt-theme-park/';
const G=require(root+'assets/models/geometry.js'),D=require(root+'assets/models/model-detail.js'),K=require(root+'assets/models/shops/kiosks.js'),P=require(root+'rendering/preview.js'),O=require(root+'rendering/asset-orbit-renderer.js');
const M={items:{burger:{id:'burger',w:2,h:2,service:{price:5}},lemonade:{id:'lemonade',w:2,h:2,service:{price:3}},carnival_water_blaster:{id:'carnival_water_blaster',w:4,h:3}},guestPrice:b=>M.items[b.id]?.service?.price,operationalAvailable:(b,ready)=>ready};
let verts=[],geo=G.create(()=>verts),shops=K.create(geo,M).models;
const Carnival=vm.runInNewContext(fs.readFileSync(path.join(__dirname,root,'assets/models/carnival.js'),'utf8')+'\nParkCarnivalModels',{ParkModelProps:require(root+'assets/models/library/props.js'),ParkModelSignage:require(root+'assets/models/library/signage.js'),ParkModel:M});
const visuals={burger:shops.burger,lemonade:shops.lemonadeKiosk,carnival_water_blaster:Carnival.create(geo,{}).carnival_water_blaster};
assert.equal(typeof require(root+'assets/buildings/shops/food/burger-stand/model.js').create,'function');
assert.deepEqual(visuals.burger.immersive.bounds,{height:1.25,radius:2.65});
const capture=make=>{verts=[];make();return verts};
const preview=P.create(geo,D,visuals,b=>visuals[b.id].build({x:M.items[b.id].w,z:M.items[b.id].h,b}),capture,10);
assert.equal(preview.hasImmersive('unknown'),false);assert.equal(preview.captureImmersive({id:'unknown'},{}),null);
for(const asset of Object.values(M.items)){
 const base=preview.capture({id:asset.id}),q=preview.captureImmersive({id:asset.id},asset);
 assert.ok(q&&q.animated);
 const rest=q.frame(null),active=q.frame(.8),winner=q.frame(9);
 for(const x of [rest,active,winner])for(const t of x.filter(Boolean))assert.ok(Object.values(t).flat().every(Number.isFinite));
 assert.ok(rest.filter(Boolean).length>=5);
 assert.notEqual(JSON.stringify(rest),JSON.stringify(active));
 assert.ok(q.parts.every(a=>a.length%30===0&&a.every(Number.isFinite)));
 assert.deepEqual(base,preview.capture({id:asset.id}));
 if(asset.id==='carnival_water_blaster'){assert.equal(rest.filter(Boolean).length,9);assert.equal(active.filter(Boolean).length,10);assert.equal(winner.filter(Boolean).length,10);}
 if(asset.id==='lemonade'){
  // Fingerprints captured before ORG-ASSET-01 from the original kiosk builder.
  const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');
  const stages=[undefined,'station','track'].flatMap(part=>[false,true].map(paving=>
   capture(()=>visuals.lemonade.build({x:2,z:2,part,paving}))));
  assert.equal(digest(stages),'a52071c70bbbcc7738387e663c1f2e9cade154e4c41a78238bc2c8a3beefbfcc');
  assert.equal(digest([q.parts,rest,active,winner]),'d67366224de02bc7f84d7aa199b2c11b602f7ee7d85859d667638c703de52137');
 }
 let uploads=0,draws=0,deleted=0,contexts=0,lost=0;
 const noop=()=>{},gl={createShader:()=>({}),shaderSource:noop,compileShader:noop,getShaderParameter:()=>true,deleteShader:noop,createProgram:()=>({}),attachShader:noop,linkProgram:noop,getProgramParameter:()=>true,deleteProgram:()=>deleted++,createBuffer:()=>({}),deleteBuffer:()=>deleted++,bindBuffer:noop,bufferData:()=>uploads++,useProgram:noop,getAttribLocation:()=>1,enableVertexAttribArray:noop,vertexAttribPointer:noop,getUniformLocation:()=>({}),enable:noop,clearColor:noop,uniform3fv:noop,uniform1f:noop,uniform2f:noop,isContextLost:()=>false,viewport:noop,clear:noop,drawArrays:()=>draws++,getExtension:()=>({loseContext:()=>lost++})};
 const canvas={width:0,height:0,getContext:()=>{contexts++;return gl}},engine=O.create(canvas,base);
 assert.ok(engine);assert.equal(uploads,1);assert.equal(contexts,1);
 assert.equal(engine.setDetail({parts:[],frame(){}}),false);
 assert.equal(engine.setDetail({parts:q.parts}),false);
 assert.ok(engine.setDetail(q));const count=uploads;
 assert.ok(engine.setDetail(q));assert.equal(uploads,count,'repeat mode switch reuses buffers');
 engine.draw(O.camera(),400,800,3,false,null);assert.equal(draws,1);
 engine.draw(O.camera(),400,800,3,true,null);assert.equal(draws,2+rest.filter(Boolean).length);
 for(let t=0;t<12;t+=.1)engine.draw(O.camera(t),400,800,3,true,t);
 assert.equal(uploads,count,'no mesh upload during animation');
 engine.dispose();engine.dispose();assert.equal(deleted,count+1);assert.equal(lost,1);assert.equal(engine.setDetail(q),false);
}
console.log('Immersive asset preview: three registered asset demos, base parity, rest/active/winner poses, single WebGL context, cached geometry and disposal passed.');

// Verify real cross-asset cache identity, not just identical generated vertices.
const I=require(root+'rendering/pov/immersive-detail.js');
const bodies=Object.values(visuals).map(v=>v.immersive.attachments.find(a=>a.sharedMesh));
assert.ok(bodies.every(a=>a&&a.build===bodies[0].build),'one stable body builder for all three assets');
const bodyOnly=Object.fromEntries(Object.keys(visuals).map((id,i)=>[id,{immersive:{bounds:visuals[id].immersive.bounds,static:{...bodies[i],pose:undefined}}}]));
const model={footprint:(id,x,z)=>({x,z,w:M.items[id].w,h:M.items[id].h}),constructing:()=>false};
let builds=0,releases=0,submissions=[];
const renderer=I.create({model,visuals:bodyOnly,buildMesh:build=>{verts=[];build();assert.ok(verts.length);return ++builds;},release:()=>releases++});
const buildings=Object.keys(visuals).map((id,i)=>({id,x:i*2,z:0,rot:0}));
const state={camera:{x:0,z:0,sphereVisibility:()=>()=>true},buildings,layout:0,width:800,height:600,level:1,motion:true,now:0,minutes:1,services:{serviceAge:()=>.8,carnivalFor:()=>({ready:true})},mesh:(buffer,a,b,c,d,e,pose)=>submissions.push([buffer,pose.x,pose.y,pose.z])};
for(let i=0;i<20;i++){submissions=[];renderer.draw(state);}
assert.equal(builds,1);assert.equal(submissions.length,3);assert.ok(submissions.every(p=>p[0]===1));
assert.equal(new Set(submissions.map(p=>p.slice(1).join(','))).size,3);
renderer.clear();renderer.clear();assert.equal(releases,1);
console.log('Shared attendant body: three actual asset descriptors, one buffer upload and one release.');

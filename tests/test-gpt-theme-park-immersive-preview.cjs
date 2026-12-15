'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root='../games/gpt-theme-park/';
const G=require(root+'assets/models/geometry.js'),D=require(root+'assets/models/model-detail.js'),K=require(root+'assets/models/shops/kiosks.js'),P=require(root+'rendering/preview.js'),O=require(root+'rendering/asset-orbit-renderer.js');
const M={items:{burger:{id:'burger',w:2,h:2,service:{price:5}},lemonade:{id:'lemonade',w:2,h:2,service:{price:3}},carnival_water_blaster:{id:'carnival_water_blaster',w:4,h:3}},guestPrice:b=>M.items[b.id]?.service?.price,operationalAvailable:(b,ready)=>ready};
let verts=[],geo=G.create(()=>verts),shops=K.create(geo,M).models;
const Carnival=vm.runInNewContext(fs.readFileSync(path.join(__dirname,root,'assets/models/carnival.js'),'utf8')+'\nParkCarnivalModels',{ParkModelProps:require(root+'assets/models/library/props.js'),ParkModelSignage:require(root+'assets/models/library/signage.js'),ParkModel:M});
const visuals={burger:shops.burger,lemonade:shops.lemonadeKiosk,carnival_water_blaster:Carnival.create(geo,{}).carnival_water_blaster};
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
 if(asset.id==='carnival_water_blaster'){assert.equal(rest.filter(Boolean).length,8);assert.equal(active.filter(Boolean).length,9);assert.equal(winner.filter(Boolean).length,9);}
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

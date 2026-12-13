'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const Orbit=require(path.join(root,'rendering/asset-orbit-renderer.js'));
const data=[0,0,0,1,0,0,0,1,0,0, 2,0,0,1,0,0,0,1,0,0, 0,2,0,1,0,0,0,1,0,0];
assert.deepEqual(Orbit.bounds(data).center,[1,1,0]);assert.equal(Orbit.bounds([]),null);assert.equal(Orbit.bounds([NaN]),null);
for(const p of [-100,-1,0,1,100]){
 const c=Orbit.camera(100,p,100);assert(c.zoom===8&&Math.abs(c.pitch)<Math.PI/2);
 for(const v of [c.right,c.up,c.forward])assert(Math.abs(Math.hypot(...v)-1)<1e-8);
 assert(Math.abs(c.right.reduce((n,v,i)=>n+v*c.up[i],0))<1e-8);
}
let draws=0,uploads=0,deleted=0,lost=0,contexts=0;
const noop=()=>{},gl={
 VERTEX_SHADER:1,FRAGMENT_SHADER:2,COMPILE_STATUS:3,LINK_STATUS:4,ARRAY_BUFFER:5,STATIC_DRAW:6,FLOAT:7,DEPTH_TEST:8,COLOR_BUFFER_BIT:1,DEPTH_BUFFER_BIT:2,TRIANGLES:9,
 createShader:()=>({}),shaderSource:noop,compileShader:noop,getShaderParameter:()=>true,deleteShader:noop,createProgram:()=>({}),attachShader:noop,linkProgram:noop,getProgramParameter:()=>true,deleteProgram:()=>deleted++,createBuffer:()=>({}),deleteBuffer:()=>deleted++,bindBuffer:noop,bufferData:()=>uploads++,useProgram:noop,getAttribLocation:()=>1,enableVertexAttribArray:noop,vertexAttribPointer:noop,getUniformLocation:()=>({}),enable:noop,clearColor:noop,uniform3fv:noop,uniform1f:noop,uniform2f:noop,isContextLost:()=>false,viewport:noop,clear:noop,drawArrays:()=>draws++,getExtension:()=>({loseContext:()=>lost++})
};
const canvas={width:0,height:0,getContext:()=>{contexts++;return gl;}};
assert.equal(Orbit.create(canvas,[]),null);assert.equal(contexts,0);
const engine=Orbit.create(canvas,data);assert(engine);assert.equal(contexts,1);assert.equal(uploads,1);assert.equal(draws,0);
engine.draw(Orbit.camera(),1000,500,3);assert.equal(canvas.width,1600);assert.equal(draws,1);
engine.draw(Orbit.camera(1),1000,500,3);assert.equal(uploads,1);assert.equal(draws,2);
engine.dispose();engine.dispose();assert.equal(deleted,2);assert.equal(lost,1);assert.equal(engine.draw(Orbit.camera(),100,100),false);
const Preview=require(path.join(root,'rendering/preview.js'));
let profile='old',calls=0;
const thumb=Preview.create({getModelProfile:()=>profile,setModelProfile:v=>profile=v},{profile:()=> 'preview'},{fixture:{preview:()=>calls++}},()=>calls++,make=>{make();return data;},10);
assert.deepEqual(thumb.capture({id:'fixture'}),data);assert.equal(profile,'old');assert.equal(calls,2);
const Viewer=require(path.join(root,'ui/codex/asset-viewer.js'));
let creates=0;
const viewer=Viewer.create({document:{defaultView:{}},model:{items:{fixture:{},land:{capabilities:{placement:'landPurchase'}}}},preview:{capture(){creates++;}},allowed:id=>id!=='fixture',guide:{open:true},renderer:Orbit});
assert.equal(viewer.active,false);assert.equal(viewer.open('fixture'),false);assert.equal(viewer.open('land'),false);assert.equal(creates,0);
const html=read('index.html'),sw=read('park-sw.js');
for(const url of ['rendering/asset-orbit-renderer.js?v=1','ui/codex/asset-viewer.js?v=1','rendering/preview.js?v=3','ui/codex/asset-codex.js?v=6','ui/codex/codex.css?v=4','app.js?v=159'])assert(html.includes(url)&&sw.includes(url),url);
assert(html.indexOf('rendering/asset-orbit-renderer.js?v=1')<html.indexOf('ui/codex/asset-viewer.js?v=1'));
console.log('On-demand asset viewer: mesh capture, camera bounds, single upload, demand draw, disposal, hidden/tool exclusion and offline wiring passed.');

'use strict';
const path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir=path.resolve(__dirname,'../games/gpt-theme-park');
const sceneSource=require('./helpers/gpt-theme-park-scene.cjs');
const source=sceneSource();
const registry=require(path.join(dir,'assets/models/registry.js'));
const valid={build(){}};
assert.throws(()=>registry.create({van:{id:'van',capabilities:{model:'missing'}}}),/Missing park visual "missing" for van/);
assert.throws(()=>registry.create({}, {van:valid},{van:valid}),/Duplicate park visual/);
assert.throws(()=>registry.create({}, {van:{...valid,motion:{build(){}}}}),/Invalid park visual/);
assert.equal(registry.create({van:{id:'van',capabilities:{model:'car'}}},{car:valid}).van,valid);
let bound,trace=[],uniforms=new Map(),serial=0,uploads=0;
const gl=new Proxy({
 getContextAttributes:()=>({stencil:true}),
 getShaderParameter:()=>true,getProgramParameter:()=>true,isContextLost:()=>false,
 createBuffer:()=>({id:++serial}),getAttribLocation:(_,name)=>name,getUniformLocation:(_,name)=>name,
 bindBuffer:(_,buffer)=>{bound=buffer},
 bufferData:(_,data)=>{uploads++;bound.content=crypto.hash('sha256',Buffer.from(data.buffer,data.byteOffset,data.byteLength))},
 drawArrays:(_,start,count)=>{trace.push([start,count,bound.content,[...uniforms]])}
},{get:(obj,key)=>obj[key]??(key.startsWith('uniform')?((name,...args)=>{uniforms.set(name,args)}):(()=>0))});
const canvas={clientWidth:1024,clientHeight:768,getContext:()=>gl,addEventListener(){}};
const fallback={hidden:true};
const context=vm.createContext({...sceneSource.globals,console,document:{getElementById:id=>id==='world'?canvas:fallback},window:{devicePixelRatio:2,matchMedia:()=>({matches:false})}});
vm.runInContext(source,context);
const run=vm.runInContext(`(()=>{
 const M=ParkModel,S=ParkScene;
 const builds=[
  {id:'carousel',x:2,z:2,rot:1},{id:'mini_roundabout',x:7,z:2,rot:3},
  {id:'ferris_wheel',x:12,z:2,rot:1},{id:'ferris_wheel_legacy',x:18,z:2,rot:2},
  {id:'coaster',x:26,z:2,rot:3},{id:'splash',x:3,z:12,rot:0,route:[]},
  {id:'carnival_water_blaster',x:11,z:13,rot:1},{id:'lemonade',x:16,z:13,rot:0},
  {id:'lily_pond',x:19,z:13,rot:1},{id:'recruitment_legacy',x:24,z:16,rot:3},
  {id:'ferris_wheel',x:10,z:23,rot:3,completesAt:723}
 ];
 const rides=new Map(builds.slice(0,6).map(b=>[M.ownerKey(b),{
  def:M.items[b.id].ride,phase:'running',time:1.4,duration:5,angle:.66,ready:true,
  ...(b.route?{track:{length:4,points:[{x:8,y:0,z:42,s:0},{x:10,y:.4,z:42,s:2},{x:12,y:.8,z:42,s:4}]}}:{})
 }]));
 const b=builds[6],id=M.ownerKey(b),carnivals=new Map([[id,{id,build:b,def:M.items[b.id].carnival,
  front:M.shopFront(b),width:4,time:1.2,sessions:1,flash:.15,winner:0,
  players:[{settled:true,slot:0,progress:.66}]}]]);
 const preview={id:'ferris_wheel_legacy',x:22,z:24,rot:1},ghost={preview,f:M.footprint(preview.id,preview.x,preview.z,preview.rot),ok:true};
 const settings=M.graphicsPreset('performance');
 return {available:S.available,zoom:factor=>S.zoom(factor),draw(revision,animate=true,quality=1,graphics=settings){
  S.draw(false,0,quality,builds,ghost,true,revision,null,[],animate,rides,builds[2],720,[],[],false,carnivals,animate,false,graphics);
  return S.renderStats();
 },previews(){
  let count=0,hash=2166136261;
  const add=n=>{hash=Math.imul(hash^Math.round(n*1e5),16777619)};
  const ctx={clearRect(){},beginPath(){},closePath(){},fill(){count++;for(const c of this.fillStyle)add(c.charCodeAt(0))},
   moveTo(x,y){add(x);add(y)},lineTo(x,y){add(x);add(y)}};
  return builds.map(b=>{count=0;hash=2166136261;S.preview(b,{width:176,height:108,getContext:()=>ctx});return [b.id,count,hash>>>0]});
 }};
})()`,context);
assert(run.available&&fallback.hidden,'WebGL initialization');
function capture(revision,animate,quality,phone=false,graphics){
 context.window.matchMedia=()=>({matches:phone});
 canvas.clientWidth=phone?390:1024;
 canvas.clientHeight=phone?844:768;
 const start=uploads;trace=[];uniforms.clear();
 const stats=run.draw(revision,animate,quality,graphics);
 return {...stats,uploads:uploads-start,width:canvas.width,height:canvas.height,hash:crypto.hash('sha256',JSON.stringify(trace))};
}
// GFX-07 low-detail draw fixtures with the existing unaffected preview signatures.
const desktop={"triangles":106353,"drawCalls":36,"bufferBytes":10694004,"uploads":0,"width":1638,"height":1229,"hash":"eaba1ad36aaedbe785a6fd6ee54f8c675b5bd0c5322579c267ab32d49b0ce592"};
assert.deepEqual(capture(1,true,1),{...desktop,uploads:21});
assert.deepEqual(capture(1,true,1),desktop);
assert.deepEqual(capture(1,false,.75,true),{"triangles":106281,"drawCalls":35,"bufferBytes":10688292,"uploads":1,"width":366,"height":791,"hash":"f4129448f1faafc8e203c1fdb947f0cd7cc4226dae2b2501bdeb5b92d89f556c"});
const previewSignatures=[
 ["carousel",14576,188193668],
 ["mini_roundabout",464,3112970455],
 ["ferris_wheel",11284,352890267],
 ["ferris_wheel_legacy",6204,3907735948],
 ["coaster",26128,3147009700],
 ["splash",2770,2609699524],
 ["carnival_water_blaster",4774,4155789397],
 ["lemonade",890,1372350004],
 ["lily_pond",3416,993358023],
 ["recruitment_legacy",138,2394950212],
 ["ferris_wheel",11284,352890267]
];

const presets={modelDetail:2,smoothModels:true};
const close=capture(1,true,1,false,presets);
assert(close.triangles>desktop.triangles);
assert.equal(capture(1,true,1,false,presets).uploads,0);
const faceted=capture(1,true,1,false,{...presets,smoothModels:false});
assert.equal(faceted.triangles,close.triangles);
assert.notEqual(faceted.hash,close.hash);
run.zoom(2);
const distant=capture(1,true,1,false,presets);
assert(distant.triangles<close.triangles);
assert.equal(distant.triangles,desktop.triangles);
assert.equal(capture(1,true,1,false,presets).uploads,0);
run.zoom(.8); // Span 72 sits inside the hysteresis band.
assert.equal(capture(1,true,1,false,presets).uploads,0);
run.zoom(.7);
assert.equal(capture(1,true,1,false,presets).triangles,close.triangles);
assert.deepEqual(Array.from(run.previews(),entry=>Array.from(entry)),previewSignatures);
console.log('Park visuals: updated draw fixtures, stable previews, smooth/faceted meshes and cached zoom detail passed.');
console.log('Mixed park fixture: '+close.triangles+' triangles at high detail, '+distant.triangles+' at distant detail.');

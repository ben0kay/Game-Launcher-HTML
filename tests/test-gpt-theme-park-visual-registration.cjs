'use strict';
const path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const dir=path.resolve(__dirname,'../games/gpt-theme-park');
const sceneSource=require('./helpers/gpt-theme-park-scene.cjs');
const productionSource=sceneSource();
// Historical draw/transfer signatures predate LAND-VIS-01. Use the original
// original meadow colours/material only for this byte-exact architecture fixture; the actual
// new terrain palette, geometry and purchased overlay are covered by land-expansion.
// SHOP-VIS-01: preserve the pre-redesign kiosk mesh only in this historical renderer signature.
// Production shape, stages and lights are independently tested in shop-theming and model-meshes.
const legacyKiosks=" function burger(x,z,part,paving){\n  if(part!=='track'&&!paving)disk(x+.25,z+.18,1.85,1.8,'#78b64e');\n  const stand=z-.38;\n  kiosk(x,stand,'#b9473e','#d15a35',false,part);\n  if(part!=='station'){\n  box(x,1.89,stand+1.42,1.6,.25,.10,'#eca84f');\n  cylinder(x,2.65,stand,.38,.42,.12,'#d98b3c');\n  cylinder(x,2.77,stand,.44,.44,.10,'#784631');\n  cylinder(x,2.87,stand,.46,.43,.045,'#85ad58');\n  cylinder(x,2.915,stand,.43,.24,.18,'#f3be68');\n  }\n   }\n function lemonadeKiosk(x,z,part,paving){\n  if(part!=='track'&&!paving)disk(x+.25,z+.18,1.85,1.8,'#78b64e');\n  const stand=z-.38;\n  kiosk(x,stand,palette.teal,palette.red,true,part);\n  if(part!=='station'){\n  box(x,1.89,stand+1.42,1.6,.25,.10,surface(palette.gold,'emissive'));\n  sphere(x,2.93,stand,.28,.31,.28,surface('#ffd83f','plastic'));\n  }\n   }\n";
const source=productionSource
 .replace(/ \/\/ Curved shell with an actual front \(\+Z\) service opening\.[\s\S]*?(?=  return \{kiosk,models:)/,legacyKiosks)
 .replace("((z-L.minZ)/8)%2?'#50594b':'#555e50','unownedMeadow'","((z-L.minZ)/8)%2?'#83b85b':'#89bd61','meadow'")
 .replace("Math.floor((a-L.minZ)/8)%2?'#50594b':'#555e50','unownedMeadow'","Math.floor((a-L.minZ)/8)%2?'#83b85b':'#89bd61','meadow'")
 // Keep the pre-lighting Skyloop cap colours in this historical draw fixture.
 // Production cyan cap geometry and light positions are tested by skyloop-lights.
 .replace("color?geo.surface(color,'emissive'):cap","cap");
assert.notEqual(source,productionSource,'LAND-VIS-01 baseline palette substitution');
const registry=require(path.join(dir,'assets/models/registry.js'));
const valid={build(){}};
assert.throws(()=>registry.create({van:{id:'van',capabilities:{model:'missing'}}}),/Missing park visual "missing" for van/);
assert.throws(()=>registry.create({}, {van:valid},{van:valid}),/Duplicate park visual/);
assert.throws(()=>registry.create({}, {van:{...valid,motion:{build(){}}}}),/Invalid park visual/);
assert.equal(registry.create({van:{id:'van',capabilities:{model:'car'}}},{car:valid}).van,valid);
let bound,trace=[],uniforms=new Map(),serial=0,uploads=0,transfers=[],recordTransfers=false;
const gl=new Proxy({
 getContextAttributes:()=>({stencil:true}),
 getShaderParameter:()=>true,getProgramParameter:()=>true,isContextLost:()=>false,
 createBuffer:()=>({id:++serial}),getAttribLocation:(_,name)=>name,getUniformLocation:(_,name)=>name,
 bindBuffer:(_,buffer)=>{bound=buffer},
 bufferData:(_,data,usage)=>{
  uploads++;
  bound.content=crypto.hash('sha256',Buffer.from(data.buffer,data.byteOffset,data.byteLength));
  if(recordTransfers)transfers.push([bound.id,data.byteLength,bound.content,usage===gl.DYNAMIC_DRAW]);
 },
 ARRAY_BUFFER:1,STATIC_DRAW:2,DYNAMIC_DRAW:3,
 deleteBuffer(buffer){if(recordTransfers)transfers.push(['delete',buffer?.id??null])},
 drawArrays:(_,start,count)=>{
  assert.deepEqual(uniforms.get('uClip'),[.0009,0,0,1]);
  trace.push([start,count,bound.content,[...uniforms].filter(([name])=>name!=='uClip')]);
 }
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
 const standing={id:1,x:7,z:9,y:0,heading:.7,walk:1.4,scale:1,skin:'#e3ae83',hair:'#423327',shirt:'#4488bb'};
 const guests=[
  standing,{...standing,id:2,stage:'riding',rideBasis:{right:[0,0,1],up:[0,1,0],forward:[-1,0,0]},x:30,y:3},
  {...standing,id:3,mobility:'wheelchair',scale:.8},{...standing,id:4,stage:'shopInside',shopSeat:0},
  {...standing,id:5,uniform:{shirt:'#447744',bib:'#28382e',hat:'#447744',hatStyle:'helmet'}},
  {...standing,id:6,stage:'staffResting'},{...standing,id:7,hidden:true},{...standing,id:8,externalDelay:2}
 ];
 const tree={id:'tree',x:6,z:17,rot:0},withTree=[...builds,tree];
 const settings=M.graphicsPreset('performance');
 return {available:S.available,zoom:factor=>S.zoom(factor),draw(revision,animate=true,quality=1,graphics=settings,crowd=false,minutes=720,growthScale=null){
  const growth=growthScale===null?null:{id:1,entries:[{build:tree,scale:growthScale}]};
  S.draw(false,0,quality,growth?withTree:builds,ghost,true,revision,null,crowd?guests:[],animate,
   rides,growth?tree:builds[2],minutes,[],[],false,carnivals,animate,!!growth,graphics,growth);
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
function capture(revision,animate,quality,phone=false,graphics,crowd=false,minutes=720,growthScale=null){
 context.window.matchMedia=()=>({matches:phone});
 canvas.clientWidth=phone?390:1024;
 canvas.clientHeight=phone?844:768;
 const start=uploads;trace=[];uniforms.clear();
 const stats=run.draw(revision,animate,quality,graphics,crowd,minutes,growthScale);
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
recordTransfers=true;
const lit={...presets,directionalSunlight:true};
const integrated=[
 capture(2,true,1,false,lit,true,718),
 capture(2,true,1,false,lit,true,720),
 capture(2,false,.75,true,lit,true,721),
 capture(2,false,.75,true,lit,false,721)
];
const integration={frames:integrated,transfers:crypto.hash('sha256',JSON.stringify(transfers))};
// VIS-08 baseline captured from v0.5.133, before extracting packing and crowd/overlay passes.
assert.deepEqual(integration, {"frames":[{"triangles":117601,"drawCalls":37,"bufferBytes":11763636,"uploads":11,"width":1638,"height":1229,"hash":"de7b207d07b0c93cac49d26abef633f25e42590d750844b49b938b1564ee2ed7"},{"triangles":117601,"drawCalls":37,"bufferBytes":11763636,"uploads":1,"width":1638,"height":1229,"hash":"d4de7c9286915189a813de2e3819574b58d7a458472cae3bac674fa8532e172a"},{"triangles":117529,"drawCalls":36,"bufferBytes":11757924,"uploads":2,"width":366,"height":791,"hash":"b3f94aa959ffa0e98edc62b01ebdca00a8969d230499da63618de886b32a1388"},{"triangles":115777,"drawCalls":35,"bufferBytes":11757924,"uploads":0,"width":366,"height":791,"hash":"f987b512d733de3dabc3424bf0eaea78edee228d5cf9724519ab88daf2ec2d04"}],"transfers":"c8262c02bf995104865696ce7b1a62258a2a68c9dca5b1f9701884624c60fc75"});
transfers=[];
const growthFrames=[
 capture(3,true,1,false,lit,true,721,.4),
 capture(3,true,1,false,lit,true,721,.75),
 capture(4,false,.75,true,lit,false,721)
];
const growthTrace={frames:growthFrames,transfers:crypto.hash('sha256',JSON.stringify(transfers))};
assert.deepEqual(growthTrace,{"frames":[{"triangles":179173,"drawCalls":40,"bufferBytes":13334100,"uploads":13,"width":1638,"height":1229,"hash":"d2f791efb42e9ebe2ee40353699237aac92e6090d3d7b7ce8dce28e69f9dfb20"},{"triangles":179173,"drawCalls":40,"bufferBytes":13334100,"uploads":1,"width":1638,"height":1229,"hash":"53e137f2517424c9e4605a763e92f74811db6e1612028f1919cf3c2f503c603a"},{"triangles":115777,"drawCalls":35,"bufferBytes":11757924,"uploads":10,"width":366,"height":791,"hash":"f987b512d733de3dabc3424bf0eaea78edee228d5cf9724519ab88daf2ec2d04"}],"transfers":"8ecc458684ffcda13c6d7634918c284f68c1ed090dc711a0f5a5ef805d46be3b"});
console.log('Park visuals: updated draw fixtures, stable previews, smooth/faceted meshes and cached zoom detail passed.');
console.log('Mixed park fixture: '+close.triangles+' triangles at high detail, '+distant.triangles+' at distant detail.');

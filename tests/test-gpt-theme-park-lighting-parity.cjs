'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),G=require('../games/gpt-theme-park/assets/models/geometry.js'),S=require('../games/gpt-theme-park/rendering/shaders.js'),L=require('../games/gpt-theme-park/rendering/lighting.js'),H=require('../games/gpt-theme-park/rendering/shadows.js');
function recordingGL(trace,failEnhanced=false,textureFail=false){
 let serial=0,failed=false;
 const methods={createShader:type=>({id:++serial,type}),createProgram:()=>({id:++serial}),createTexture:()=>({id:++serial}),shaderSource:(obj,src)=>{obj.source=src;trace.push(["shaderSource",obj.id,src])},getShaderParameter:obj=>!(failEnhanced&&obj.source.startsWith("#define")),getProgramParameter:()=>true,getShaderInfoLog:()=>"mock compile failure",getError:()=>textureFail?"ERROR":"NO_ERROR"};
 return new Proxy(methods,{get(o,k){if(k in o)return o[k];if(/^[A-Z_]+$/.test(k))return k;return (...args)=>trace.push([k,...args.map(v=>ArrayBuffer.isView(v)?Array.from(v):v)])}});
}
function shaderTrace(make,fail){const trace=[],gl=recordingGL(trace,fail),api=make(gl);let supported;try{api.makeProgram(true);supported=true}catch(e){api.makeProgram(false);supported=false}return {trace,supported}}
const loc={"uGroundNoise":"uGroundNoise","uContact":"uContact","uAmbient":"uAmbient","uSunEnabled":"uSunEnabled","uReflections":"uReflections","uGroundDetail":"uGroundDetail","uGroundPixels":"uGroundPixels","uSoftDiffuse":"uSoftDiffuse","uSkyFill":"uSkyFill","uSunLight":"uSunLight","uShadow":"uShadow"};
function lightTrace(make,enhanced,textureFail){
 const trace=[],gl=recordingGL(trace,false,textureFail),support={ground:enhanced,shadows:true},api=make(gl,loc,support),results=[];
 for(const menu of [true,false])for(const time of [0,390,720,1110])for(const graphics of [M.graphicsPreset("classic"),M.graphicsPreset("enhanced"),{...M.graphicsPreset("enhanced"),sunBearing:90,reflections:2}])results.push(JSON.parse(JSON.stringify(api.apply(menu,time,graphics,enhanced,844,45))));
 return {trace,results,support}
}
const builds=[{"id":"tree","x":1,"z":1,"rot":0},{"id":"carousel","x":4,"z":4,"rot":1},{"id":"garden","x":0,"z":0,"rot":0},{"id":"bench","x":7,"z":8,"rot":0}],parcels=[{"x":-3,"z":0}],guests=[{"x":3,"z":4,"scale":1,"stage":"wandering"},{"x":2,"z":1,"scale":0.7,"stage":"riding"},{"x":8,"z":2,"scale":0.9,"hidden":true},{"x":5,"z":6,"scale":0.8,"stage":"resting"}];
function passTrace(make,stencil){
 const trace=[],gl=recordingGL(trace),serial={id:0};
 const releaseBuffer=b=>trace.push(["release",b]),upload=(fn,existing,usage)=>{fn();const m=existing??{buffer:++serial.id};trace.push(["upload",m.buffer,usage??null]);return m},replace=(m,fn)=>{if(m)releaseBuffer(m.buffer);return upload(fn)};
 const deps={replace,upload,releaseBuffer,staticContact:()=>trace.push(["static"]),guestContact:()=>trace.push(["guests"]),boundary:()=>trace.push(["boundary"])};
 const run=make(gl,loc,stencil,deps);
 for(const [rev,key,t,dyn,contact,people] of [[1,"a",720,true,2,guests],[1,"a",730,true,2,guests],[1,"a",0,true,2,[]],[2,"a",720,true,1,guests],[2,"b",720,true,1,guests],[2,"b",720,false,0,[]],[3,"b",720,true,2,guests]]){
 const frame={revision:rev,ownedKey:key,dynamicShadows:dyn,sun:L.sunlight(t),lighting:L.daylight(t),graphics:{contactStrength:.8},contact:stencil?contact:0,builds,parcels,guests:people,buildMesh:{buffer:"build"},selectedMesh:{buffer:"selected"},mesh:m=>trace.push(["mesh",m?.buffer??null])};run(frame)
 }return trace;
}
const nextMaker=(gl,loc,stencil,d)=>{const a=H.create(gl,loc,stencil,d);return f=>a.drawContact(f.ownedKey,a.drawSunShadows(f.ownedKey,f.dynamicShadows,f.sun,f.parcels,f.buildMesh,f.selectedMesh,f.mesh),f.graphics,f.contact,f.lighting,f.revision,f.builds,f.parcels,f.guests,f.mesh)};
const hash=value=>{let n=2166136261;const str=JSON.stringify(value);for(let i=0;i<str.length;i++)n=Math.imul(n^str.charCodeAt(i),16777619);return n>>>0};
const src=S.create(null,G.materials);
const actual={vertex:hash(src.vertex),fragment:hash(src.fragment),noise:hash(Array.from(L.groundNoise())),lighting:hash(Array.from({length:1440},(_,t)=>[L.daylight(t),L.sunlight(t,35)])),classic:hash(lightTrace(L.create,false,false)),enhanced:hash(lightTrace(L.create,true,false)),textureFailure:hash(lightTrace(L.create,true,true)),stencil:hash(passTrace(nextMaker,true)),noStencil:hash(passTrace(nextMaker,false)),compile:hash(shaderTrace(gl=>S.create(gl,G.materials),false)),fallback:hash(shaderTrace(gl=>S.create(gl,G.materials),true))};
// Original non-shader parity fingerprints from v0.5.111. Shader source/compile fingerprints updated for the intentional emissive and LIGHT-01 colour paths; non-shader fingerprints unchanged.
assert.deepEqual(actual,{"vertex":2314781688,"fragment":2705437998,"noise":2446333089,"lighting":3705795542,"classic":665722594,"enhanced":538257800,"textureFailure":536896199,"stencil":4148643443,"noStencil":1947613349,"compile":2964640386,"fallback":1393348270});
console.log('Lighting, shader compilation/fallback, texture and stencil pass parity passed.');

// GLSL ES reserves the standalone identifier "packed", even in a branch that is not executed.
// Check both the shared world shader and the derived enhanced GPU crowd source.
const GPU=require('../games/gpt-theme-park/rendering/gpu-crowd.js');
const crowdSource=GPU.enhancedSources(src.vertex,src.fragment);assert(crowdSource);
for(const source of [src.vertex,src.fragment,crowdSource.vertex,crowdSource.fragment])assert(!/\bpacked\b/.test(source.replace(/\/\/[^\n]*/g,'')),'reserved GLSL identifier');
assert(src.vertex.includes('float tintCode=aDelay-1.0'));
console.log('Shared and derived shader reserved-identifier regression passed.');

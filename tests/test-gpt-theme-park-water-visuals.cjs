'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),M=require('../games/gpt-theme-park/model.js'),T=require('../games/gpt-theme-park/simulation/tracks/track.js');
const source=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/rendering/scene.js'),'utf8');
const ParkGeometry=require('../games/gpt-theme-park/assets/models/geometry.js'),ParkFacilityModels=require('../games/gpt-theme-park/assets/models/facilities.js');
const funcs='let verts=[];const geo=ParkGeometry.create(()=>verts,vertexStride);const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=geo;';
const rest='const {restroom}=ParkFacilityModels.create(geo,ParkModel);';
const ParkSplashModels=require('../games/gpt-theme-park/assets/models/rides/splash.js');
const splashBinding='const {splash:{build:splashStation}}=ParkSplashModels.create(geo);';
const ParkCustomTrackModels=require('../games/gpt-theme-park/assets/models/rides/custom-track.js');
const flow='const {waterFlow}=ParkCustomTrackModels.create(geo,ParkModel,ParkTrack);';
const api=vm.runInNewContext('(()=>{const vertexStride=10;'+funcs+rest+splashBinding+flow+';return {model:(fn,part)=>{verts=[];fn===\'restroom\'?restroom(0,0,part):splashStation({x:0,z:0,part});return verts},flow:line=>{verts=[];return {distances:waterFlow(line),verts}}}})()', {ParkGeometry,ParkFacilityModels,ParkModel:M,ParkTrack:T,ParkCustomTrackModels,ParkSplashModels});
for(const [fn,id] of [['restroom','restroom'],['splashStation','splash']]){
 const def=M.items[id],whole=api.model(fn,null),shell=api.model(fn,'station'),finish=api.model(fn,'track');
 assert.equal(whole.length,shell.length+finish.length);
 let maxY=0;for(let i=0;i<whole.length;i+=10){assert(whole.slice(i,i+10).every(Number.isFinite));assert(Math.abs(whole[i])<=def.w+1e-7,fn+' x');assert(Math.abs(whole[i+2])<=def.h+1e-7,fn+' z');maxY=Math.max(maxY,whole[i+1])}
 assert(maxY>5&&maxY<=def.height+1e-7,fn+' height '+maxY);
}
const line={points:[{x:0,z:0,y:0,s:0},{x:2,z:0,y:1,s:2},{x:4,z:0,y:2,s:4}],length:4};
const result=api.flow(line);assert.equal(result.distances.length,result.verts.length/10);
assert.deepEqual(Array.from(result.distances),[0,2,2,0,2,0,2,4,4,2,4,2]);
assert(result.verts.every(Number.isFinite));assert(Math.abs(result.verts[11]-1.271)<1e-7);
assert(require('../games/gpt-theme-park/rendering/shaders.js').create(null,ParkGeometry.materials).fragment.includes('vWaterDistance-uWaterTime'));assert(source.includes('waterRevision=changes?.water??revision'));assert(source.includes('waterKey!==waterRevision'));assert(source.includes('waterKey=waterRevision'));
console.log('Water visuals: finite in-footprint models, staged parity, sign heights, directional route distances and raised water surface passed.');

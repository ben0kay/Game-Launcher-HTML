'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const lib={G:require(root+'assets/models/geometry.js'),D:require(root+'assets/models/model-detail.js'),F:require(root+'assets/models/furniture.js'),S:require(root+'assets/models/rides/stage.js'),A:require(root+'assets/models/facilities.js'),Q:require(root+'assets/models/shops.js'),R:require(root+'assets/models/rides/miniature-railway.js'),T:require(root+'assets/models/scenery-tools.js')};
// Baseline captured from the original builders at fd4c6e30e7fdf8cf2be8c475bad205be58eaba88, before extraction.
// Fixed source layouts, all six detail profiles and nonzero/fractional origins.
// Hash the ordered Float64 bytes including shaded colors, normals and materials.
const capture=(lib,id,x,z,level,smooth,part,M)=>{let v=[];const g=lib.G.create(()=>v,10);g.setModelProfile(lib.D.profile(level,smooth));const ctx={x,z,part,item:M.items[id]};if(id==="bench")lib.F.create(g,lib.T).bench(x,z);else if(id==="iron_bench"||id==="picnic")lib.F.create(g,lib.T).variants[id](id,x,z);else if(id.startsWith("open_air_stage"))lib.S.create(g,M,{}).open_air_stage.build(ctx);else if(id==="restaurant")lib.Q.create(g,M).models.restaurant.build(ctx);else if(id==="miniature_railway")lib.R.create(g,M,{},{}).miniature_railway.build(ctx);else lib.A.create(g,M).models[id].build(ctx);return v};
const fingerprint=function fingerprint(v,hash){const bytes=new DataView(new ArrayBuffer(8));for(const n of [v.length,...v]){bytes.setFloat64(0,n,true);for(let k=0;k<8;k++)hash=Math.imul(hash^bytes.getUint8(k),16777619)}return hash>>>0};
// Approved premium and v0.5.584 restaurant interior changes update only those whole-model fingerprints.
const expected={
  "bench": 4229814061,
  "iron_bench": 775594213,
  "picnic": 292842637,
  "open_air_stage": 1398385425,
  "open_air_stage_legacy": 3650282805,
  "restaurant": 1934565557,
  "staff_lounge": 4240629165,
  "premium_restroom": 275908625,
  "miniature_railway": 1136697433
};
let cases=0;
for(const [id,want] of Object.entries(expected)){
 let hash=2166136261;
 for(const level of [0,1,2])for(const smooth of [false,true])for(const [x,z] of [[7,11],[-3.25,14.5]])for(const part of id==="miniature_railway"?["station"]:id==="restaurant"||id==="staff_lounge"?[null,"station","track"]:[null]){
  const v=capture(lib,id,x,z,level,smooth,part,M);
  assert(v.length>0&&v.length%30===0&&v.every(Number.isFinite),id);
  hash=fingerprint(v,hash);cases++;
 }
 assert.equal(hash,want,id+' exact furniture geometry');
}
console.log('VAL-01C furniture mesh parity: '+cases+' cases passed.');

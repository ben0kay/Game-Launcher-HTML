'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const G=require(root+'assets/models/geometry.js'),D=require(root+'assets/models/model-detail.js'),S=require(root+'assets/models/shops.js');
const definitions=require(root+'assets/definitions/shops.js');
const items=Object.fromEntries(Object.values(definitions).flat().map(a=>[a.id,a])),M={items};
// Intentional Garden Restaurant, Umbrella Shop and Balloon Shop interior geometry; original definition fingerprints retained.
const expected={
 "restaurant": {
  "definition": 4140262654,
  "geometry": 2012904345
 },
 "umbrella_shop": {
  "definition": 1073639714,
  "geometry": 1467874109
 },
 "balloon_shop": {
  "definition": 320687349,
  "geometry": 2102317857
 }
};
const folders={"restaurant":"food/garden-restaurant","umbrella_shop":"clothing/umbrella-shop","balloon_shop":"gifts/balloon-shop"};
function hashString(str){let h=2166136261;for(let i=0;i<str.length;i++)h=Math.imul(h^str.charCodeAt(i),16777619);return h>>>0}
const fingerprint=a=>hashString(JSON.stringify({verts:a.verts.map(v=>Math.round(v*1e6)),ret:Array.isArray(a.ret)?a.ret.map(v=>Math.round(v*1e6)):a.ret}));
for(const [id,expectedHash] of Object.entries(expected)){
 assert.equal(items[id],require(root+'assets/buildings/shops/'+folders[id]+'/definition.js'));
 const definition=items[id];
 if(id==='restaurant'){
  assert.deepEqual(definition.utilities,{electricityKw:18,waterLitresPerHour:500,perService:{electricityKwh:.12,waterLitres:10}});
  // Retain the historical definition fingerprint for all nonutility fields.
  assert.equal(hashString(JSON.stringify({...definition,utilities:{electricityKw:18,waterLitresPerHour:500}})),expectedHash.definition,id+' nonutility definition');
 }else assert.equal(hashString(JSON.stringify(definition)),expectedHash.definition,id+' definition');
 const checks=[];
 for(const [x,z] of [[7,11],[-3.25,14.5]])for(const level of [0,1,2])for(const smooth of [false,true])for(const part of [null,'site','station','track']){
  const verts=[],geo=G.create(()=>verts,10);geo.setModelProfile(D.profile(level,smooth));
  const ret=S.create(geo,M).models[id].build({x,z,part,paving:false});
  assert(verts.every(Number.isFinite),id+' finite geometry');
  checks.push(fingerprint({verts,ret:ret??null}));
 }
 assert.equal(hashString(JSON.stringify(checks)),expectedHash.geometry,id+' pre-move geometry and construction delays');
}
const {createMeshProbe}=require(root+'tools/audit-asset-heights.cjs');
const model=require(root+'model.js'),probe=createMeshProbe(model);
for(const id of ['lemonade','burger',...Object.keys(expected)]){
 const b={id,x:10,z:10,rot:0};
 const verts=probe({b,level:1,smooth:true,base:false,paving:false,thumbnail:true});
 assert(verts.length>0&&verts.every(Number.isFinite),id+' CPU audit preview');
}
console.log('ORG-ASSET-02B: all three shop definition and geometry fingerprints match; CPU probe loads all five shop models.');

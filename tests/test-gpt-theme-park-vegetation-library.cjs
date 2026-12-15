'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/assets/models/';
const lib={G:require(root+'geometry.js'),D:require(root+'model-detail.js'),T:require(root+'trees.js'),F:require(root+'flowers.js'),S:require(root+'scenery-tools.js'),H:require(root+'shrubs.js'),C:require(root+'decor.js'),A:require(root+'facilities.js'),V:require(root+'library/vegetation.js')};
// Exact ordered streams from the original source at 2e8d0ed5a67edb82d70ab8ca45d2fde425981444.
function fingerprint(stream,h){const bytes=new DataView(new ArrayBuffer(8));for(let i=-1;i<stream.length;i++){bytes.setFloat64(0,i<0?stream.length:stream[i],true);for(let k=0;k<8;k++)h=Math.imul(h^bytes.getUint8(k),16777619)}return h>>>0}
function capture(id,x,z,level,smooth,part){
 const v=[],g=lib.G.create(()=>v,10);g.setModelProfile(lib.D.profile(level,smooth));let delays=[];
 if(id.startsWith('title:'))lib.T.create(g).tree(x,z,Number(id.slice(6)));
 else if(id==='shadeTree')lib.T.create(g).roundedTree(x,z);
 else if(['pine','birch','maple','palm'].includes(id))lib.T.create(g).variants[id](id,x,z);
 else if(id==='flowerBed')lib.F.create(g,lib.S).flower(x,z);
 else if(['roses','tulips','sunflowers','flower_island'].includes(id))lib.F.create(g,lib.S).variants[id](id,x,z);
 else if(id==='lily_pond')lib.C.create(g,lib.S).variants[id](id,x,z);
 else if(['shrub','hedge','topiary','ornamental_grass','hedge_row'].includes(id))lib.H.create(g,lib.S).variants[id](id,x,z);
 else if(['recruitment','research_centre','trauma_centre'].includes(id)){
  const M={items:{trauma_centre:{medicalFacility:{standby:[]}}}};
  delays=lib.A.create(g,M).models[id].build({x,z,part})||[];
 }else if(id==='coaster'){
  for(const [X,Z,W,D] of [[-4.5,.8,3.9,2.0],[1.2,2.0,3.4,1.9],[-2.2,5.1,2.9,1.15],[-6.3,-10.25,2.2,1.15],[-2.6,-10.25,2.2,1.15]]){
   lib.V.rectangularPlanter(g,x+X,z+Z,[.045,W,.14,D,'#c5b69b'],[.185,W-.22,.045,D-.22,'#779e58']);
   for(let i=0;i<5;i++){const xx=x+X+(i-2)*W*.17,zz=z+Z+(i%2?.20:-.20);lib.V.floweringShrub(g,xx,zz,[.39,.31,.23,.28,i%2?'#6fa650':'#4c924d',8,5],[.59,.09,.075,.09,i%2?'#f4c357':'#ef876b',6,4])}
  }
  delays=Array(g.vertexCount()).fill(2.44);
 }else if(id==='railway'){
  for(const X of [-3.1,0,3.1]){
   lib.V.rectangularPlanter(g,x+X,z,[.05,1.8,.15,1.5,'#b3a18b'],[.20,1.60,.045,1.30,'#6e9556']);
   for(let j=0;j<4;j++)lib.V.floweringShrub(g,x+X+(j-1.5)*.38,z+(j%2?.28:-.28),[.35,.22,.20,.22,'#568b54',6,4],[.52,.09,.08,.09,j%2?'#efb858':'#e77d69',6,4]);
  }
 }else throw Error(id);
 return {v,delays};
}
const expected={"title:0.85":2480964324,"title:1":2827036117,"title:2.8":178090496,"shadeTree":300080065,"pine":2588722953,"birch":172081379,"maple":2568801071,"palm":1755175936,"flowerBed":1574380869,"roses":1076346253,"tulips":2155081981,"sunflowers":3925691409,"flower_island":2237387957,"shrub":3683239545,"hedge":3499563669,"topiary":2996160697,"ornamental_grass":514373301,"hedge_row":711564053,"lily_pond":74128621,"recruitment":3076588549,"research_centre":2620406461,"trauma_centre":1127261645,"coaster":3940709493,"railway":1477924805};
let cases=0;
for(const [id,want] of Object.entries(expected)){
 let h=2166136261;const parts=['recruitment','research_centre'].includes(id)?[null,'station','track']:[null];
 for(const level of [0,1,2])for(const smooth of [false,true])for(const [x,z] of [[0,0],[7,11],[-3.25,14.5],[23.123,-1.317]])for(const part of parts){
  const {v,delays}=capture(id,x,z,level,smooth,part);
  assert(v.length>0&&v.length%30===0&&v.every(Number.isFinite),id);assert(delays.every(Number.isFinite),id+' delay');
  h=fingerprint(v,h);
  if(['recruitment','research_centre','trauma_centre','coaster','railway'].includes(id))h=fingerprint(delays,h);
  cases++;
 }
 assert.equal(h,want,id+' vegetation fingerprint');
}
console.log('VAL-01F vegetation parity: '+cases+' cases passed.');

'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/assets/models/';
const G=require(root+'geometry.js'),D=require(root+'model-detail.js'),F=require(root+'facilities.js'),S=require(root+'library/signage.js');
let v=[];const geo=G.create(()=>v,10);
function emit(fn){v=[];fn();return v.slice()}
function sign(x,y,z,kind){return emit(()=>S.restroomPictograms(geo,x,y,z,0,1,{kind,offset:0,scale:1.52,spacing:0,color:'#fff6dc'}))}
assert.deepEqual(sign(0,0,0,'pair').slice(60),[...sign(0,0,0,'male'),...sign(0,0,0,'female')],'single and paired symbols use identical geometry');
assert.throws(()=>sign(0,0,0,'unknown'));
for(const level of [0,1,2])for(const smooth of [false,true]){
 geo.setModelProfile(D.profile(level,smooth));
 const mesh=emit(()=>F.create(geo,{}).models.premium_restroom.build({x:0,z:0}));
 assert(mesh.every(Number.isFinite));
 for(let i=0;i<mesh.length;i+=10){
  const [x,y,z]=mesh.slice(i,i+3);
  assert(!(Math.abs(x)<1.22&&y>.23&&y<2.65&&z>2.25),'clear central approach');
 }
 for(const [side,kind] of [[-1,'male'],[1,'female']]){
  const icon=sign(side*3.55,3.23,2.95+.31,kind);
  let found=false;
  for(let i=0;i<mesh.length;i+=30){if(mesh[i]===icon[0]&&icon.every((n,j)=>Object.is(n,mesh[i+j]))){found=true;break;}}
  assert(found,'large individual '+kind+' sign is present');
 }
}
console.log('Premium restroom twin pavilion and shared pictograms passed.');

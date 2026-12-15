'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/assets/models/';
const G=require(root+'geometry.js'),D=require(root+'model-detail.js'),S=require(root+'shops.js');
const P=require(root+'library/props.js');
// Baseline captured directly from 7cbdba1d53cb45edf0590ebda7bbf404a9dc58ff, before extraction.
let v=[],h=2166136261,cases=0,values=0;
const geo=G.create(()=>v,10),model={guestPrice:b=>b.price,items:{lemonade:{service:{price:2.5}}}};
const a=S.create(geo,model).models.lemonadeKiosk,detail=a.immersive;
const bytes=new DataView(new ArrayBuffer(8));
function record(layer){
 assert(v.length>0&&v.every(Number.isFinite));
 if(layer)assert(v.length/10<=3000,'Low layer cap');
 for(let i=-1;i<v.length;i++){
  bytes.setFloat64(0,i<0?v.length:v[i],true);
  for(let k=0;k<8;k++)h=Math.imul(h^bytes.getUint8(k),16777619);
 }
 cases++;values+=v.length;
}
for(const level of [0,1,2])for(const smooth of [false,true]){
 geo.setModelProfile(D.profile(level,smooth));
 for(const l of [detail.static,...detail.attachments]){
  for(const price of l.variant?['$2.50','$123.45','$0.00']:[undefined]){
   v=[];l.build(price);record(true);
  }
 }
 for(const part of [null,'station','track']){
  v=[];a.build({x:7,z:11,part,paving:false});record(false);
 }
}
assert.equal(cases,60);assert.equal(values,772920);assert.equal(h>>>0,2516528017);
const colors={dark:'#264b49',cream:'#fff0ce'};
v=[];P.cashRegister(geo,[.55,1.165,1.40],colors);const first=v.slice();
v=[];P.cashRegister(geo,[1.55,3.165,4.40],colors);
assert.equal(v.length,first.length);
for(let i=0;i<v.length;i+=10){
 assert(Math.abs(v[i]-first[i]-1)<1e-8);
 assert(Math.abs(v[i+1]-first[i+1]-2)<1e-8);
 assert(Math.abs(v[i+2]-first[i+2]-3)<1e-8);
}
console.log('VAL-01H shared prop and sign parity: '+cases+' captures passed.');

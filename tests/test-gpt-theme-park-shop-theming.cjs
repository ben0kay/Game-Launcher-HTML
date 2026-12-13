'use strict';
const assert=require('node:assert/strict');
const G=require('../games/gpt-theme-park/assets/models/geometry.js');
const D=require('../games/gpt-theme-park/assets/models/model-detail.js');
const Shops=require('../games/gpt-theme-park/assets/models/shops.js');
const M=require('../games/gpt-theme-park/model.js');
let verts=[];const geo=G.create(()=>verts),models=Shops.create(geo,M).models;
const make=(id,part,paving,level,smooth)=>{verts=[];geo.setModelProfile(D.profile(level,smooth));models[id].build({x:0,z:0,part,paving});return verts};
for(const [id,model,height] of [['burger','burger',3.52],['lemonade','lemonadeKiosk',4.52]]){
 const item=M.items[id];assert.equal(item.w,2);assert.equal(item.h,2);assert.equal(item.height,height);
 assert.equal(item.lights.length,1);assert.equal(item.lights[0].radius,3.1);assert.equal(item.lights[0].color,'#ffdf95');
 for(const level of [0,1,2])for(const smooth of [false,true])for(const paving of [null,'garden']){
  const whole=make(model,null,paving,level,smooth),station=make(model,'station',paving,level,smooth),track=make(model,'track',paving,level,smooth);
  assert(whole.length>0&&station.length>0&&track.length>0);
  assert.equal(whole.length,station.length+track.length);
  assert(whole.every(Number.isFinite));assert(whole.length%30===0);
  let maxY=0,emissive=0;
  for(let i=0;i<whole.length;i+=10){
   assert(Math.abs(whole[i])<=2.000001&&Math.abs(whole[i+2])<=2.000001,id+' footprint');
   assert(whole[i+1]>=0&&whole[i+1]<=height+.001,id+' height');
   maxY=Math.max(maxY,whole[i+1]);
   if(Math.floor(whole[i+9]/2)===G.materials.emissive.id)emissive++;
  }
  assert(maxY>height-.15,id+' top');
  assert(emissive>=6,id+' lamp');
  assert(whole.length/30<2500,id+' bounded triangles: '+whole.length/30);
 }
}
console.log('Themed kiosks: footprint, heights, materials, staged geometry, paving variants and mesh budgets passed.');

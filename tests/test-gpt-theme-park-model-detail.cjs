'use strict';
const assert=require('node:assert/strict');
const G=require('../games/gpt-theme-park/assets/models/geometry.js');
const D=require('../games/gpt-theme-park/assets/models/model-detail.js');
const M=require('../games/gpt-theme-park/model.js');
let vertices=[];
const geo=G.create(()=>vertices);
function mesh(level,smooth,emit){
 vertices=[];
 geo.setModelProfile(D.profile(level,smooth));
 emit();
 assert(vertices.length>0&&vertices.length%30===0);
 assert(vertices.every(Number.isFinite));
 for(let i=0;i<vertices.length;i+=30){
  const a=vertices.slice(i,i+3),b=vertices.slice(i+10,i+13),c=vertices.slice(i+20,i+23);
  const u=b.map((n,k)=>n-a[k]),v=c.map((n,k)=>n-a[k]);
  const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  assert(Math.hypot(...cross)>1e-8,'nondegenerate triangle');
  for(let j=i;j<i+30;j+=10){
   const normal=vertices.slice(j+6,j+9);
   assert(Math.abs(Math.hypot(...normal)-1)<1e-8);
   assert(cross.reduce((sum,value,k)=>sum+value*normal[k],0)>0,'normal matches front face');
  }
 }
 return vertices;
}
const color=G.surface('#b0a090','wood');
for(const draw of [
 ()=>geo.taperedCylinder(0,0,0,1,.5,2,color,12),
 ()=>geo.taperedCylinder(0,0,0,1,0,2,color,12),
 ()=>geo.smoothRod([1,0,1],[2,3,0],.2,color,8),
 ()=>geo.ellipsoid(0,0,0,1,.8,.5,color,12,8),
 ()=>{
  geo.beveledBox(0,0,0,2,1,1,color);
  geo.roundedPost(2,0,0,.2,1,color);
  geo.bevelTrim(0,1,0,1,.10,.15,color);
 }
]){
 const low=mesh(0,true,draw),high=mesh(2,true,draw),flat=mesh(2,false,draw);
 assert(low.length<high.length);
 assert.equal(high.length,flat.length);
 assert.notDeepEqual(high,flat);
 assert(high.every((value,i)=>i%10>2||value===flat[i]));
 assert(high.every((value,i)=>i%10!==9||Math.floor(value/2)===G.materials.wood.id));
}
const bevel=mesh(2,true,()=>geo.beveledBox(0,0,0,2,1,1,color));
assert(bevel.every((v,i)=>i%10>2||v>=[-1,0,-.5][i%10]&&v<=[1,1,.5][i%10]));
assert(M.prefs(null).smoothModels);
assert.equal(M.prefs(null).modelDetail,1);
assert.equal(M.graphicsPreset('performance').modelDetail,0);
assert.equal(M.graphicsPreset('enhanced').modelDetail,2);
assert.equal(M.prefs({graphicsVersion:2,modelDetail:99,smoothModels:false}).modelDetail,1);
assert.equal(M.prefs({graphicsVersion:2,modelDetail:99,smoothModels:false}).smoothModels,false);
console.log('Model detail: winding, normals, bounds, material IDs, presets and geometry budgets passed.');

for(const level of [0,1,2]){
 for(const smooth of [true,false]){
  for(const previous of [false,true]){
   for(const span of [32,64,72,80,120]){
    assert.equal(D.distant(span,previous,false),false);
    assert.equal(D.profile(D.distant(span,previous,false)?0:level,smooth),D.profile(level,smooth));
   }
  }
 }
}
assert.equal(D.distant(80,false,true),true);
assert.equal(D.distant(72,true,true),true);
assert.equal(D.distant(72,false,true),false);
assert.equal(D.distant(64,true,true),false);
console.log('Fixed world detail preserves graphics profile across zoom; opt-in hysteresis retained.');

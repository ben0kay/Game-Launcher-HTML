'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/assets/models/';
const Geometry=require(root+'geometry.js'),Detail=require(root+'model-detail.js'),Kiosks=require(root+'shops/kiosks.js'),Registry=require(root+'registry.js');
const verts=[],geo=Geometry.create(()=>verts,10),M={guestPrice:b=>b.price,items:{burger:{service:{price:5}}}};
const visual=Kiosks.create(geo,M).models.burger,art=visual.immersive;
assert.equal(art.attachments.length,5);
assert.equal(Registry.create({burger:{id:'burger'}},{burger:visual}).burger,visual);
let count=0;
for(const level of [0,1,2])for(const smooth of [false,true]){
 geo.setModelProfile(Detail.profile(level,smooth));
 for(const layer of [art.static,...art.attachments]){
  verts.length=0;layer.build('$5.00');
  assert.ok(verts.length>0&&verts.length/10<=3000&&verts.every(Number.isFinite),'Low layer budget');
  for(let i=0;i<verts.length;i+=10){
   const [x,y,z]=verts.slice(i,i+3).map((v,k)=>v+(layer.anchor?.[['x','y','z'][k]]??0));
   assert.ok(Math.hypot(x,y-art.bounds.height,z)<=art.bounds.radius,'culling bound');
   assert.ok(Math.abs(x)<=2&&Math.abs(z)<=2&&y>=0&&y<=3.52,'existing footprint');
  }
  const first=verts.slice();verts.length=0;layer.build('$5.00');assert.deepEqual(verts,first);count++;
 }
}
assert.equal(art.attachments[4].variant({id:'burger',price:7.25}),'$7.25');
assert.equal(art.attachments[4].variant({id:'burger'}),'$5.00');
const worker=art.attachments[2],arm=art.attachments[3],pose={};
assert.equal(worker.visible({},null,{serviceAge:()=>null}),false);
assert.equal(worker.visible({},null,{serviceAge:()=>Infinity}),true);
assert.equal(arm.rest,true);
arm.pose(pose,{},null,0,{serviceAge:()=>.8});assert.ok(pose.pitch<-.4);
arm.pose(pose,{},null,0,{serviceAge:()=>Infinity});assert.ok(Math.abs(pose.pitch)<1e-9);
console.log('Burger immersive geometry: '+count+' captures and price/serving checks.');

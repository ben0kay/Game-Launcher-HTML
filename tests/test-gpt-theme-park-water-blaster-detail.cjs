'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root='../games/gpt-theme-park/assets/models/';
const Geometry=require(root+'geometry.js'),Detail=require(root+'model-detail.js'),Registry=require(root+'registry.js');
const props=require(root+'library/props.js'),signage=require(root+'library/signage.js');
const source=fs.readFileSync(path.join(__dirname,root,'carnival.js'),'utf8');
const Models=vm.runInNewContext(source+'\nParkCarnivalModels',{ParkModelProps:props,ParkModelSignage:signage,ParkModel:{operationalAvailable:(b,ready)=>ready&&!b.closed&&!b.breakdown}});
const verts=[],geo=Geometry.create(()=>verts,10),visual=Models.create(geo,{}).carnival_water_blaster;
const art=visual.immersive;
assert.equal(art.attachments.length,8);
assert.equal(Registry.create({carnival_water_blaster:{id:'carnival_water_blaster'}},{carnival_water_blaster:visual}).carnival_water_blaster,visual);
const counts=[];
for(const level of [0,1,2])for(const smooth of [false,true]){
 geo.setModelProfile(Detail.profile(level,smooth));
 for(const layer of [art.static,...art.attachments]){
  verts.length=0;layer.build();
  assert.ok(verts.length>0&&verts.length/10<=3000&&verts.length%30===0,'Low layer budget');
  assert.ok(verts.every(Number.isFinite),'finite geometry');
  for(let i=0;i<verts.length;i+=10){
   const [x,y,z]=verts.slice(i,i+3).map((v,k)=>v+(layer.anchor?.[['x','y','z'][k]]??0));
   assert.ok(Math.hypot(x,y-art.bounds.height,z)<=art.bounds.radius,'conservative culling bounds');
   assert.ok(Math.abs(x)<=4&&Math.abs(z)<=3&&y>=0&&y<=4.7,'existing footprint and height');
  }
  const first=verts.slice();verts.length=0;layer.build();assert.deepEqual(verts,first,'deterministic cached layer');
  counts.push(first.length/10);
 }
}
console.log('Water Blaster Race immersive art: '+counts.length+' captures; max '+Math.max(...counts)+' vertices/layer.');

const game={ready:true,time:2,players:[{slot:0,settled:true},{slot:2,settled:true}],flash:0,winner:-1},b={},services={carnivalFor:()=>game};
assert.equal(art.animated.variant(b,null,services),5);
for(let mask=1;mask<16;mask++){verts.length=0;art.animated.build(mask);assert.ok(verts.length>0&&verts.length/10<=6000&&verts.every(Number.isFinite));}
assert.equal(art.attachments[6].visible(b,null,services),true);
assert.equal(art.attachments[6].visible({closed:true},null,services),false);
const win=art.attachments[7],out={};assert.equal(win.visible(b,null,services),false);
game.players=[];game.flash=1;game.winner=3;
assert.equal(art.animated.variant(b,null,services),null);assert.equal(win.visible(b,null,services),true);win.pose(out,b,null,0,services);assert.ok(Math.abs(out.x-2.475)<1e-9);
game.flash=0;assert.equal(win.visible(b,null,services),false);

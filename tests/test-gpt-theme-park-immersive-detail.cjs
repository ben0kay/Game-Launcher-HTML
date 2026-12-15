'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const Detail=require(root+'rendering/pov/immersive-detail.js');
const Camera=require(root+'rendering/pov/perspective-camera.js');
const Settings=require(root+'persistence/settings.js').create();
const Registry=require(root+'assets/models/registry.js');

for(const intent of ['visitor-walking','free-walking']){
 assert.equal(Detail.eligible(intent,false,false),true);
 assert.equal(Detail.eligible(intent,false,true),false);
 assert.equal(Detail.eligible(intent,true,false),false);
}
for(const intent of [null,'staff','ride','management','preview','map','cctv']){
 assert.equal(Detail.eligible(intent,false,false),false);
}
assert.equal(Settings.prefs(null).immersiveDetail,1);
for(const level of [0,1,2,3])assert.equal(Settings.prefs({graphicsVersion:2,immersiveDetail:level}).immersiveDetail,level);
assert.equal(Settings.prefs({graphicsVersion:2,immersiveDetail:4}).immersiveDetail,1);

let uploads=0,releases=0,animated=0,passes=0;
const layer={build(){}};
const provider={
 bounds:{height:1.5,radius:2},static:layer,elevation:b=>b.elevation,
 animated:{build(){},visible:b=>!b.closed,pose(out){animated++;out.z=1}}
};
const model={footprint:(id,x,z)=>({x,z,w:1,h:1}),constructing:b=>b.constructing};
const visuals=Registry.create({test:{id:'test'}},{test:{build(){},immersive:provider}});
assert.throws(()=>Registry.create({}, {test:{build(){},immersive:{bounds:{height:1,radius:0},static:layer}}}),/Invalid park visual/);
const detail=Detail.create({model,visuals,buildMesh:()=>++uploads,release:mesh=>{if(mesh)releases++}});
const camera=Camera.create({}, {minX:-100,maxX:100,minZ:-100,maxZ:100});
const building={id:'test',x:0,z:0,rot:1,elevation:.2};
const state={camera,buildings:[building],layout:0,width:800,height:600,level:2,motion:true,now:0,minutes:720};
function draw(distance,{heading=0,intent='visitor-walking',capturing=false,menu=false}={}){
 camera.freePose({x:1,y:0,z:1-distance,heading,pitch:0},1.6);
 state.now+=16;
 const draws=[];
 if(Detail.eligible(intent,menu,capturing)){
  passes++;
  detail.draw({...state,mesh:(buffer,_angle,_progress,_spin,_pivot,_tint,pose)=>draws.push([buffer,pose.x,pose.y,pose.z,...pose.forward])});
 }
 return draws;
}
assert.equal(draw(10,{heading:Math.PI}).length,0);
assert.equal(uploads,0,'offscreen detail is lazy');
assert.deepEqual(draw(10),[[1,1,.2,1,-1,0,Math.cos(Math.PI/2)],[2,0,.2,1,-1,0,Math.cos(Math.PI/2)]]);
assert.equal(animated,1);
const prior=passes;
assert.equal(draw(10,{capturing:true}).length,0);
assert.equal(passes,prior);
assert.equal(uploads,2);
assert.equal(draw(25).length,2,'animated exit hysteresis');
assert.equal(draw(27).length,1);
assert.equal(draw(25).length,1,'animated re-entry threshold');
assert.equal(draw(24).length,2);
assert.equal(draw(49).length,1,'static exit hysteresis');
assert.equal(draw(51).length,0);
assert.equal(draw(49).length,0);
assert.equal(draw(48).length,1);
state.motion=false;
const stopped=animated;
assert.equal(draw(10).length,1);
assert.equal(animated,stopped);
state.motion=true;building.closed=true;
assert.equal(draw(10).length,1);
building.constructing=true;
assert.equal(draw(10).length,0);
building.constructing=false;
building.x=1;state.layout++;
assert.equal(draw(10)[0][1],3,'relocations update the local-mesh transform');
state.buildings=[];state.layout++;
assert.equal(draw(10).length,0);
state.level=0;draw(10);
assert.equal(releases,2);
assert.equal(detail.pending,false);
assert.equal(detail.animating,false);

state.level=1;
state.buildings=Array.from({length:9},(_,i)=>({id:'test',x:i%3-1,z:Math.floor(i/3),rot:0}));
assert.equal(draw(12,{intent:'free-walking'}).length,8,'object cap and shared geometry');
assert.equal(uploads,3);
detail.clear();detail.clear();
assert.equal(releases,3);
const many=Object.fromEntries(Array.from({length:18},(_,i)=>[i,{immersive:{
 bounds:provider.bounds,static:{build(){}}
}}]));
let created=0,deleted=0,submitted=0;
const bounded=Detail.create({model,visuals:many,buildMesh:()=>++created,release:()=>deleted++});
const budgetState={...state,mesh:()=>submitted++,level:1};
camera.freePose({x:1,y:0,z:-9,heading:0,pitch:0},1.6);
budgetState.buildings=[{id:0,x:0,z:0},{id:1,x:0,z:1}];
bounded.draw(budgetState);
assert.deepEqual([created,submitted,bounded.pending],[1,1,true]);
bounded.draw(budgetState);
assert.deepEqual([created,submitted,bounded.pending],[2,3,false]);
for(let id=2;id<18;id++){
 budgetState.buildings=[{id,x:0,z:0}];
 bounded.draw(budgetState);
}
assert.deepEqual([created,deleted],[18,2],'oldest resources are evicted at the tier cache limit');
bounded.clear();
assert.equal(deleted,created);
console.log('Theme Park immersive detail smoke checks passed');

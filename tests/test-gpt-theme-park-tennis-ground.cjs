'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/';
const Geometry=require(root+'assets/models/geometry.js'),Models=require(root+'assets/models/shops.js'),Registry=require(root+'assets/models/registry.js'),Placed=require(root+'rendering/placed-models.js');
const item=require(root+'assets/definitions.js').find(d=>d.id==='tennis_court');
function verify(Geometry,Models,Registry,Placed,item,assert){
 const verts=[],geo=Geometry.create(()=>verts),family=Models.create(geo,{}).models;
 const tennis=family.tennis_court,ordinary={id:'ordinary',w:1,h:1};
 const items={tennis_court:item,ordinary},visuals=Registry.create(items,{tennis_court:tennis,ordinary:{build(){}}});
 const model={items,footprint:(id,x,z,rot)=>({x,z,w:rot%2?items[id].h:items[id].w,h:rot%2?items[id].w:items[id].h})};
 let paved=0;const place=Placed.create(geo,model,visuals,()=>paved++,()=>verts,10);
 for(let rot=0;rot<4;rot++)for(const path of ['plaza','garden',null]){
  verts.length=0;paved=0;place({id:'tennis_court',x:0,z:0,rot},path);
  assert(paved===0,'authored grass must not inherit frontage paving');
  assert(verts.length>0&&verts.every(Number.isFinite),'finite mesh');
  let grass=0,hard=0;
  for(let i=9;i<verts.length;i+=10){
   const material=Math.floor(verts[i]/2);
   if(material===geo.materials.meadow.id)grass++;
   if(material===geo.materials.concrete.id)hard++;
  }
  assert(grass===36&&hard>=36,'grass base and hard playing surface retained');
 }
 paved=0;place({id:'ordinary',x:0,z:0,rot:0},'plaza');assert(paved===1,'ordinary frontage preserved');
 let rejected=false;try{Registry.create({ordinary},{ordinary:{build(){},ground:'invalid'}})}catch(e){rejected=true}
 assert(rejected,'invalid visual ground rejected');
}
verify(Geometry,Models,Registry,Placed,item,assert);
console.log('Tennis landscaped ground: all four rotations, plaza/garden/no frontage, materials and legacy paving passed.');

'use strict';
// Vegetation recipes use existing geometry; no random draws or placement state.
// Preserve legacy sphere vs detail-aware ellipsoid, segment counts and ordering.
const ParkModelVegetation=(()=>{
 function taperedTree(geo,x,z,trunk,crowns,scale=1){
  const [y,bottom,top,height,color,sides]=trunk;
  geo.taperedCylinder(x,y,z,bottom*scale,top*scale,height*scale,color,sides);
  for(const [dx,Y,dz,rx,ry,rz,c,n,m] of crowns)
   geo.ellipsoid(x+dx*scale,Y*scale,z+dz*scale,rx*scale,ry*scale,rz*scale,c,n,m);
 }
 function rectangularPlanter(geo,x,z,base,soil){
  geo.box(x,base[0],z,...base.slice(1));
  geo.box(x,soil[0],z,...soil.slice(1));
 }
 function roundPlanter(geo,x,z,base,soil){
  geo.cylinder(x,base[0],z,...base.slice(1));
  geo.cylinder(x,soil[0],z,...soil.slice(1));
 }
 function foliageRow(geo,x,z,offsets,{y,rx,ry,rz,color,n,m}){
  for(const [i,dx] of offsets.entries())geo.sphere(x+dx,y,z,rx,ry,rz,typeof color==='function'?color(i):color,n,m);
 }
 function stemAndLeaf(geo,x,z,stem,leaf){
  const [bottom,top,radius,color,sides]=stem;
  geo.rod([x,bottom,z],[x,top,z],radius,color,sides);
  if(leaf){const [dx,y,rx,ry,rz,c,n,m]=leaf;geo.sphere(x+dx,y,z,rx,ry,rz,c,n,m)}
 }
 function stemmedBloom(geo,x,z,stem,bloom,leaf){
  stemAndLeaf(geo,x,z,stem,leaf);
  geo.sphere(x,bloom[0],z,...bloom.slice(1));
 }
 function floweringShrub(geo,x,z,foliage,bloom){
  geo.sphere(x,foliage[0],z,...foliage.slice(1));
  geo.sphere(x,bloom[0],z,...bloom.slice(1));
 }
 // Named, fixed-scale indoor prop catalogue. Radius is a conservative floor collision envelope.
 const indoorPlants=Object.freeze({
  leafyFloor:Object.freeze({radius:.52,height:1.32,pot:[.24,.32,.40],leaves:7,spread:.34,leaf:[.16,.26,.10],stem:.65}),
  tabletop:Object.freeze({radius:.20,height:.42,pot:[.105,.15,.16],leaves:5,spread:.12,leaf:[.075,.12,.055],stem:.14}),
  floweringPot:Object.freeze({radius:.28,height:.65,pot:[.14,.20,.23],leaves:5,spread:.17,leaf:[.09,.14,.065],stem:.25,bloom:true})
 });
 function indoorPlant(geo,id,x,y,z,{pot='#d4ae82',soil='#695341',leaf='#4c9260',accent='#80ae69',flower='#efb05c'}={}){
  const p=indoorPlants[id];if(!p)throw Error('Unknown indoor plant: '+id);
  const [base,top,h]=p.pot;
  roundPlanter(geo,x,z,[y,base,top,h,pot,10],[y+h,top*.86,top*.86,.018,soil,10]);
  for(let i=0;i<p.leaves;i++){
   const a=i*Math.PI*2/p.leaves,dx=Math.cos(a)*p.spread,dz=Math.sin(a)*p.spread,up=p.stem*(.68+.14*(i%3));
   geo.rod([x,y+h,z],[x+dx,y+h+up,z+dz],.018,leaf,5);
   geo.sphere(x+dx,y+h+up,z+dz,...p.leaf,i%2?accent:leaf,7,4,true);
  }
  if(p.bloom){geo.rod([x,y+h,z],[x,y+h+p.stem+.07,z],.018,leaf,5);geo.sphere(x,y+h+p.stem+.07,z,.10,.075,.10,flower,7,4,true);}
 }
 return {taperedTree,rectangularPlanter,roundPlanter,foliageRow,stemAndLeaf,stemmedBloom,floweringShrub,indoorPlants,indoorPlant};
})();
if(typeof module!=='undefined')module.exports=ParkModelVegetation;

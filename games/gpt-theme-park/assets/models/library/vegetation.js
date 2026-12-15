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
 return {taperedTree,rectangularPlanter,roundPlanter,foliageRow,stemAndLeaf,stemmedBloom,floweringShrub};
})();
if(typeof module!=='undefined')module.exports=ParkModelVegetation;

'use strict';
const ParkFurnitureModels=(()=>{
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('./library/furniture.js');
 function create(geo,tools){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
 function bench(x,z){furniture.parkBench(geo,x,z,{frame:palette.dark,wood:palette.wood})}
  function variant(id,x,z){
   const {leaf,dark,stone,ball,planter}=tools.create(geo,x,z);
   switch(id){
   case 'iron_bench':furniture.ironBench(geo,x,z,{frame:dark,wood:'#c89b72'});break;
   case 'picnic':furniture.picnicTable(geo,x,z,{frame:dark,top:'#c79564',seat:'#d2a36c'});break;
   case 'garden_gazebo':{
    cylinder(x,.04,z,1.82,1.82,.20,stone,8);cylinder(x,.24,z,1.72,1.72,.07,'#e8d8b8',8);
    for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4,X=x+Math.cos(a)*1.49,Z=z+Math.sin(a)*1.49;cylinder(X,.31,Z,.15,.11,.20,'#b5a385',8);rod([X,.51,Z],[X,2.52,Z],.09,'#e5d0a6',6);box(X,2.44,Z,.26,.14,.26,'#c8a367')}
    cylinder(x,2.52,z,1.86,1.86,.13,'#d9b575',8);cylinder(x,2.65,z,1.83,.24,.65,'#3e8597',8);cylinder(x,3.30,z,.24,.12,.12,'#e4bc65',8);ball(x,3.48,z,.12,.14,.12,'#edc46f');break}
   }
  }
  return {bench,models:{parkBench:{build:({x,z})=>bench(x,z)}},variants:Object.fromEntries(["iron_bench","picnic","garden_gazebo"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFurnitureModels;

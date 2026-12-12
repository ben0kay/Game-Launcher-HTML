'use strict';
const ParkFurnitureModels=(()=>{
 function create(geo,tools){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
 function bench(x,z){for(const X of [x-.45,x+.45])box(X,.03,z,.1,.36,.44,palette.dark);box(x,.39,z,1.2,.12,.5,palette.wood);box(x,.56,z-.2,1.2,.25,.1,palette.wood)}
  function variant(id,x,z){
   const {leaf,dark,stone,ball,planter}=tools.create(geo,x,z);
   switch(id){
   case 'iron_bench':for(const dx of [-.60,.60]){rod([x+dx,.04,z-.22],[x+dx,.42,z-.22],.055,dark);rod([x+dx,.04,z+.22],[x+dx,.42,z+.22],.055,dark);rod([x+dx,.45,z+.24],[x+dx,.70,z+.24],.045,dark);rod([x+dx,.70,z+.24],[x+dx,.70,z-.22],.045,dark)}for(let i=0;i<3;i++)box(x,.40,z-.17+i*.17,1.42,.075,.13,'#c89b72');for(let i=0;i<3;i++)box(x,.55+i*.10,z-.25,1.42,.07,.06,'#c89b72');break;
   case 'picnic':for(const dx of [-.55,.55]){rod([x+dx,.04,z-.62],[x+dx,.72,z+.18],.06,dark);rod([x+dx,.04,z+.62],[x+dx,.72,z-.18],.06,dark)}for(const dz of [-.19,0,.19])box(x,.72,z+dz,1.56,.09,.17,'#c79564');for(const dz of [-.65,.65])box(x,.40,z+dz,1.60,.11,.32,'#d2a36c');break;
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

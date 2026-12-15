'use strict';
const ParkTreeModels=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('./library/vegetation.js');
 function create(geo){
  const {palette,tri,box,taperedCylinder,ellipsoid,smoothRod,disk,surface}=geo;
 function tree(x,z,s=1){vegetation.taperedTree(geo,x,z,[.02,.12,.09,.95,palette.wood,8],[[0,1.45,0,.69,.86,.68,surface(palette.tree,'foliage')],[-.32,1.22,.18,.49,.53,.45,palette.tree2]],s)}
 function roundedTree(x,z){disk(x+.22,z+.2,.83,.60,'#78b64e');vegetation.taperedTree(geo,x,z,[.05,.16,.11,1.05,palette.wood,14],[[0,1.50,0,.72,.85,.70,palette.tree],[-.42,1.28,.10,.52,.59,.51,palette.tree2],[.37,1.52,-.13,.51,.63,.51,'#63c75f'],[-.11,1.89,-.06,.50,.53,.50,'#79ce61']])}
  function variant(id,x,z){
   const ball=(X,Y,Z,rx,ry,rz,col)=>ellipsoid(X,Y,Z,rx,ry,rz,col,10,6);
   switch(id){
   case 'pine':taperedCylinder(x,.04,z,.14,.1,1.0,'#9e7656',8);for(let i=0;i<3;i++)taperedCylinder(x,.65+i*.78,z,.85-i*.18,.02,1.45-i*.11,['#347b59','#438f62','#62ad6f'][i],10);break;
   case 'birch':taperedCylinder(x,.04,z,.12,.085,2.65,'#e6dec2',8);for(let i=0;i<6;i++)box(x+(i%2?.08:-.08),.35+i*.36,z+.075,.11,.07,.025,'#605e55');for(const [dx,dz,y] of [[-.35,0,2.5],[.38,.12,2.65],[0,-.22,2.95]]){smoothRod([x,1.4,z],[x+dx,y-.45,z+dz],.055,'#e5dcc2',6);ball(x+dx,y,z+dz,.48,.69,.48,'#a8cc69')}break;
   case 'maple':vegetation.taperedTree(geo,x,z,[.04,.17,.11,1.35,'#94684a',10],[[0,2,0,.61,.6,.58,'#d9703c',10,6],[-.42,1.72,.1,.61,.6,.58,'#ea9149',10,6],[.38,1.9,-.12,.61,.6,.58,'#e8ac4c',10,6],[0,2.36,.1,.61,.6,.58,'#f1b951',10,6]]);break;
   case 'palm':smoothRod([x,.04,z],[x+.18,2.8,z-.13],.12,'#b49064',8);for(let i=0;i<8;i++){const a=i*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a),cx=x+.18,cz=z-.13;tri([cx,2.85,cz],[cx+dx*.82-dz*.22,2.58,cz+dz*.82+dx*.22],[cx+dx*1.00,2.18,cz+dz*1.00],'#418c65');tri([cx,2.85,cz],[cx+dx*1.00,2.18,cz+dz*1.00],[cx+dx*.82+dz*.22,2.58,cz+dz*.82-dx*.22],'#75b879')}ball(x+.18,2.84,z-.13,.22,.18,.22,'#558e53');break;
   }
  }
  return {tree,roundedTree,models:{shadeTree:{build:({x,z})=>roundedTree(x,z)}},variants:Object.fromEntries(["pine","birch","maple","palm"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkTreeModels;

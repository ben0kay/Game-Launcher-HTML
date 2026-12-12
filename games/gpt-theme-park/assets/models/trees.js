'use strict';
const ParkTreeModels=(()=>{
 function create(geo){
  const {palette,tri,box,taperedCylinder,ellipsoid,smoothRod,disk,surface}=geo;
 function tree(x,z,s=1){taperedCylinder(x,.02,z,.12*s,.09*s,.95*s,palette.wood,8);ellipsoid(x,1.45*s,z,.69*s,.86*s,.68*s,surface(palette.tree,'foliage'));ellipsoid(x-.32*s,1.22*s,z+.18*s,.49*s,.53*s,.45*s,palette.tree2)}
 function roundedTree(x,z){disk(x+.22,z+.2,.83,.60,'#78b64e');taperedCylinder(x,.05,z,.16,.11,1.05,palette.wood,14);ellipsoid(x,1.50,z,.72,.85,.70,palette.tree);ellipsoid(x-.42,1.28,z+.10,.52,.59,.51,palette.tree2);ellipsoid(x+.37,1.52,z-.13,.51,.63,.51,'#63c75f');ellipsoid(x-.11,1.89,z-.06,.50,.53,.50,'#79ce61')}
  function variant(id,x,z){
   const ball=(X,Y,Z,rx,ry,rz,col)=>ellipsoid(X,Y,Z,rx,ry,rz,col,10,6);
   switch(id){
   case 'pine':taperedCylinder(x,.04,z,.14,.1,1.0,'#9e7656',8);for(let i=0;i<3;i++)taperedCylinder(x,.65+i*.78,z,.85-i*.18,.02,1.45-i*.11,['#347b59','#438f62','#62ad6f'][i],10);break;
   case 'birch':taperedCylinder(x,.04,z,.12,.085,2.65,'#e6dec2',8);for(let i=0;i<6;i++)box(x+(i%2?.08:-.08),.35+i*.36,z+.075,.11,.07,.025,'#605e55');for(const [dx,dz,y] of [[-.35,0,2.5],[.38,.12,2.65],[0,-.22,2.95]]){smoothRod([x,1.4,z],[x+dx,y-.45,z+dz],.055,'#e5dcc2',6);ball(x+dx,y,z+dz,.48,.69,.48,'#a8cc69')}break;
   case 'maple':taperedCylinder(x,.04,z,.17,.11,1.35,'#94684a',10);for(const [dx,dz,y,col] of [[0,0,2.0,'#d9703c'],[-.42,.1,1.72,'#ea9149'],[.38,-.12,1.9,'#e8ac4c'],[0,.1,2.36,'#f1b951']])ball(x+dx,y,z+dz,.61,.6,.58,col);break;
   case 'palm':smoothRod([x,.04,z],[x+.18,2.8,z-.13],.12,'#b49064',8);for(let i=0;i<8;i++){const a=i*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a),cx=x+.18,cz=z-.13;tri([cx,2.85,cz],[cx+dx*.82-dz*.22,2.58,cz+dz*.82+dx*.22],[cx+dx*1.00,2.18,cz+dz*1.00],'#418c65');tri([cx,2.85,cz],[cx+dx*1.00,2.18,cz+dz*1.00],[cx+dx*.82+dz*.22,2.58,cz+dz*.82-dx*.22],'#75b879')}ball(x+.18,2.84,z-.13,.22,.18,.22,'#558e53');break;
   }
  }
  return {tree,roundedTree,models:{shadeTree:{build:({x,z})=>roundedTree(x,z)}},variants:Object.fromEntries(["pine","birch","maple","palm"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkTreeModels;

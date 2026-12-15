'use strict';
const ParkShrubModels=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('./library/vegetation.js');
 function create(geo,tools){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
  function variant(id,x,z){
   const {leaf,dark,stone,ball,planter}=tools.create(geo,x,z);
   switch(id){
   case 'shrub':for(let i=0;i<3;i++)ball(x+(i-1)*.36,.43,z+(i%2)*.12,.43,.40,.43,i===1?'#6eb267':'#438e59');break;
   case 'hedge':box(x,.045,z,1.65,.65,.83,'#408750');vegetation.foliageRow(geo,x,z,[-.57,-.19,.19,.57],{y:.67,rx:.29,ry:.23,rz:.40,color:'#6cac63',n:10,m:6});break;
   case 'topiary':cylinder(x,.04,z,.43,.33,.29,'#b88661',10);rod([x,.33,z],[x,1.60,z],.07,'#966c48',6);ball(x,.76,z,.48,.40,.48,'#4d925a');ball(x,1.39,z,.34,.35,.34,'#76b96e');break;
   case 'ornamental_grass':for(let i=0;i<10;i++){const a=i*2.399,dx=Math.cos(a),dz=Math.sin(a),H=.48+(i%4)*.10;tri([x-dz*.10,.04,z+dx*.10],[x+dx*.52,H,z+dz*.52],[x+dz*.10,.04,z-dx*.10],i%2?'#9ebf72':'#6ba05e')}break;
   case 'hedge_row':{box(x,.04,z,3.72,.74,.86,'#3f8650');vegetation.foliageRow(geo,x,z,Array.from({length:8},(_,i)=>(i-3.5)*.45),{y:.78,rx:.34,ry:.28,rz:.42,color:i=>i%2?'#72ad65':'#619f59',n:10,m:6});break}
   }
  }
  return {variants:Object.fromEntries(["shrub","hedge","topiary","ornamental_grass","hedge_row"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkShrubModels;

'use strict';
const ParkShrubModels=(()=>{
 function create(geo,tools){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
  function variant(id,x,z){
   const {leaf,dark,stone,ball,planter}=tools.create(geo,x,z);
   switch(id){
   case 'shrub':for(let i=0;i<3;i++)ball(x+(i-1)*.36,.43,z+(i%2)*.12,.43,.40,.43,i===1?'#6eb267':'#438e59');break;
   case 'hedge':box(x,.045,z,1.65,.65,.83,'#408750');for(const dx of [-.57,-.19,.19,.57])ball(x+dx,.67,z,.29,.23,.40,'#6cac63');break;
   case 'topiary':cylinder(x,.04,z,.43,.33,.29,'#b88661',10);rod([x,.33,z],[x,1.60,z],.07,'#966c48',6);ball(x,.76,z,.48,.40,.48,'#4d925a');ball(x,1.39,z,.34,.35,.34,'#76b96e');break;
   case 'ornamental_grass':for(let i=0;i<10;i++){const a=i*2.399,dx=Math.cos(a),dz=Math.sin(a),H=.48+(i%4)*.10;tri([x-dz*.10,.04,z+dx*.10],[x+dx*.52,H,z+dz*.52],[x+dz*.10,.04,z-dx*.10],i%2?'#9ebf72':'#6ba05e')}break;
   case 'hedge_row':{box(x,.04,z,3.72,.74,.86,'#3f8650');for(let i=0;i<8;i++)ball(x+(i-3.5)*.45,.78,z,.34,.28,.42,i%2?'#72ad65':'#619f59');break}
   }
  }
  return {variants:Object.fromEntries(["shrub","hedge","topiary","ornamental_grass","hedge_row"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkShrubModels;

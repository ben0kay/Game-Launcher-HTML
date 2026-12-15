'use strict';
const ParkFlowerModels=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('./library/vegetation.js');
 function create(geo,tools){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
 function flower(x,z){vegetation.rectangularPlanter(geo,x,z,[.03,1.35,.16,.72,'#ac8b66'],[.18,1.2,.06,.58,'#6ba16a']);for(let i=0;i<5;i++){const X=x-.48+i*.24,Z=z+(i%2?.15:-.12);vegetation.stemmedBloom(geo,X,Z,[.2,.43,.025,palette.tree],[.45,.105,.075,.105,i%2?'#f2c953':'#e97783',8,5])}}
  function variant(id,x,z){
   const {leaf,dark,stone,ball,planter}=tools.create(geo,x,z);
   switch(id){
   case 'roses':case 'tulips':case 'sunflowers':{
    planter(id==='roses');for(let i=0;i<7;i++){const a=i*2.399,r=i===0?0:.48,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,H=id==='sunflowers'?.78+(i%3)*.10:.42+(i%3)*.06;vegetation.stemAndLeaf(geo,X,Z,[.27,H,.026,leaf,5],[.09,H*.72,.12,.055,.07,'#79ad62',10,6]);
     if(id==='sunflowers'){ball(X,H+.06,Z,.16,.17,.07,'#f4c64b');ball(X,H+.06,Z+.07,.075,.083,.035,'#966132')}else if(id==='tulips'){cylinder(X,H,Z,.055,.115,.12,['#e98583','#edbc5c','#bd83bd'][i%3],7)}else{ball(X,H+.07,Z,.125,.10,.125,['#d85d78','#f18f9c','#e75f66'][i%3])}}
    break}
   case 'flower_island':{
    cylinder(x,.04,z,1.82,1.72,.24,stone,20);disk(x,z,1.60,1.60,'#709759',.285);
    for(let i=0;i<18;i++){const a=i*Math.PI*2/18,dx=Math.cos(a),dz=Math.sin(a),X=x+dx*1.12,Z=z+dz*1.12;vegetation.stemmedBloom(geo,X,Z,[.29,.61,.025,leaf,4],[.65,.17,.11,.17,['#e7859e','#f1c65a','#b58cce'][i%3],10,6])}
    for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(x+Math.cos(a)*.46,.57,z+Math.sin(a)*.46,.36,.31,.36,'#6bb06c')}ball(x,.83,z,.37,.35,.37,'#87c881');break}
   }
  }
  return {flower,models:{flowerBed:{build:({x,z})=>flower(x,z)}},variants:Object.fromEntries(["roses","tulips","sunflowers","flower_island"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFlowerModels;

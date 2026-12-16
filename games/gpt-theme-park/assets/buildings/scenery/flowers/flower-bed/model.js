'use strict';
const ParkFlowerBedModel=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 function build(geo,x,z,tools){
  const {palette}=geo;
  vegetation.rectangularPlanter(geo,x,z,[.03,1.35,.16,.72,'#ac8b66'],[.18,1.2,.06,.58,'#6ba16a']);for(let i=0;i<5;i++){const X=x-.48+i*.24,Z=z+(i%2?.15:-.12);vegetation.stemmedBloom(geo,X,Z,[.2,.43,.025,palette.tree],[.45,.105,.075,.105,i%2?'#f2c953':'#e97783',8,5])}
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkFlowerBedModel;

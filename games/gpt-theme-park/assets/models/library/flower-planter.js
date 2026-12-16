'use strict';
// Shared seven-flower arrangement retained from the original flower family.
const ParkFlowerPlanter=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('./vegetation.js');
 function build(geo,x,z,tools,round,tall,bloom){
  const {leaf,planter}=tools;
  planter(round);for(let i=0;i<7;i++){const a=i*2.399,r=i===0?0:.48,X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,H=tall?.78+(i%3)*.10:.42+(i%3)*.06;vegetation.stemAndLeaf(geo,X,Z,[.27,H,.026,leaf,5],[.09,H*.72,.12,.055,.07,'#79ad62',10,6]);
   bloom(X,H,Z,i);
  }
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkFlowerPlanter;

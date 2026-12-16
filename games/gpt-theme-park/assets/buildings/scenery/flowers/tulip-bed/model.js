'use strict';
const ParkTulipBedModel=(()=>{
 const planter=typeof ParkFlowerPlanter!=='undefined'?ParkFlowerPlanter:require('../../../../models/library/flower-planter.js');
 function build(geo,x,z,tools){
  const {ball}=tools;
  const {cylinder}=geo;
  planter.build(geo,x,z,tools,false,false,(X,H,Z,i)=>{cylinder(X,H,Z,.055,.115,.12,['#e98583','#edbc5c','#bd83bd'][i%3],7)});
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkTulipBedModel;

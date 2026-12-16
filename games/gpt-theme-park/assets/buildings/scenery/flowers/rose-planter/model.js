'use strict';
const ParkRosePlanterModel=(()=>{
 const planter=typeof ParkFlowerPlanter!=='undefined'?ParkFlowerPlanter:require('../../../../models/library/flower-planter.js');
 function build(geo,x,z,tools){
  const {ball}=tools;
  const {cylinder}=geo;
  planter.build(geo,x,z,tools,true,false,(X,H,Z,i)=>{ball(X,H+.07,Z,.125,.10,.125,['#d85d78','#f18f9c','#e75f66'][i%3])});
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkRosePlanterModel;

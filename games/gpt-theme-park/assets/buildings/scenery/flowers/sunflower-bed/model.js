'use strict';
const ParkSunflowerBedModel=(()=>{
 const planter=typeof ParkFlowerPlanter!=='undefined'?ParkFlowerPlanter:require('../../../../models/library/flower-planter.js');
 function build(geo,x,z,tools){
  const {ball}=tools;
  const {cylinder}=geo;
  planter.build(geo,x,z,tools,false,true,(X,H,Z,i)=>{ball(X,H+.06,Z,.16,.17,.07,'#f4c64b');ball(X,H+.06,Z+.07,.075,.083,.035,'#966132')});
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkSunflowerBedModel;

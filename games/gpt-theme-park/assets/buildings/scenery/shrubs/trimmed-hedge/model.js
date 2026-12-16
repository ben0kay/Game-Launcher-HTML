'use strict';
const ParkTrimmedHedgeModel=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 function build(geo,x,z,tools){
  const {tri,box,cylinder,rod}=geo;
  const {ball}=tools;
  box(x,.045,z,1.65,.65,.83,'#408750');vegetation.foliageRow(geo,x,z,[-.57,-.19,.19,.57],{y:.67,rx:.29,ry:.23,rz:.40,color:'#6cac63',n:10,m:6});
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkTrimmedHedgeModel;

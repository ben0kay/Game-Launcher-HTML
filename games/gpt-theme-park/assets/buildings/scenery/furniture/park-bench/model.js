'use strict';
const ParkParkBenchModel=(()=>{
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('../../../../models/library/furniture.js');
 function build(geo,x,z,tools){
  const {palette}=geo;
  furniture.parkBench(geo,x,z,{frame:palette.dark,wood:palette.wood})
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkParkBenchModel;

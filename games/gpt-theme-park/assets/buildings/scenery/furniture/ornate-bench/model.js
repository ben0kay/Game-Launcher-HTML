'use strict';
const ParkOrnateBenchModel=(()=>{
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('../../../../models/library/furniture.js');
 function build(geo,x,z,tools){
  const {dark}=tools;
  furniture.ironBench(geo,x,z,{frame:dark,wood:'#c89b72'});
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkOrnateBenchModel;

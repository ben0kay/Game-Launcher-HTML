'use strict';
const ParkFurnitureModels=(()=>{
 const benchModel=typeof ParkParkBenchModel!=='undefined'?ParkParkBenchModel:require('../buildings/scenery/furniture/park-bench/model.js');
 const iron_benchModel=typeof ParkOrnateBenchModel!=='undefined'?ParkOrnateBenchModel:require('../buildings/scenery/furniture/ornate-bench/model.js');
 const picnicModel=typeof ParkPicnicTableModel!=='undefined'?ParkPicnicTableModel:require('../buildings/scenery/furniture/picnic-table/model.js');
 const garden_gazeboModel=typeof ParkGardenGazeboModel!=='undefined'?ParkGardenGazeboModel:require('../buildings/scenery/structures/garden-gazebo/model.js');
 function create(geo,tools){
 function bench(x,z){benchModel.build(geo,x,z)}
  function variant(id,x,z){
   const {leaf,dark,stone,ball,planter}=tools.create(geo,x,z);
   switch(id){
   case 'iron_bench':iron_benchModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   case 'picnic':picnicModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   case 'garden_gazebo':garden_gazeboModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   }
  }
  return {bench,models:{parkBench:{build:({x,z})=>bench(x,z)}},variants:Object.fromEntries(["iron_bench","picnic","garden_gazebo"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFurnitureModels;

'use strict';
const ParkFlowerModels=(()=>{
 const flowerModel=typeof ParkFlowerBedModel!=='undefined'?ParkFlowerBedModel:require('../buildings/scenery/flowers/flower-bed/model.js');
 const rosesModel=typeof ParkRosePlanterModel!=='undefined'?ParkRosePlanterModel:require('../buildings/scenery/flowers/rose-planter/model.js');
 const tulipsModel=typeof ParkTulipBedModel!=='undefined'?ParkTulipBedModel:require('../buildings/scenery/flowers/tulip-bed/model.js');
 const sunflowersModel=typeof ParkSunflowerBedModel!=='undefined'?ParkSunflowerBedModel:require('../buildings/scenery/flowers/sunflower-bed/model.js');
 const flower_islandModel=typeof ParkFlowerIslandModel!=='undefined'?ParkFlowerIslandModel:require('../buildings/scenery/flowers/flower-island/model.js');
 function create(geo,tools){
  function flower(x,z){flowerModel.build(geo,x,z)}
  const builders={roses:rosesModel,tulips:tulipsModel,sunflowers:sunflowersModel,flower_island:flower_islandModel};
  function variant(id,x,z){
   const palette=tools.create(geo,x,z);
   if(Object.hasOwn(builders,id))builders[id].build(geo,x,z,palette);
  }
  return {flower,models:{flowerBed:{build:({x,z})=>flower(x,z)}},variants:Object.fromEntries(["roses","tulips","sunflowers","flower_island"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFlowerModels;

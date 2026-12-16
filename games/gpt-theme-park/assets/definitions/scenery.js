'use strict';
const ParkSceneryDefinitions=(()=>{
 const fountain=typeof ParkStoneFountainDefinition!=='undefined'?ParkStoneFountainDefinition:require('../buildings/scenery/water/stone-fountain/definition.js');
 const grand_fountain=typeof ParkGrandFountainDefinition!=='undefined'?ParkGrandFountainDefinition:require('../buildings/scenery/water/grand-fountain/definition.js');
 const lily_pond=typeof ParkLilyPondDefinition!=='undefined'?ParkLilyPondDefinition:require('../buildings/scenery/water/lily-pond/definition.js');
 const shadeTreeDefinition=typeof ParkShadeTreeDefinition!=='undefined'?ParkShadeTreeDefinition:require('../buildings/scenery/trees/shade-tree/definition.js');
 const pineDefinition=typeof ParkPineTreeDefinition!=='undefined'?ParkPineTreeDefinition:require('../buildings/scenery/trees/pine-tree/definition.js');
 const birchDefinition=typeof ParkBirchTreeDefinition!=='undefined'?ParkBirchTreeDefinition:require('../buildings/scenery/trees/birch-tree/definition.js');
 const mapleDefinition=typeof ParkAutumnMapleDefinition!=='undefined'?ParkAutumnMapleDefinition:require('../buildings/scenery/trees/autumn-maple/definition.js');
 const palmDefinition=typeof ParkPalmTreeDefinition!=='undefined'?ParkPalmTreeDefinition:require('../buildings/scenery/trees/palm-tree/definition.js');
 const flowerDefinition=typeof ParkFlowerBedDefinition!=='undefined'?ParkFlowerBedDefinition:require('../buildings/scenery/flowers/flower-bed/definition.js');
 const rosesDefinition=typeof ParkRosePlanterDefinition!=='undefined'?ParkRosePlanterDefinition:require('../buildings/scenery/flowers/rose-planter/definition.js');
 const tulipsDefinition=typeof ParkTulipBedDefinition!=='undefined'?ParkTulipBedDefinition:require('../buildings/scenery/flowers/tulip-bed/definition.js');
 const sunflowersDefinition=typeof ParkSunflowerBedDefinition!=='undefined'?ParkSunflowerBedDefinition:require('../buildings/scenery/flowers/sunflower-bed/definition.js');
 const flower_islandDefinition=typeof ParkFlowerIslandDefinition!=='undefined'?ParkFlowerIslandDefinition:require('../buildings/scenery/flowers/flower-island/definition.js');
 const shrubDefinition=typeof ParkRoundedShrubDefinition!=='undefined'?ParkRoundedShrubDefinition:require('../buildings/scenery/shrubs/rounded-shrub/definition.js');
 const hedgeDefinition=typeof ParkTrimmedHedgeDefinition!=='undefined'?ParkTrimmedHedgeDefinition:require('../buildings/scenery/shrubs/trimmed-hedge/definition.js');
 const topiaryDefinition=typeof ParkTopiaryDefinition!=='undefined'?ParkTopiaryDefinition:require('../buildings/scenery/shrubs/topiary/definition.js');
 const ornamental_grassDefinition=typeof ParkOrnamentalGrassDefinition!=='undefined'?ParkOrnamentalGrassDefinition:require('../buildings/scenery/shrubs/ornamental-grass/definition.js');
 const hedge_rowDefinition=typeof ParkLongHedgeDefinition!=='undefined'?ParkLongHedgeDefinition:require('../buildings/scenery/shrubs/long-hedge/definition.js');
 const benchDefinition=typeof ParkParkBenchDefinition!=='undefined'?ParkParkBenchDefinition:require('../buildings/scenery/furniture/park-bench/definition.js');
 const iron_benchDefinition=typeof ParkOrnateBenchDefinition!=='undefined'?ParkOrnateBenchDefinition:require('../buildings/scenery/furniture/ornate-bench/definition.js');
 const picnicDefinition=typeof ParkPicnicTableDefinition!=='undefined'?ParkPicnicTableDefinition:require('../buildings/scenery/furniture/picnic-table/definition.js');
 const lanternDefinition=typeof ParkGardenLanternDefinition!=='undefined'?ParkGardenLanternDefinition:require('../buildings/scenery/lighting/garden-lantern/definition.js');
 const tall_lampDefinition=typeof ParkTallParkLampDefinition!=='undefined'?ParkTallParkLampDefinition:require('../buildings/scenery/lighting/tall-park-lamp/definition.js');
 const garden_gazeboDefinition=typeof ParkGardenGazeboDefinition!=='undefined'?ParkGardenGazeboDefinition:require('../buildings/scenery/structures/garden-gazebo/definition.js');
 const statueDefinition=typeof ParkStarMonumentDefinition!=='undefined'?ParkStarMonumentDefinition:require('../buildings/scenery/decor/star-monument/definition.js');
 return {garden:[
  shadeTreeDefinition,
  flowerDefinition,
  benchDefinition,
  pineDefinition,
  birchDefinition,
  mapleDefinition,
  palmDefinition,
  rosesDefinition,
  tulipsDefinition,
  sunflowersDefinition,
  shrubDefinition,
  hedgeDefinition,
  topiaryDefinition,
  ornamental_grassDefinition,
  iron_benchDefinition,
  picnicDefinition,
 ],decor:[
  lanternDefinition,
  tall_lampDefinition,
  fountain,
  statueDefinition,
  grand_fountain,
  flower_islandDefinition,
  garden_gazeboDefinition,
  hedge_rowDefinition,
  lily_pond,
 ]};
})();
if(typeof module!=='undefined')module.exports=ParkSceneryDefinitions;

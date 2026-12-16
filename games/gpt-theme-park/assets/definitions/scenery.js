'use strict';
const ParkSceneryDefinitions=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('./templates.js');
 const fountain=typeof ParkStoneFountainDefinition!=='undefined'?ParkStoneFountainDefinition:require('../buildings/scenery/water/stone-fountain/definition.js');
 const grand_fountain=typeof ParkGrandFountainDefinition!=='undefined'?ParkGrandFountainDefinition:require('../buildings/scenery/water/grand-fountain/definition.js');
 const lily_pond=typeof ParkLilyPondDefinition!=='undefined'?ParkLilyPondDefinition:require('../buildings/scenery/water/lily-pond/definition.js');
 const shadeTreeDefinition=typeof ParkShadeTreeDefinition!=='undefined'?ParkShadeTreeDefinition:require('../buildings/scenery/trees/shade-tree/definition.js');
 const pineDefinition=typeof ParkPineTreeDefinition!=='undefined'?ParkPineTreeDefinition:require('../buildings/scenery/trees/pine-tree/definition.js');
 const birchDefinition=typeof ParkBirchTreeDefinition!=='undefined'?ParkBirchTreeDefinition:require('../buildings/scenery/trees/birch-tree/definition.js');
 const mapleDefinition=typeof ParkAutumnMapleDefinition!=='undefined'?ParkAutumnMapleDefinition:require('../buildings/scenery/trees/autumn-maple/definition.js');
 const palmDefinition=typeof ParkPalmTreeDefinition!=='undefined'?ParkPalmTreeDefinition:require('../buildings/scenery/trees/palm-tree/definition.js');
 const benchRest={diningPreference:1,slots:[
  {x:-.32,z:.02,y:.30},{x:.32,z:.02,y:.30}
 ]};
 const picnicRest={diningPreference:1.5,allSides:true,slots:[
  {x:-.37,z:-.65,y:.30,heading:0},{x:.37,z:-.65,y:.30,heading:0},
  {x:-.37,z:.65,y:.30,heading:Math.PI},{x:.37,z:.65,y:.30,heading:Math.PI}
 ]};
 return {garden:[
  shadeTreeDefinition,
  T.scenery({id:'flower',sceneryInfluence:{radius:2,strength:0.15},tags:['nature'],description:"A compact colourful flower bed for brightening park landscaping.",catalogueOrder:5,catalogueGroup:'flowers',capabilities:{model:'flowerBed',catalogueArt:'art-flower'},name:'Flower bed',cost:55,height:0.525}),
  T.seating({id:'bench',description:"A simple park bench where visitors can sit and recover stamina.",catalogueOrder:15,capabilities:{model:'parkBench',maintenance:'condition',catalogueArt:'art-bench'},facing:true,name:'Park bench',cost:75,height:0.81,amenity:benchRest}),
  pineDefinition,
  birchDefinition,
  mapleDefinition,
  palmDefinition,
  T.scenery({id:'roses',sceneryInfluence:{radius:2,strength:0.15},tags:['nature'],description:"A decorative planter filled with roses for colourful garden borders.",catalogueOrder:6,catalogueGroup:'flowers',name:"Rose planter",cost:75,height:0.71}),
  T.scenery({id:'tulips',sceneryInfluence:{radius:2,strength:0.15},tags:['nature'],description:"A neat bed of colourful tulips for formal and casual gardens.",catalogueOrder:7,catalogueGroup:'flowers',name:"Tulip bed",cost:65,height:0.66}),
  T.scenery({id:'sunflowers',sceneryInfluence:{radius:2,strength:0.15},tags:['nature'],description:"A cheerful display of tall sunflowers with golden blooms.",catalogueOrder:8,catalogueGroup:'flowers',name:"Sunflower bed",cost:85,height:1.25}),
  T.scenery({id:'shrub',sceneryInfluence:{radius:3,strength:0.18},tags:['nature'],description:"A low rounded green shrub for softening edges and filling garden spaces.",catalogueOrder:10,catalogueGroup:'shrubs',name:"Rounded shrub",cost:45,height:0.9}),
  T.scenery({id:'hedge',sceneryInfluence:{radius:3,strength:0.18},tags:['nature'],description:"A neatly trimmed hedge for creating formal garden borders.",catalogueOrder:11,catalogueGroup:'shrubs',name:"Trimmed hedge",cost:60,height:0.92}),
  T.scenery({id:'topiary',sceneryInfluence:{radius:3,strength:0.25},tags:['nature'],description:"A sculpted ornamental shrub that adds height and shape to landscaped areas.",catalogueOrder:12,catalogueGroup:'shrubs',name:"Topiary",cost:100,height:1.85}),
  T.scenery({id:'ornamental_grass',sceneryInfluence:{radius:2,strength:0.12},tags:['nature'],description:"A clump of tall decorative grass for natural-looking borders.",catalogueOrder:13,catalogueGroup:'shrubs',name:"Ornamental grass",cost:40,height:0.8}),
  T.seating({id:'iron_bench',description:"An ornate park bench offering visitors a place to sit and regain stamina.",catalogueOrder:16,capabilities:{maintenance:'condition'},facing:true,name:"Ornate bench",cost:110,height:0.85,amenity:benchRest}),
  T.seating({id:'picnic',description:"A four-seat picnic table for resting and enjoying takeaway food and drinks.",catalogueOrder:17,name:"Picnic table",cost:145,height:0.85,amenity:picnicRest}),
 ],decor:[
  T.scenery({id:'lantern',utilities:{electricityKw:0.04,schedule:'night'},description:"A compact decorative garden lantern for lining park paths.",catalogueOrder:20,catalogueGroup:'lighting',name:"Garden lantern",cost:85,height:2.7625,lights:[{height:2.34,radius:2.9375,strength:.30}]}),
  T.scenery({id:'tall_lamp',utilities:{electricityKw:0.08,schedule:'night'},description:"A tall decorative park lamp for plazas and landscaped areas.",catalogueOrder:21,catalogueGroup:'lighting',name:"Tall park lamp",cost:160,height:4.98,lights:[{height:4.76,radius:5.55,strength:.32}]}),
  fountain,
  T.scenery({id:'statue',sceneryInfluence:{radius:4,strength:0.4},description:"A golden star monument on a stone pedestal, ideal as a decorative landmark.",catalogueOrder:23,catalogueGroup:'decor',name:"Star monument",cost:190,height:2.4}),
  grand_fountain,
  T.scenery({id:'flower_island',sceneryInfluence:{radius:3,strength:0.3},tags:['nature'],description:"A generous two-tile-wide floral arrangement for colourful garden centrepieces.",catalogueOrder:9,catalogueGroup:'flowers',name:"Flower island",w:2,h:2,cost:210,height:1.18}),
  T.scenery({id:'garden_gazebo',sceneryInfluence:{radius:4,strength:0.4},description:"A covered ornamental garden pavilion with seating details.",catalogueOrder:19,catalogueGroup:'structures',name:"Garden gazebo",w:2,h:2,cost:480,height:3.62,tags:['seating', 'shelter']}),
  T.scenery({id:'hedge_row',sceneryInfluence:{radius:3,strength:0.25},tags:['nature'],description:"An extended trimmed hedge for creating longer landscaped borders.",catalogueOrder:14,catalogueGroup:'shrubs',name:"Long hedge",w:2,h:1,cost:110,height:1.1}),
  lily_pond,
 ]};
})();
if(typeof module!=='undefined')module.exports=ParkSceneryDefinitions;

'use strict';
const ParkSceneryDefinitions=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('./templates.js');
 const benchRest={diningPreference:1,slots:[
  {x:-.32,z:.02,y:.30},{x:.32,z:.02,y:.30}
 ]};
 const picnicRest={diningPreference:1.5,allSides:true,slots:[
  {x:-.37,z:-.65,y:.30,heading:0},{x:.37,z:-.65,y:.30,heading:0},
  {x:-.37,z:.65,y:.30,heading:Math.PI},{x:.37,z:.65,y:.30,heading:Math.PI}
 ]};
 return {garden:[
  T.scenery({id:'tree',clearancePadding:0.06,sceneryInfluence:{radius:4,strength:0.35},tags:['nature'],description:"A rounded leafy tree that adds natural greenery to gardens and landscaped areas.",catalogueOrder:0,catalogueGroup:'trees',capabilities:{model:'shadeTree',catalogueArt:'art-tree'},name:'Shade tree',cost:90,height:2.42}),
  T.scenery({id:'flower',sceneryInfluence:{radius:2,strength:0.15},tags:['nature'],description:"A compact colourful flower bed for brightening park landscaping.",catalogueOrder:5,catalogueGroup:'flowers',capabilities:{model:'flowerBed',catalogueArt:'art-flower'},name:'Flower bed',cost:55,height:0.525}),
  T.seating({id:'bench',description:"A simple park bench where visitors can sit and recover stamina.",catalogueOrder:15,capabilities:{model:'parkBench',maintenance:'condition',catalogueArt:'art-bench'},facing:true,name:'Park bench',cost:75,height:0.81,amenity:benchRest}),
  T.scenery({id:'pine',sceneryInfluence:{radius:4,strength:0.35},tags:['nature'],description:"A tall evergreen tree with layered foliage, ideal for woodland landscaping.",catalogueOrder:1,catalogueGroup:'trees',name:"Pine tree",cost:110,height:3.7}),
  T.scenery({id:'birch',sceneryInfluence:{radius:4,strength:0.35},tags:['nature'],description:"A slender pale-barked tree with light green foliage for natural gardens.",catalogueOrder:2,catalogueGroup:'trees',name:"Birch tree",cost:120,height:3.64}),
  T.scenery({id:'maple',clearancePadding:0.04,sceneryInfluence:{radius:4,strength:0.35},tags:['nature'],description:"A broad-canopied tree with warm orange and golden autumn foliage.",catalogueOrder:3,catalogueGroup:'trees',name:"Autumn maple",cost:135,height:2.96}),
  T.scenery({id:'palm',clearancePadding:0.19,sceneryInfluence:{radius:4,strength:0.35},tags:['nature'],description:"A tropical tree with a slender trunk and spreading green fronds.",catalogueOrder:4,catalogueGroup:'trees',name:"Palm tree",cost:145,height:3.4}),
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
  T.scenery({id:'lantern',utilities:{electricityKw:0.04},description:"A compact decorative garden lantern for lining park paths.",catalogueOrder:20,catalogueGroup:'lighting',name:"Garden lantern",cost:85,height:2.7625,lights:[{height:2.34,radius:2.9375,strength:.30}]}),
  T.scenery({id:'tall_lamp',utilities:{electricityKw:0.08,schedule:'night'},description:"A tall decorative park lamp for plazas and landscaped areas.",catalogueOrder:21,catalogueGroup:'lighting',name:"Tall park lamp",cost:160,height:4.98,lights:[{height:4.76,radius:5.55,strength:.32}]}),
  T.scenery({id:'fountain',utilities:{electricityKw:0.5,waterLitresPerHour:20},sceneryInfluence:{radius:5,strength:0.55},description:"A small ornamental stone fountain for garden accents.",catalogueOrder:22,catalogueGroup:'water',name:"Stone fountain",cost:240,height:1.55}),
  T.scenery({id:'statue',sceneryInfluence:{radius:4,strength:0.4},description:"A golden star monument on a stone pedestal, ideal as a decorative landmark.",catalogueOrder:23,catalogueGroup:'decor',name:"Star monument",cost:190,height:2.4}),
  T.scenery({id:'grand_fountain',unlockRequirements:'blueprint:unlock_grand_fountain',utilities:{electricityKw:1.5,waterLitresPerHour:60},sceneryInfluence:{radius:6,strength:0.8},description:"A large ornamental fountain with cascading water details for prominent plazas.",catalogueOrder:24,catalogueGroup:'water',name:"Grand fountain",w:2,h:2,cost:620,height:2.8}),
  T.scenery({id:'flower_island',sceneryInfluence:{radius:3,strength:0.3},tags:['nature'],description:"A generous two-tile-wide floral arrangement for colourful garden centrepieces.",catalogueOrder:9,catalogueGroup:'flowers',name:"Flower island",w:2,h:2,cost:210,height:1.18}),
  T.scenery({id:'garden_gazebo',sceneryInfluence:{radius:4,strength:0.4},description:"A covered ornamental garden pavilion with seating details.",catalogueOrder:19,catalogueGroup:'structures',name:"Garden gazebo",w:2,h:2,cost:480,height:3.62,tags:['seating', 'shelter']}),
  T.scenery({id:'hedge_row',sceneryInfluence:{radius:3,strength:0.25},tags:['nature'],description:"An extended trimmed hedge for creating longer landscaped borders.",catalogueOrder:14,catalogueGroup:'shrubs',name:"Long hedge",w:2,h:1,cost:110,height:1.1}),
  T.scenery({id:'lily_pond',sceneryInfluence:{radius:5,strength:0.55},description:"A decorative stone-edged pond with lily pads and aquatic plants.",catalogueOrder:25,catalogueGroup:'water',name:"Lily pond",w:3,h:2,cost:540,height:1}),
 ]};
})();
if(typeof module!=='undefined')module.exports=ParkSceneryDefinitions;

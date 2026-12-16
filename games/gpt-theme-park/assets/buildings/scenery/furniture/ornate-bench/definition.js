'use strict';
const ParkOrnateBenchDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 const {benchRest}=typeof ParkScenerySeating!=='undefined'?ParkScenerySeating:require('../../../../definitions/scenery-seating.js');
 return T.seating({id:'iron_bench',description:"An ornate park bench offering visitors a place to sit and regain stamina.",catalogueOrder:16,capabilities:{maintenance:'condition'},facing:true,name:"Ornate bench",cost:110,height:0.85,amenity:benchRest});
})();
if(typeof module!=='undefined')module.exports=ParkOrnateBenchDefinition;

'use strict';
const ParkParkBenchDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 const {benchRest}=typeof ParkScenerySeating!=='undefined'?ParkScenerySeating:require('../../../../definitions/scenery-seating.js');
 return T.seating({id:'bench',description:"A simple park bench where visitors can sit and recover stamina.",catalogueOrder:15,capabilities:{model:'parkBench',maintenance:'condition',catalogueArt:'art-bench'},facing:true,name:'Park bench',cost:75,height:0.81,amenity:benchRest});
})();
if(typeof module!=='undefined')module.exports=ParkParkBenchDefinition;

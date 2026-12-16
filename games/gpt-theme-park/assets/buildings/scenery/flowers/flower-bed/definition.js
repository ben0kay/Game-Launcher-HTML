'use strict';
const ParkFlowerBedDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'flower',sceneryInfluence:{radius:2,strength:0.15},tags:['nature'],description:"A compact colourful flower bed for brightening park landscaping.",catalogueOrder:5,catalogueGroup:'flowers',capabilities:{model:'flowerBed',catalogueArt:'art-flower'},name:'Flower bed',cost:55,height:0.525});
})();
if(typeof module!=='undefined')module.exports=ParkFlowerBedDefinition;

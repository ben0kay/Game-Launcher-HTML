'use strict';
const ParkTulipBedDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'tulips',sceneryInfluence:{radius:2,strength:0.15},tags:['nature'],description:"A neat bed of colourful tulips for formal and casual gardens.",catalogueOrder:7,catalogueGroup:'flowers',name:"Tulip bed",cost:65,height:0.66});
})();
if(typeof module!=='undefined')module.exports=ParkTulipBedDefinition;

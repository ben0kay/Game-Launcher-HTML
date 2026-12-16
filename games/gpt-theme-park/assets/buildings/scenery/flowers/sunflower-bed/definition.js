'use strict';
const ParkSunflowerBedDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'sunflowers',sceneryInfluence:{radius:2,strength:0.15},tags:['nature'],description:"A cheerful display of tall sunflowers with golden blooms.",catalogueOrder:8,catalogueGroup:'flowers',name:"Sunflower bed",cost:85,height:1.25});
})();
if(typeof module!=='undefined')module.exports=ParkSunflowerBedDefinition;

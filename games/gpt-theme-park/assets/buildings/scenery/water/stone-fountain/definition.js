'use strict';
const ParkStoneFountainDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'fountain',utilities:{electricityKw:0.5,waterLitresPerHour:20},sceneryInfluence:{radius:5,strength:0.55},description:"A small ornamental stone fountain for garden accents.",catalogueOrder:22,catalogueGroup:'water',name:"Stone fountain",cost:240,height:1.55});
})();
if(typeof module!=='undefined')module.exports=ParkStoneFountainDefinition;

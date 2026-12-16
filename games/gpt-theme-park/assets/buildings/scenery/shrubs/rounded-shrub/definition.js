'use strict';
const ParkRoundedShrubDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'shrub',sceneryInfluence:{radius:3,strength:0.18},tags:['nature'],description:"A low rounded green shrub for softening edges and filling garden spaces.",catalogueOrder:10,catalogueGroup:'shrubs',name:"Rounded shrub",cost:45,height:0.9});
})();
if(typeof module!=='undefined')module.exports=ParkRoundedShrubDefinition;

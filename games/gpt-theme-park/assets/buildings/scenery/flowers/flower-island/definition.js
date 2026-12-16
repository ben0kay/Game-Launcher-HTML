'use strict';
const ParkFlowerIslandDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'flower_island',sceneryInfluence:{radius:3,strength:0.3},tags:['nature'],description:"A generous two-tile-wide floral arrangement for colourful garden centrepieces.",catalogueOrder:9,catalogueGroup:'flowers',name:"Flower island",w:2,h:2,cost:210,height:1.18});
})();
if(typeof module!=='undefined')module.exports=ParkFlowerIslandDefinition;

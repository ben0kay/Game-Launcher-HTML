'use strict';
const ParkTrimmedHedgeDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'hedge',sceneryInfluence:{radius:3,strength:0.18},tags:['nature'],description:"A neatly trimmed hedge for creating formal garden borders.",catalogueOrder:11,catalogueGroup:'shrubs',name:"Trimmed hedge",cost:60,height:0.92});
})();
if(typeof module!=='undefined')module.exports=ParkTrimmedHedgeDefinition;

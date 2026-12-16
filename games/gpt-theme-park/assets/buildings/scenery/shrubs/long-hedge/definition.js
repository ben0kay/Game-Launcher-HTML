'use strict';
const ParkLongHedgeDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'hedge_row',sceneryInfluence:{radius:3,strength:0.25},tags:['nature'],description:"An extended trimmed hedge for creating longer landscaped borders.",catalogueOrder:14,catalogueGroup:'shrubs',name:"Long hedge",w:2,h:1,cost:110,height:1.1});
})();
if(typeof module!=='undefined')module.exports=ParkLongHedgeDefinition;

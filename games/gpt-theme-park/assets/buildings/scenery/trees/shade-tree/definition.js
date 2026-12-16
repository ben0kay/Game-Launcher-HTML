'use strict';
const ParkShadeTreeDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'tree',clearancePadding:0.06,sceneryInfluence:{radius:4,strength:0.35},tags:['nature'],description:"A rounded leafy tree that adds natural greenery to gardens and landscaped areas.",catalogueOrder:0,catalogueGroup:'trees',capabilities:{model:'shadeTree',catalogueArt:'art-tree'},name:'Shade tree',cost:90,height:2.42});
})();
if(typeof module!=='undefined')module.exports=ParkShadeTreeDefinition;

'use strict';
const ParkOrnamentalGrassDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'ornamental_grass',sceneryInfluence:{radius:2,strength:0.12},tags:['nature'],description:"A clump of tall decorative grass for natural-looking borders.",catalogueOrder:13,catalogueGroup:'shrubs',name:"Ornamental grass",cost:40,height:0.8});
})();
if(typeof module!=='undefined')module.exports=ParkOrnamentalGrassDefinition;

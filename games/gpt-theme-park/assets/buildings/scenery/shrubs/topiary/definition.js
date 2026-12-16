'use strict';
const ParkTopiaryDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'topiary',sceneryInfluence:{radius:3,strength:0.25},tags:['nature'],description:"A sculpted ornamental shrub that adds height and shape to landscaped areas.",catalogueOrder:12,catalogueGroup:'shrubs',name:"Topiary",cost:100,height:1.85});
})();
if(typeof module!=='undefined')module.exports=ParkTopiaryDefinition;

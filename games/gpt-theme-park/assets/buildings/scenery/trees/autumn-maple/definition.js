'use strict';
const ParkAutumnMapleDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'maple',clearancePadding:0.04,sceneryInfluence:{radius:4,strength:0.35},tags:['nature'],description:"A broad-canopied tree with warm orange and golden autumn foliage.",catalogueOrder:3,catalogueGroup:'trees',name:"Autumn maple",cost:135,height:2.96});
})();
if(typeof module!=='undefined')module.exports=ParkAutumnMapleDefinition;

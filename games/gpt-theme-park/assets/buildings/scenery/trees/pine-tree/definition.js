'use strict';
const ParkPineTreeDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'pine',sceneryInfluence:{radius:4,strength:0.35},tags:['nature'],description:"A tall evergreen tree with layered foliage, ideal for woodland landscaping.",catalogueOrder:1,catalogueGroup:'trees',name:"Pine tree",cost:110,height:3.7});
})();
if(typeof module!=='undefined')module.exports=ParkPineTreeDefinition;

'use strict';
const ParkBirchTreeDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'birch',sceneryInfluence:{radius:4,strength:0.35},tags:['nature'],description:"A slender pale-barked tree with light green foliage for natural gardens.",catalogueOrder:2,catalogueGroup:'trees',name:"Birch tree",cost:120,height:3.64});
})();
if(typeof module!=='undefined')module.exports=ParkBirchTreeDefinition;

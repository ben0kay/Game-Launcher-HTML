'use strict';
const ParkStarMonumentDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'statue',sceneryInfluence:{radius:4,strength:0.4},description:"A golden star monument on a stone pedestal, ideal as a decorative landmark.",catalogueOrder:23,catalogueGroup:'decor',name:"Star monument",cost:190,height:2.4});
})();
if(typeof module!=='undefined')module.exports=ParkStarMonumentDefinition;

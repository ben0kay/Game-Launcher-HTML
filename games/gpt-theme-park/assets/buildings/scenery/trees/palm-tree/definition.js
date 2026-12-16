'use strict';
const ParkPalmTreeDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'palm',clearancePadding:0.19,sceneryInfluence:{radius:4,strength:0.35},tags:['nature'],description:"A tropical tree with a slender trunk and spreading green fronds.",catalogueOrder:4,catalogueGroup:'trees',name:"Palm tree",cost:145,height:3.4});
})();
if(typeof module!=='undefined')module.exports=ParkPalmTreeDefinition;

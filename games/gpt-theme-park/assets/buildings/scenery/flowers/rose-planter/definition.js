'use strict';
const ParkRosePlanterDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'roses',sceneryInfluence:{radius:2,strength:0.15},tags:['nature'],description:"A decorative planter filled with roses for colourful garden borders.",catalogueOrder:6,catalogueGroup:'flowers',name:"Rose planter",cost:75,height:0.71});
})();
if(typeof module!=='undefined')module.exports=ParkRosePlanterDefinition;

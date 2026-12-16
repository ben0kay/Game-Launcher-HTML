'use strict';
const ParkGrandFountainDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'grand_fountain',unlockRequirements:'blueprint:unlock_grand_fountain',utilities:{electricityKw:1.5,waterLitresPerHour:60},sceneryInfluence:{radius:6,strength:0.8},description:"A large ornamental fountain with cascading water details for prominent plazas.",catalogueOrder:24,catalogueGroup:'water',name:"Grand fountain",w:2,h:2,cost:620,height:2.8});
})();
if(typeof module!=='undefined')module.exports=ParkGrandFountainDefinition;

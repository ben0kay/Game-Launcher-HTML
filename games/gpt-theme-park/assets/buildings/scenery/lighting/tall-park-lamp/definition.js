'use strict';
const ParkTallParkLampDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 const fixtures=typeof ParkLightingFixtures!=='undefined'?ParkLightingFixtures:require('../../../../models/library/lighting-fixtures.js');
 return T.scenery({id:'tall_lamp',utilities:{electricityKw:0.08,schedule:'night'},description:"A tall decorative park lamp for plazas and landscaped areas.",catalogueOrder:21,catalogueGroup:'lighting',name:"Tall park lamp",cost:160,height:4.98,lights:[fixtures.source('tallParkLamp')]});
})();
if(typeof module!=='undefined')module.exports=ParkTallParkLampDefinition;

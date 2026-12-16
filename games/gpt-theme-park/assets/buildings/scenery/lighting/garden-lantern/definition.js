'use strict';
const ParkGardenLanternDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 const fixtures=typeof ParkLightingFixtures!=='undefined'?ParkLightingFixtures:require('../../../../models/library/lighting-fixtures.js');
 return T.scenery({id:'lantern',utilities:{electricityKw:0.04,schedule:'night'},description:"A compact decorative garden lantern for lining park paths.",catalogueOrder:20,catalogueGroup:'lighting',name:"Garden lantern",cost:85,height:2.7625,lights:[fixtures.source('gardenLantern')]});
})();
if(typeof module!=='undefined')module.exports=ParkGardenLanternDefinition;

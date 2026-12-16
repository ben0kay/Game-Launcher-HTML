'use strict';
const ParkLilyPondDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'lily_pond',sceneryInfluence:{radius:5,strength:0.55},description:"A decorative stone-edged pond with lily pads and aquatic plants.",catalogueOrder:25,catalogueGroup:'water',name:"Lily pond",w:3,h:2,cost:540,height:1});
})();
if(typeof module!=='undefined')module.exports=ParkLilyPondDefinition;

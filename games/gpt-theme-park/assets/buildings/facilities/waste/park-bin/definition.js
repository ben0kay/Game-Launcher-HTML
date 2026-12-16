'use strict';
const ParkParkBinDefinition=(()=>{
 return {id:'bin',description:"A park waste bin with a 100-unit default capacity and access from connected paths on any side.",catalogueOrder:0,catalogueGroup:'waste',catalogueCategory:'facilities',capabilities:{catalogueArt:'art-bin',placement:'scenery'},facing:true,name:"Park bin",cat:'scenery',w:1,h:1,cost:35,height:0.82,tags:['waste-disposal']};
})();
if(typeof module!=='undefined')module.exports=ParkParkBinDefinition;

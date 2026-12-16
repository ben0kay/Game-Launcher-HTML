'use strict';
const ParkGardenLanternModel=(()=>{
 const lamp=typeof ParkModelLamp!=='undefined'?ParkModelLamp:require('../../../../models/library/park-lamp.js');
 const fixtures=typeof ParkLightingFixtures!=='undefined'?ParkLightingFixtures:require('../../../../models/library/lighting-fixtures.js');
 function build(geo,x,z,tools){
  const {dark}=tools,H=fixtures.style('gardenLantern').poleHeight;
  lamp.pole(geo,x,z,H,dark);
  fixtures.gardenLanternHead(geo,x,z,H,dark);
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkGardenLanternModel;

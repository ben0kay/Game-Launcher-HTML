'use strict';
// One authored perimeter and access layout for the definition, track and visible fixtures.
const ParkSkyloopLayout=(()=>{
 const layout=typeof ParkModelLayout!=='undefined'?ParkModelLayout:require('../../../../models/library/layout.js');
 const fixtures=typeof ParkLightingFixtures!=='undefined'?ParkLightingFixtures:require('../../../../models/library/lighting-fixtures.js');
 const ports=[{role:'entrance',x:2,z:12,dx:0,dz:1,apron:3},{role:'exit',x:9,z:12,dx:0,dz:1,apron:3}];
 function perimeter(access=ports){return layout.perimeter({width:24,depth:24,inset:.1,spacing:2.4,openingHalfWidth:1.18,ports:access})}
 function fencePanels(access=ports){return perimeter(access).panels}
 function lights(access=ports){
  const {sides}=perimeter(access);
  // Match the established alternating cap pattern: rear corners included, side
  // corners shared with rear/front, and the central frontage run only.
  const rear=sides.back.flatMap(run=>layout.every(run,2,{includeLast:true}));
  const side=name=>sides[name].flatMap(run=>layout.every(run,2,{start:2,includeLast:true}));
  const front=sides.front.filter(run=>run[0][0]>-11.9&&run.at(-1)[0]<11.9).flatMap(run=>layout.every(run,2,{includeLast:true}));
  return fixtures.sources('fenceCap',[...rear,...side('left'),...side('right'),...front]);
 }
 return {ports,fencePanels,lights};
})();
if(typeof module!=='undefined')module.exports=ParkSkyloopLayout;

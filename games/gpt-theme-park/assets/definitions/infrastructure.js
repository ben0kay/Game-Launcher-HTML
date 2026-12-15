'use strict';
const ParkInfrastructureDefinitions=(()=>{
 return [
  {id:'land',description:"Purchase an adjoining plot to expand the park's buildable land.",catalogueOrder:0,capabilities:{placement:'landPurchase'},name:'Buy land',cat:'manage',w:3,h:3,cost:500,tags:['land-expansion']},
  {id:'garden',description:"A garden-style public path that connects guests and staff to park destinations.",catalogueOrder:0,capabilities:{placement:'publicPath',catalogueArt:'art-garden'},name:'Garden path',cat:'paths',w:1,h:1,cost:30,height:0.15,tags:['public-path', 'garden-path']},
  {id:'plaza',description:"Paved public walkway suitable for broad plazas and attractions requiring plaza frontage.",catalogueOrder:1,capabilities:{placement:'publicPath',paving:'plaza',catalogueArt:'art-plaza'},name:'Plaza paving',cat:'paths',w:1,h:1,cost:50,height:0.165,tags:['public-path', 'plaza-paving']},
  {id:'queue',clearancePadding:0.04,description:"A dedicated waiting lane connecting public paths to a ride entrance.",catalogueOrder:2,capabilities:{placement:'queuePath',catalogueArt:'art-queue'},name:'Queue path',cat:'paths',w:1,h:1,cost:40,height:2.22,tags:['queue-path']},
 ];
})();
if(typeof module!=='undefined')module.exports=ParkInfrastructureDefinitions;

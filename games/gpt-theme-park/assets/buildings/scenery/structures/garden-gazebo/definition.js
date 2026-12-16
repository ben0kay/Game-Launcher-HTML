'use strict';
const ParkGardenGazeboDefinition=(()=>{
 const T=typeof ParkAssetTemplates!=='undefined'?ParkAssetTemplates:require('../../../../definitions/templates.js');
 return T.scenery({id:'garden_gazebo',sceneryInfluence:{radius:4,strength:0.4},description:"A covered ornamental garden pavilion with seating details.",catalogueOrder:19,catalogueGroup:'structures',name:"Garden gazebo",w:2,h:2,cost:480,height:3.62,tags:['seating', 'shelter']});
})();
if(typeof module!=='undefined')module.exports=ParkGardenGazeboDefinition;

'use strict';
const MetroStarterMap=(function scenarioFactory(config,networkModule){
 const z=Math.floor(config.map.cells/2);
 const definitions=Object.freeze([Object.freeze({id:"west-connection",label:"Outside connection",boundary:Object.freeze({x:0,z}),attachment:Object.freeze({x:8,z}),roadTypeId:"local-two-lane",allowsArrival:true,allowsDeparture:true})]);
 function createStarter(){
  const network=new networkModule.Network();
  for(const entry of definitions){
   const result=network.build(entry.boundary,entry.attachment,entry.roadTypeId,{protectedRoad:true});
   if(!result.ok)throw Error("Invalid starter entrance: "+entry.id);
   network.entrances.set(entry.id,Object.freeze({...entry,boundaryNodeId:entry.boundary.x+","+entry.boundary.z,attachmentNodeId:entry.attachment.x+","+entry.attachment.z,edgeIds:Object.freeze(result.change.addedEdgeIds)}));
  }
  return network;
 }
 return Object.freeze({definitions,createStarter});
})(MetroConfig,MetroNetwork);

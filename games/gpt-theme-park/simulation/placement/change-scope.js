'use strict';
// Explicit append-only edit domains; unknown/destructive edits retain the full rebuild.
const ParkPlacementChanges=(()=>{
 const full=Object.freeze({graph:true,facilities:true,scenery:true,rides:true,water:true,queues:true,access:true});
 const scopes=Object.freeze({
  full,
  decoration:Object.freeze({graph:false,facilities:false,scenery:true,rides:false,water:false,queues:false,access:false}),
  sceneryFacility:Object.freeze({graph:false,facilities:true,scenery:true,rides:false,water:false,queues:false,access:false}),
  path:Object.freeze({graph:true,facilities:true,scenery:false,rides:false,water:true,queues:true,access:false}),
  queue:Object.freeze({graph:false,facilities:true,scenery:false,rides:false,water:false,queues:true,access:false}),
  track:Object.freeze({graph:false,facilities:true,scenery:false,rides:false,water:true,queues:true,access:false}),
  building:Object.freeze({graph:false,facilities:true,scenery:true,rides:false,water:false,queues:false,access:false,reuseFixedRides:true}),
  frontageBuilding:Object.freeze({graph:false,facilities:true,scenery:true,rides:false,water:false,queues:false,access:true,reuseFixedRides:true}),
  rideBuilding:Object.freeze({graph:false,facilities:true,scenery:true,rides:true,water:true,queues:true,access:true}),
  construction:Object.freeze({graph:false,facilities:true,scenery:false,rides:true,water:false,queues:true,access:false})
 });
 function scenery(item){
  if(item?.cat!=='scenery'||item.ride||item.shop||item.carnival||item.ports||item.track||item.staffRest||item.recruitment||item.construction)return 'full';
  return item.amenity||item.wasteDisposal||item.capabilities?.maintenance?'sceneryFacility':'decoration';
 }
 // Model.place only appends a validated non-path building. Keep public topology.
 function building(item){
  if(!item||['publicPath','queuePath','landPurchase'].includes(item.capabilities?.placement))return 'full';
  const passive=scenery(item);if(passive!=='full')return passive;
  return item.ride||item.ports||item.track?'rideBuilding':item.capabilities?.access?'frontageBuilding':'building';
 }
 function resolve(kind){return Object.hasOwn(scopes,kind)?scopes[kind]:full}
 function create(){
  const revisions={rides:0,water:0,queues:0,access:0};
  function advance(kind){const scope=resolve(kind);for(const key of Object.keys(revisions))if(scope[key])revisions[key]++;return scope}
  return {revisions,advance};
 }
 return {resolve,scenery,building,create};
})();
if(typeof module!=='undefined')module.exports=ParkPlacementChanges;

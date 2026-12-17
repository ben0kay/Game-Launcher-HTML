'use strict';

const ParkStaffWasteService=(()=>{
 const State=typeof ParkWasteFacilityState!=='undefined'?ParkWasteFacilityState:require('../waste/facility-state.js');
 const Local=typeof ParkStaffLocalJobs!=='undefined'?ParkStaffLocalJobs:require('./local-jobs.js');
 const Routes=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const Repairs=typeof ParkRideRepairs!=='undefined'?ParkRideRepairs:require('./ride-repairs.js');
 const qualification=Repairs.qualification;
 const toiletQuality=Object.freeze([90,92.5,95,97.5,100]);
 const emptyMinutes=4;
 function create(M,park,getWaste){
  let net,receivers=new Map();
  const loads=park.wasteLoads??[],owners=new Map();
  const known=worker=>owners.get(worker.record.id);
  let serial=park.wasteLoadSerial??0;
  for(const load of loads){
   serial=Math.max(serial,load.id);
   if(load.owner)owners.set(load.owner,load);
  }
  function sync(builds,network){
   const old=receivers,same=net?.paths===network.paths;
   net=network;receivers=new Map();
   for(const build of builds){
    if(!M.items[build.id]?.wasteReceiver)continue;
    const front=M.shopFront(build);
    const entry=M.frontageTiles(front).filter(point=>M.inside(point.x,point.z)).map(M.tileKey).filter(tile=>net.paths.has(tile)&&net.distance[tile]>=0);
    if(!entry.length)continue;
    const previous=old.get(build);
    receivers.set(build,same&&previous?previous:{build,entry,field:null});
   }
  }
  const operational=record=>receivers.get(record.build)===record&&M.operationalAvailable(record.build,true);
  function receiverFrom(tile){
   let winner=null,best=Infinity;
   for(const record of receivers.values()){
    if(!operational(record))continue;
    record.field??=Routes.build(net.distance.length,net.neighbors,record.entry);
    const distance=record.field.distance[tile];
    if(distance>=0&&distance<best){winner=record;best=distance;}
   }
   return winner;
  }
  function routeTo(field,tile,entry=null){
   const route=[];
   for(let next=tile;next!==entry;){
    next=field[next];
    if(!(next>=0))return entry===null?{entry:route.at(-1)??tile,route}:null;
    route.push(next);
    if(route.length>net.paths.size)return null;
   }
   return {entry,route};
  }
  function newLoad(worker,tile,amount){
   if(known(worker)||loads.length>=State.maxLoads||serial>=Number.MAX_SAFE_INTEGER)return false;
   const load={id:++serial,owner:worker.record.id,amount,tile};
   worker.wasteRestored=true;worker.wasteWaiting=false;loads.push(load);owners.set(load.owner,load);park.wasteLoads=loads;park.wasteLoadSerial=serial;
   return true;
  }
  function deliver(load,receiver){
   if(!operational(receiver)||!loads.includes(load))return false;
   const amount=(receiver.build.wasteReceived??0)+load.amount;
   if(!Number.isSafeInteger(amount))return false;
   receiver.build.wasteReceived=amount;
   if(load.owner)owners.delete(load.owner);
   loads.splice(loads.indexOf(load),1);
   if(!loads.length)delete park.wasteLoads;
   return true;
  }
  function releaseOwner(worker){
   const load=known(worker);
   if(!load)return;
   owners.delete(load.owner);load.owner=null;
  }
  function delivery(worker){
   const load=known(worker),tile=worker.target??worker.node;
   if(!load||!net.paths.has(load.tile)||net.distance[load.tile]<0)return null;
   const receiver=receiverFrom(tile);
   if(!receiver)return null;
   const path=routeTo(receiver.field.next,tile);
   if(!path)return null;
   return {route:path.route,target:{key:load.id,destinationBuild:receiver.build,entry:path.entry,label:M.items[receiver.build.id].name,
    safe:()=>operational(receiver)&&known(worker)===load,
    advance:()=>true,arrivedNode:node=>{load.tile=node;},complete:()=>deliver(load,receiver)}};
  }
  const bin={
   id:'bin-emptying',label:'Emptying',roleIds:['janitor'],priority:Local.priorities.bin,welfarePolicy:'finish-work',
   localAt:tile=>getWaste()?.bins?.at(tile),localKey:site=>site.build,
   hasLocalWork:()=>!!getWaste()?.bins?.size,
   observe(site){const {fill,full,due}=getWaste().bins.inspect(site.build);return {fill,full,due};},
   valid:(site,tile)=>getWaste()?.bins?.available(site)&&site.access.includes(tile),
   target(site,tile,worker){
    if(loads.length>=State.maxLoads||!getWaste().bins.inspect(site.build)?.due)return null;
    if(!receiverFrom(tile)){worker.wasteWarning='No reachable Recycling Centre';return null;}
    worker.wasteWarning='';
    let elapsed=0;
    return {key:site.build,destinationBuild:site.build,entry:tile,label:M.items[site.build.id].name,safe:()=>bin.valid(site,tile),
     advance(w,minutes){elapsed+=minutes;return elapsed>=emptyMinutes*qualification(w).duration;},
     complete(w){if(receiverFrom(tile))getWaste().bins.take(site,tile,amount=>newLoad(w,tile,amount));}
    };
   }
  };
  // Request and recovery providers use the same tile claim/step lifecycle.
  const requested={id:'requested-toilet',label:'Cleaning',roleIds:['janitor'],priority:Local.priorities.toilet,
   welfarePolicy:'finish-work',sites:()=>[],target:()=>null};
  const hauling={id:'waste-delivery',label:'Delivering waste to',roleIds:['janitor'],priority:40,
   welfarePolicy:'finish-work',sites:()=>[],target:()=>null};
  const recovery={...hauling,id:'waste-recovery',label:'Recovering collected waste at'};
  function toiletRequest(site,start){
   const {build,access,route}=site,def=M.items[build.id].sanitation;
   if(!build.sanitationClosed||!access||!route)return null;
   const path=routeTo(route,start,access.entry);
   if(!path)return null;
   let elapsed=0;
   const requests=getWaste().shops.toiletRequests;
   return {route:path.route,target:{key:build,destinationBuild:build,entry:access.entry,label:M.items[build.id].name,
    safe:()=>build.sanitationClosed&&requests.has(site)&&site.access?.entry===access.entry,
    ready:()=>!site.indoorGuests.length&&!site.line.length&&!site.departing.length,
    advance(w,minutes){elapsed+=minutes;return elapsed>=def.minutes*qualification(w).duration;},
    complete(w){
     getWaste().shops.cleanToilet(site,toiletQuality[w.stars-1]??95);
    }}};
  }
  let recoveryCursor=0,recoveryField=null;
  function nextRequest(){
   const requests=getWaste()?.shops?.toiletRequests;
   if(!requests?.size)return null;
   // Rotate pending requests by insertion order regardless of dispatch outcome.
   const request=requests.values().next().value;
   requests.delete(request);requests.add(request);
   return request;
  }
  function nextRecovery(){
   for(let i=0;i<loads.length;i++){
    const load=loads[recoveryCursor++%loads.length];
    if(!load.owner&&net.paths.has(load.tile)&&net.distance[load.tile]>=0&&receiverFrom(load.tile))return load;
   }
   return null;
  }
  function recover(load,start,field){
   const path=routeTo(field,start,load.tile);
   if(!path)return null;
   return {route:path.route,target:{key:load.id,entry:load.tile,label:'public path',
    safe:()=>!load.owner&&loads.includes(load),advance:()=>true,
    complete(w){if(!load.owner&&!known(w)){load.owner=w.record.id;w.wasteRestored=true;w.wasteWaiting=false;owners.set(load.owner,load);}}}};
  }
  function info(build){
   const record=receivers.get(build);
   let pending=0,blocked=0;
   for(const load of loads){
    if(load.owner)continue;
    pending++;
    if(!net?.paths.has(load.tile)||net.distance[load.tile]<0)blocked++;
   }
   return {connected:!!record,available:!!record&&operational(record),received:build.wasteReceived??0,pending,blocked};
  }
  return {sync,bin,requested,hauling,recovery,known,releaseOwner,delivery,nextRequest,nextRecovery,recover,toiletRequest,info,
   recoverField(tile){
    if(recoveryField?.paths!==net.paths||recoveryField.tile!==tile)
     recoveryField={paths:net.paths,tile,route:Routes.routeMap(net,tile)};
    return recoveryField.route;
   }};
 }
 return {create,toiletQuality,emptyMinutes};
})();
if(typeof module!=='undefined')module.exports=ParkStaffWasteService;

'use strict';
// Live admission is transient; the existing gate owns tickets and the visit lifecycle.
const ParkSecurityAdmission=(()=>{
 const Queue=typeof ParkVirtualWaitingZone!=='undefined'?ParkVirtualWaitingZone:require('../visitors/virtual-waiting-zone.js');
 function create(plaza,entrance,{random=Math.random,getCompleted=()=>null}={}){
  const queue=Queue.create(plaza.waitingPositions,{random}),people=new Map();
  let available=false;
  const lanes=plaza.slots.filter(s=>s.installed).map(slot=>({slot,guest:null,phase:'idle',seconds:0}));
  const known=new Set(lanes.map(l=>l.slot.id)),slotById=new Map(plaza.slots.map(s=>[s.id,s]));let previous=null;
  function syncInstalled(){
   const completed=getCompleted();if(completed===previous)return false;previous=completed;
   let changed=false;
   for(const asset of completed??[]){const slot=slotById.get(asset.id);if(!slot||known.has(slot.id))continue;known.add(slot.id);lanes.push({slot,guest:null,phase:'idle',seconds:0});changed=true;}
   return changed;
  }
  syncInstalled();
  const point=(u,v)=>({x:entrance.x+entrance.dz*u+entrance.dx*v,z:entrance.z-entrance.dx*u+entrance.dz*v});
  const local=p=>({u:(p.x-entrance.x)*entrance.dz-(p.z-entrance.z)*entrance.dx,v:(p.x-entrance.x)*entrance.dx+(p.z-entrance.z)*entrance.dz});
  const exits=plaza.exitRoutes??[plaza.exitBypass];
  const inner=point(0,local(exits[0][0]).v),outer=point(0,local(exits[0][1]).v);
  const setRoute=(g,points)=>{g.external=points;g.externalIndex=0;};
  // Stable assignment keeps families together and divides coach groups.
  const exitRoute=(outsideZ,id=0)=>{
   const i=Number.isSafeInteger(id)?((id%exits.length)+exits.length)%exits.length:0;
   const [bypassInner,bypassOuter]=exits[i];
   return [inner,bypassInner,bypassOuter,outer,{x:outer.x,z:outsideZ}];
  };
  function reserve(g,vehicle,outsideZ){
   const claim=queue.reserve(g.id);if(!claim)return false;
   const car=vehicle.type==='car',approach=vehicle.walk.slice(0,car?-1:undefined);
   const onward=[...approach,outer,claim.position];
   const outward=car?[...approach].reverse():[{x:outer.x,z:outsideZ}];
   g.screening={phase:'approaching',lane:null,approach,elapsed:0,wait:0,nextCheck:0};
   const route=exitRoute(outsideZ,car?(g.groupId??g.id):g.id);
   g.securityReturn=car?[...route.slice(0,4),...outward]:route;
   if(car)g.returnWalk=g.securityReturn;
   people.set(g.id,g);setRoute(g,onward);return true;
  }
  function release(g){
   const s=g.screening;if(!s)return;
   if(s.lane){s.lane.guest=null;s.lane.phase='idle';s.lane.seconds=0;}
   queue.cancel(g.id);people.delete(g.id);delete g.screening;
  }
  function cancel(g){
   const s=g.screening;if(!s)return null;
   let route;
   if(s.phase==='approaching'){
    route=(g.external??[]).slice(0,Math.max(1,g.externalIndex??0)).reverse();
   }else if(s.phase==='waiting'||s.phase==='called'){
    // Stay outside the scanner row on the return to the exterior transport route.
    route=[point(local(g).u,local(outer).v),outer,...g.securityReturn.slice(4)];
   }else{
    // A guest already in a scanner clears its passage before walking the bypass.
    route=[...(s.lane?[s.lane.slot.exit]:[]),...g.securityReturn];
   }
   release(g);g.externalDelay=0;return route;
  }
  function arrive(g){
   const s=g.screening;if(!s)return;
   if(s.phase==='approaching'){
    queue.arrive(g.id);s.phase='waiting';return;
   }
   if(s.phase==='called'){
    s.phase='screening';s.lane.phase='screening';s.lane.seconds=0;return;
   }
   if(s.phase==='exiting'){
    const lane=s.lane;
    queue.finish(lane.slot.id,g.id);people.delete(g.id);
    lane.guest=null;lane.phase='idle';lane.seconds=0;s.lane=null;s.phase='cleared';setRoute(g,[inner]);
   }
  }
  function started(g){
   const s=g.screening;if(s?.phase==='called')queue.leaveSpot(g.id);
  }
  function tick(dt,open){
   syncInstalled();available=!!open;if(!available)return;
   for(const lane of lanes){
    if(lane.phase==='screening'){
     lane.seconds=Math.min(lane.slot.screenSeconds,lane.seconds+dt);
     if(lane.seconds+1e-9>=lane.slot.screenSeconds){
      lane.seconds=lane.slot.screenSeconds;
      lane.phase='exiting';lane.guest.screening.phase='exiting';setRoute(lane.guest,[lane.slot.exit]);
     }
    }
    if(lane.phase==='exiting')lane.seconds+=dt;
    if(lane.guest)continue;
    const claim=queue.callNext(lane.slot.id);if(!claim)continue;
    const g=people.get(claim.guestId);
    if(!g){queue.cancel(claim.guestId);continue;}
    lane.guest=g;lane.phase='called';g.screening.lane=lane;g.screening.phase='called';
    setRoute(g,[lane.slot.entry,lane.slot.scan]);
   }
  }
  const stationary=g=>g.screening?.phase==='waiting'||g.screening?.phase==='screening';
  return {reserve,release,cancel,arrive,started,tick,stationary,exitRoute,lanes,get available(){return available},get freeCount(){return queue.freeCount},get waitingCount(){return queue.waitingCount},get claimedCount(){return queue.claimedCount}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSecurityAdmission;

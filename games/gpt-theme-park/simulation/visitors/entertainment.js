'use strict';
const ParkEntertainment=(()=>{
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('./needs.js');
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const happiness='entertainment-happiness',boredom='entertainment-boredom';
 const roleId='entertainer';
 function create(model,influence,{network,queueRide,isOpen}){
  const policy=model.staffRoles[roleId].entertainment;
  const cooldown=Calendar.toSimulationSeconds(policy.cooldownMinutes);
  const welcomeWindow=Calendar.toSimulationSeconds(policy.welcomeMinutes);
  const queueDuration=Calendar.toSimulationSeconds(policy.queueMinutes);
  const output={},recent=[];
  let queueRoute=null,queueMouth=null;
  const maxRadius=Math.max(...policy.grades.map(grade=>grade.radius));
  function queueApproach(tile){
   for(let steps=0;steps<=maxRadius&&tile>=0;steps++){
    if(tile===queueMouth)return true;
    tile=queueRoute[tile];
   }
   return false;
  }
  const publicTile=(net,tile)=>net.paths.has(tile)&&net.distance[tile]>=0;
  influence.registerStaffRole(roleId,{
   eligible:worker=>!worker.hidden&&!worker.rest&&!worker.payrollPaused&&!worker.pendingDismissal&&
    !worker.job&&!worker.staffInterior&&publicTile(network(),worker.node),
   variants:policy.grades.map(grade=>({
    [happiness]:{radius:grade.radius,strength:grade.happiness,falloff:policy.falloff},
    [boredom]:{radius:grade.radius,strength:grade.boredom,falloff:policy.falloff}
   })),
   variantFor:worker=>worker.stars-1
  });
  function observe(guest,parkTimestamp,walking){
   if(!guest.inside||guest.departureReason||guest.hidden||guest.screening||
    (guest.entertainmentReadyAt??0)>guest.visitTime)return false;
   const queued=guest.stage==='queue';
   if(!queued&&!walking)return false;
   const net=network(),ride=queued?queueRide(guest):null,tile=queued?ride?.entryKey:guest.node;
   if(!publicTile(net,tile))return false;
   const {x,z}=model.tilePosition(tile);
   const guestX=guest.x/model.TILE-.5,guestZ=guest.z/model.TILE-.5;
   // The connected queue mouth is the only public access for an entertainer.
   if(queued&&(!ride.route||(guestX-x)**2+(guestZ-z)**2>policy.queueEntryTiles**2))return false;
   queueRoute=ride?.route;queueMouth=tile;
   const strength=influence.strongest(happiness,guestX,guestZ,output,queued?queueApproach:null);
   queueRoute=null;
   if(!strength)return false;
   const entrance=guest.entertainmentEntrance;
   let welcome=false;
   if(!queued&&entrance!=null&&guest.visitTime<=welcomeWindow&&publicTile(net,entrance)){
    const point=model.tilePosition(entrance);
    welcome=(guestX-point.x)**2+(guestZ-point.z)**2<=maxRadius**2;
   }
   const type=queued?'queue':welcome?'welcome':'walking';
   const age=policy.ages[guest.ageGroup]??policy.ages.Adult;
   const outcome={entertainerId:output.sourceId,visitorId:guest.id,type,
    happinessRestored:0,boredomRelieved:0,parkTimestamp};
   Needs.flushRoutine(guest);
   if(queued){
    guest.queueEntertainment={
     rideId:guest.rideId,remaining:queueDuration,
     fraction:Math.min(policy.maxQueueRelief,strength*age/policy.grades.at(-1).happiness),
     budget:strength*age,isOpen,outcome
    };
   }else{
    const relief=influence.valueAtSource(boredom,output.sourceId,output.distanceSquared);
    const actual=Needs.applyEntertainment(guest,strength*age,relief*age);
    outcome.happinessRestored=actual.happinessRestored;
    outcome.boredomRelieved=actual.boredomRelieved;
   }
   guest.entertainmentReadyAt=guest.visitTime+cooldown;
   guest.entertainmentEntrance=null;
   if(recent.length===policy.outcomeLimit)recent.shift();
   recent.push(outcome);
   return true;
  }
  return {observe,active:()=>influence.hasStaffSources(roleId),recent:()=>recent.map(row=>({...row}))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkEntertainment;

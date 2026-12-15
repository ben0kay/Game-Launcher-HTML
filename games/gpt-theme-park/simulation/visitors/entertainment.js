'use strict';
const ParkEntertainment=(()=>{
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('./needs.js');
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const Statistics=typeof ParkStaffEncounterStatistics!=='undefined'?ParkStaffEncounterStatistics:require('../staff/encounter-statistics.js');
 const Memories=typeof ParkVisitorMemories!=='undefined'?ParkVisitorMemories:require('./memories.js');
 const happiness='entertainment-happiness',boredom='entertainment-boredom';
 const roleId='entertainer';
 function create(model,influence,{network,queueRide,isOpen,clock}){
  const policy=model.staffRoles[roleId].entertainment;
  const cooldown=Calendar.toSimulationSeconds(policy.cooldownMinutes);
  const welcomeWindow=Calendar.toSimulationSeconds(policy.welcomeMinutes);
  const queueDuration=Calendar.toSimulationSeconds(policy.queueMinutes);
  const output={},recent=[],statistics=Statistics.create();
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
  function deliver(event,outcome,guest,minute,happiness,boredom){
   outcome.happinessRestored+=happiness;
   outcome.boredomRelieved+=boredom;
   if(statistics.deliver(event,guest,minute,happiness,boredom))
    Memories.entertainmentFeedback(guest,event.type,event.staffId,happiness);
  }
  function coverage(worker,out={}){
   if(worker?.roleId!==roleId)return null;
   influence.staffCoverage(worker,happiness,out);
   const net=network();
   out.status=worker.pendingDismissal?'Off duty':worker.payrollPaused?'Suspended':worker.rest?(worker.rest.phase==='approach'?'Heading to welfare':'Resting'):
    !publicTile(net,worker.node)?'Disconnected':
    !isOpen()?'Park closed':out.active?'Active':'Unavailable';
   return out;
  }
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
   const event=statistics.begin(output.sourceId,type);
   const outcome={id:event.id,entertainerId:output.sourceId,visitorId:guest.id,type,
    happinessRestored:0,boredomRelieved:0,parkTimestamp};
   Needs.flushRoutine(guest);
   if(queued){
    guest.queueEntertainment={
     rideId:guest.rideId,remaining:queueDuration,
     fraction:Math.min(policy.maxQueueRelief,strength*age/policy.grades.at(-1).happiness),
     budget:strength*age,isOpen,clock:clock??(()=>parkTimestamp),
     deliver:(visitor,minute,amount)=>deliver(event,outcome,visitor,minute,amount,0)
    };
   }else{
    const relief=influence.valueAtSource(boredom,output.sourceId,output.distanceSquared);
    const actual=Needs.applyEntertainment(guest,strength*age,relief*age);
    deliver(event,outcome,guest,parkTimestamp,actual.happinessRestored,actual.boredomRelieved);
   }
   guest.entertainmentReadyAt=guest.visitTime+cooldown;
   guest.entertainmentEntrance=null;
   if(recent.length===policy.outcomeLimit)recent.shift();
   recent.push(outcome);
   return true;
  }
  return {observe,coverage,statistics:statistics.read,hasActivity:()=>recent.length>0||influence.hasStaffSources(roleId),active:()=>influence.hasStaffSources(roleId),recent:()=>recent.map(row=>({...row}))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkEntertainment;

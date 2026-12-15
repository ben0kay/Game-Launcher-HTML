'use strict';
const ParkAdvancedMedical=(()=>{
 const D=typeof ParkMedicalDefinitions!=='undefined'?ParkMedicalDefinitions:require('./definitions.js');
 const Team=typeof ParkCoordinatedJob!=='undefined'?ParkCoordinatedJob:require('../staff/coordinated-job.js');
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const escort=Object.freeze([{side:-.4,forward:0},{side:.4,forward:0}].map(Object.freeze));
 const stretcher=Object.freeze([{side:0,forward:0},{side:0,forward:1.20},{side:0,forward:-1.20}].map(Object.freeze));
 function create(facilities,network,reachable,record=()=>{},wakeRequests=()=>{}){
  function initialize(i,row){
   i.phase='response';i.team=Team.create('medical:'+i.id,i.requiredStaff);i.generation=0;
   i.carryBasis={right:[-1,0,0],up:[0,0,1],forward:[0,1,0]};
   i.visualWorkers=[];
   i.recovery=row?.recovery??0;i.recoveryTime=row?.recoveryTime??0;i.careWait=row?.careWait??0;i.retry=0;
   i.assistanceTime=row?.assistanceTime??0;
   if(row?.phase==='assisting'){
    i.phase='assisting';i.dischargeReason=row.dischargeReason??'timeout';
    restorePosition(i,row.transport);return;
   }
   const admitted=row?.phase==='recovering'||row?.phase==='discharging';
   if(!row?.bed){if(admitted)i.phase='assisted';return;}
   i.bed=facilities?.restore(i,i.entry,row.bed,admitted);
   if(admitted&&i.bed){
    i.phase=row.phase;i.dischargeReason=row.dischargeReason??'care-unavailable';
    Object.assign(i.guest,i.bed.site.beds[i.bed.bed],{medicalIndoor:true});
    if(i.phase==='discharging')Object.assign(i.guest,i.bed.site.door,{medicalIndoor:false});
   }else if(admitted){
    i.phase='assisted';
   }else if(row.phase==='transporting')restorePosition(i,row.transport);
  }
  function restorePosition(i,position){
   if(!position||!reachable(i.entry))return;
   const center=Movement.center(i.entry);
   if(Math.hypot(position.x-center.x,position.z-center.z)<=7)Object.assign(i.guest,position);
  }
  function stop(i){
   for(const worker of i.visualWorkers)if(worker)delete worker.medicalCarry;
   i.visualWorkers.length=0;
   if(i.team.motion){
    const p=i.team.motion;
    // The team can resume from its last public node; the patient retains the
    // authoritative group position until the new route starts.
    i.entry=p.node;
    Object.assign(i.guest,{x:p.x,z:p.z,node:p.node,y:.15});
    for(const job of i.team.jobs)if(job?.worker){
     job.worker.target=reachable(p.node)?p.node:null;
     job.worker.y=0;
    }
    i.team.stop();
   }
   i.generation++;
   delete i.guest.medicalBasis;
  }
  function finish(i){stop(i);facilities?.release(i.bed);i.bed=null;delete i.guest.medicalIndoor;}
  function cancelTransport(i){
   if(i.phase!=='transporting')return;
   stop(i);facilities.release(i.bed);i.bed=null;i.phase='response';i.retry=0;wakeRequests();
  }
  function target(i,slot,active){
   const generation=i.generation,entry=i.entry,{guest,team}=i;
   const current=()=>active()&&generation===i.generation;
   const assigned=()=>team.jobs.some(Boolean);
   return {key:team.key(slot),entry,label:guest.name??'visitor',routeCache:i,
    safe:()=>current()&&reachable(i.entry)&&(i.phase==='transporting'||i.phase==='response'&&i.entry===entry),
    controlled:()=>i.phase==='transporting'?'moving':null,
    status:()=>i.phase==='transporting'?'Transporting patient':team.jobs[slot]?.phase==='work'?
     i.progress<D.severities[i.severity].stabilization?'Stabilizing patient':'Waiting for transport':null,
    assignmentChanged(job){
     const previous=team.jobs[slot]?.worker;
     if(previous&&previous!==job?.worker)delete previous.medicalCarry;
     team.attach(slot,job);
     // A lost claim or lead arrival exposes a new response slot.
     if(active()&&i.phase==='response'&&(!job||slot===0&&current()&&job.phase==='work'&&team.jobs.some(j=>!j)))wakeRequests();
     if(current()&&job?.phase==='work'&&i.phase==='response')record(i,job.worker,'responses');
     if(current()&&i.phase==='response')guest.thought=assigned()?'medicalResponding':'medicalWaiting';
    },
    cancel(){if(current())cancelTransport(i);},
    advance(){return false;}
   };
  }
  function pose(i){
   const p=i.team.motion;
   if(i.phase!=='transporting'||!p||!i.team.ready())return null;
   return {id:i.team.id,x:p.x,y:.16,z:p.z,heading:p.heading,moving:p.moving,offsets:p.offsets,critical:i.severity==='critical'};
  }
  function discharge(i,reason){
   i.phase='discharging';i.dischargeReason=reason;
   Object.assign(i.guest,i.bed.site.door,{medicalIndoor:true});
  }
  function assist(i,reason){
   finish(i);
   i.phase='assisting';i.dischargeReason=reason;i.assistanceTime=0;
   i.guest.thought='medicalDischarge';
  }
  function carryPose(i,p){
   const g=i.guest,basis=i.carryBasis,c=Math.cos(p.heading),s=Math.sin(p.heading);
   basis.right[0]=-c;basis.right[2]=s;basis.up[0]=s;basis.up[2]=c;
   // Face upwards, centre the body along the pad and clear its surface.
   const scale=g.scale||1;
   g.medicalBasis=basis;g.x-=s*.75*scale;g.z-=c*.75*scale;g.y=.90+.27*scale;g.walk=0;
  }
  function transportPresentation(i){
   const {guest:g,team}=i,p=team.motion,critical=i.severity==='critical';
   const [patient,...staff]=p.offsets;
   team.position(g,patient.side,patient.forward);
   if(critical)carryPose(i,p);else g.y=.15;
   for(let slot=0;slot<team.jobs.length;slot++){
    const worker=team.jobs[slot].worker,offset=staff[slot];
    team.position(worker,offset.side,offset.forward);
    worker.y=.15;
    worker.medicalCarry=critical?(slot===0?'front':'rear'):'escort';
    i.visualWorkers[slot]=worker;
   }
  }
  function stepAssistance(i,minutes,dt,resolve){
   const net=network(),{team,guest}=i;
   i.assistanceTime+=minutes;
   if(i.assistanceTime>=D.defaults.assistanceTimeout||!reachable(i.entry)){
    resolve('unmet','path-unavailable');return;
   }
   if(!team.motion||i.routePaths!==net.paths){
    let gate=i.entry,remaining=net.distance[gate];
    while(remaining-->0)gate=net.next[gate];
    if(!net.roots.includes(gate)){resolve('unmet','path-unavailable');return;}
    i.routePaths=net.paths;
    // Assisted departure is an upright nonfatal exit, never a staffed transport pose.
    team.start(guest,net.next,gate,[{side:0,forward:0}]);
    i.assistanceGate=Movement.center(gate);
   }
   const arrived=team.step(dt,D.defaults.departurePace,i.assistanceGate),p=team.motion;
   i.entry=p.node;
   team.position(guest);
   delete guest.medicalBasis;
   guest.y=0;
   if(arrived)resolve('unmet',i.dischargeReason);
  }
  function update(i,minutes,open,resolve,random){
   const g=i.guest,{team}=i,def=D.severities[i.severity],dt=Calendar.toSimulationSeconds(minutes);
   if(i.phase==='assisting'){stepAssistance(i,minutes,dt,resolve);return;}
   if(i.phase==='assisted'){resolve('unmet','path-unavailable');return;}
   if(i.phase==='recovering'||i.phase==='discharging'){
    const site=i.bed?.site;
    if(!reachable(site?.exit)){resolve('unmet','path-unavailable');return;}
    if(i.phase==='recovering'){
     if(!open)discharge(i,'park-closed');
     else if(!facilities.retained(i.bed))discharge(i,'care-unavailable');
     else {
      const nurse=facilities.careReady(site);
      if(nurse){
       const [min,max]=def.recovery;
       const duration=Math.max(min,Math.min(max,i.recoveryTime/D.speed[nurse.stars-1]));
       i.recovery+=minutes*i.recoveryTime/duration;i.careWait=0;
       if(i.recovery>=i.recoveryTime)record(i,nurse,'recoveries');
      }
      else i.careWait+=minutes;
      if(i.recovery>=i.recoveryTime)discharge(i,i.severity==='critical'?'critical-discharge':'recovered');
      else if(i.careWait>=D.defaults.careTimeout)discharge(i,'care-unavailable');
     }
    }
    if(i.phase==='discharging'){
     if(Movement.walkDistance(g,Movement.center(site.exit),D.defaults.departurePace*dt)){
      Object.assign(g,{node:site.exit,target:null,y:0});
      const reason=i.dischargeReason;
      resolve(reason==='recovered'||reason==='critical-discharge'?'resolved':'unmet',reason);
     }
    }
    return;
   }
   if(!open){assist(i,'park-closed');return;}
   if(!reachable(i.entry)){resolve('unmet','path-unavailable');return;}
   if(i.phase==='transporting'){
    const claim=i.bed,p=team.motion,site=claim.site;
    if(!facilities.valid(claim)||network().paths!==i.routePaths||!reachable(p.node)||!team.ready()){
     cancelTransport(i);return;
    }
    const arrived=team.step(dt,def.transportPace,site.door);
    i.entry=p.node;
    transportPresentation(i);
    if(arrived&&facilities.admit(claim)){
     for(const job of team.jobs)record(i,job.worker,'transports');
     stop(i);i.phase='recovering';i.recoveryTime||=def.recovery[0]+random()*(def.recovery[1]-def.recovery[0]);
     Object.assign(g,site.beds[claim.bed],{medicalIndoor:true,node:site.entry,target:null});
    }
    return;
   }
   const lead=team.jobs[0];
   if(lead?.phase==='work'&&i.progress<def.stabilization){
    i.progress=Math.min(def.stabilization,i.progress+minutes*D.speed[lead.worker.stars-1]);
    if(i.progress>=def.stabilization)record(i,lead.worker,'treatments');
   }
   else i.waiting+=minutes;
   if(!team.ready()||i.progress<def.stabilization)return;
   i.retry-=minutes;
   if(i.retry>0)return;
   i.retry=1;
   // A restored pre-admission claim is revalidated by the same allocator.
   facilities?.release(i.bed);
   i.bed=facilities?.reserve(i,i.entry);
   if(!i.bed)return;
   const {site,route}=i.bed;
   i.routePaths=network().paths;
   team.start(g,route,site.entry,i.severity==='critical'?stretcher:escort);
   i.phase='transporting';g.thought='medicalTransport';
   transportPresentation(i);
  }
  function saved(i){
   if(!i.team)return {};
   const p=i.team.motion,claim=i.bed;
   return {phase:i.phase,recovery:i.recovery,recoveryTime:i.recoveryTime,careWait:i.careWait,assistanceTime:i.assistanceTime,
    dischargeReason:i.dischargeReason,
    bed:claim?{owner:claim.site.id,assetId:claim.site.build.id,rotation:claim.site.rot??0,bed:claim.bed}:undefined,
    transport:p?{x:p.x,z:p.z,heading:p.heading}:undefined};
  }
  return {initialize,target,update,finish,pose,saved,assist,discharge};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkAdvancedMedical;

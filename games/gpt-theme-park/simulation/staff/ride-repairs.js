'use strict';

const ParkRideRepairs=(()=>{
 const {servicePolicy}=typeof ParkConditionMaintenance!=='undefined'?ParkConditionMaintenance:require('../maintenance/condition.js');
 const Team=typeof ParkCoordinatedJob!=='undefined'?ParkCoordinatedJob:require('./coordinated-job.js');
 const Routes=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const defaults=Object.freeze({minutes:60,severityFrom:2500,severityRange:6000,maxExtraSeverity:1});
 const qualifications=Object.freeze([
  Object.freeze({duration:1.5,quality:90}),
  Object.freeze({duration:1.25,quality:92.5}),
  Object.freeze({duration:1,quality:95}),
  Object.freeze({duration:.85,quality:97.5}),
  Object.freeze({duration:.7,quality:100})
 ]);
 const qualification=worker=>qualifications[worker?.stars-1]??qualifications[2];

 const rideSite={
  entry:ride=>ride.entryKey,
  waypoints:ride=>ride.lane?.pts??[],
  clear:ride=>ride.phase!=='running'&&!ride.evacuating&&!ride.queue.length&&!ride.riders.length&&!ride.exiting?.length
 };
 const shopSite={
  entry:shop=>shop.access?.entry,
  waypoints:shop=>shop.door?[shop.door]:[],
  clear:shop=>!shop.line.length&&!shop.indoorGuests.length&&!shop.departing.length
 };
 const carnivalSite={
  entry:game=>game.entry,
  waypoints:({front})=>[{x:front.x+front.dx*(front.edge-.5),z:front.z+front.dz*(front.edge-.5)}],
  clear:game=>!game.waiting.length&&!game.players.length&&!game.exiting.length
 };
 function create(M,overrides,park){
  const policy={...defaults,...overrides};
  if(!Number.isFinite(policy.minutes)||policy.minutes<=0||
     !Number.isFinite(policy.severityFrom)||!Number.isFinite(policy.severityRange)||policy.severityRange<=0||
     !Number.isFinite(policy.maxExtraSeverity)||policy.maxExtraSeverity<0)
   throw new TypeError('Invalid ride repair policy');
  const severity=build=>1+policy.maxExtraSeverity*Math.max(0,Math.min(1,((M.items[build.id]?.cost??0)-policy.severityFrom)/policy.severityRange));
  const minutes=(build,worker)=>policy.minutes*severity(build)*qualification(worker).duration;
  const crews=new WeakMap();
  let facilitySites=new Map();
  function crewFor(record,info){
   const build=record.build,incident=info.incident;
   let crew=crews.get(build);
   if(crew?.incident===incident&&(!crew.interrupted||crew.team.jobs.some(Boolean))){
    for(const slot of crew.slots)slot.record=record;
    return crew;
   }
   const port=M.buildingPorts(build).find(p=>p.role===(record.def?.walkUp?'exit':'entrance'));
   if(!port)return null;
   const team=Team.create(M.ownerKey(build)+':'+incident.id,info.mechanics);
   const x=(port.x+.5)*M.TILE-port.dx*1.35,z=(port.z+.5)*M.TILE-port.dz*1.35;
   const slots=team.jobs.map((_,index)=>{
    const side=(index-(info.mechanics-1)/2)*.58;
    return {record,index,point:{x:x+port.dz*side,z:z-port.dx*side,y:0}};
   });
   crew={team,incident,info,slots,interrupted:false,finished:false};
   for(const slot of slots)slot.crew=crew;
   crews.set(build,crew);
   return crew;
  }
  function* repairSites(builds,rides){
   for(const record of sites(builds,rides)){
    const build=record.build;
    if(!M.hasBreakdown(build)||M.maintenance.awaitingApproval(build))continue;
    if(!M.maintenance.teamBreakdown(build)){yield record;continue;}
    const crew=crewFor(record,M.maintenance.breakdownInfo(build));
    if(crew&&!crew.interrupted)yield* crew.slots;
   }
  }
  function crewMinutes(build,crew){
   const jobs=crew.team.jobs;
   return policy.minutes*severity(build)*crew.info.duration*
    (jobs.reduce((sum,job)=>sum+qualification(job?.worker).duration,0)/jobs.length);
  }
  function crewTarget(slot){
   const {record,crew,index,point}=slot,{team,incident}=crew,build=record.build;
   const route=access(record,rideSite);
   const valid=()=>record===slot.record&&!crew.finished&&!crew.interrupted&&build.breakdown&&build.breakdownIncident===incident&&
    !M.maintenance.awaitingApproval(build)&&!M.constructing(build)&&record.entryKey===route.entry&&!!record.route;
   const safe=()=>valid()&&rideSite.clear(record);
   function present(job){
    if(job?.phase!=='work')return false;
    const worker=job.worker,position=job.key.point;
    return worker&&!worker.hidden&&!worker.rest&&!worker.pendingDismissal&&!worker.payrollPaused&&
     Math.abs(worker.x-position.x)<.01&&Math.abs(worker.z-position.z)<.01;
   }
   return {...route,key:slot,team:crew,waypoints:[...route.waypoints,point],valid,safe,
    assignmentChanged(job){
     team.attach(index,job);
     if(job?.phase==='exit'&&!crew.finished)crew.interrupted=true;
     M.maintenance.claim(build,team.jobs.some(Boolean));
    },
    cancel(){if(!crew.finished)crew.interrupted=true;},
    advance(worker,parkMinutes){
     if(index!==0||!safe()||!team.ready()||!team.jobs.every(present))return false;
     const next=(build.repairWork??0)+parkMinutes/crewMinutes(build,crew);
     build.repairWork=next>=1-1e-9?1:next;
     if(build.repairWork!==1)return false;
     crew.finished=M.finishRepair(build,park,worker,0,incident);
     return crew.finished;
    }};
  }
  function crewInfo(build){
   const crew=crews.get(build),info=M.maintenance.breakdownInfo(build);
   const active=crew?.incident===info.incident&&crew;
   const assigned=active?active.team.jobs.filter(job=>job?.worker):[];
   return {...info,connected:!!active?.slots[0].record.route,assigned:assigned.length,present:assigned.filter(job=>job.phase==='work').length,
    minutes:Math.ceil((1-(build.repairWork??0))*(active?crewMinutes(build,active):minutes(build)*info.duration))};
  }
  function sync(_builds,_net,_rides,facilities){
   facilitySites=new Map();
   for(const [records,adapter] of [[facilities?.shops,shopSite],[facilities?.carnival,carnivalSite]]){
    for(const record of records?.values()??[])if(M.mechanicRepair(record.build))facilitySites.set(record,adapter);
   }
  }
  function* sites(_builds,rides){
   yield* rides?.values()??[];
   yield* facilitySites.keys();
  }
  const access=(record,adapter)=>({build:record.build,entry:adapter.entry(record),route:record.route,waypoints:adapter.waypoints(record)});
  const provider={
   id:'ride-repair',engineeringPriority:()=>4,roleIds:['mechanic'],label:'Repairing',exclusiveBuilding:true,safeDismissal:true,sites:repairSites,sync,
   target(record){
    if(record.crew)return crewTarget(record);
    const build=record.build,adapter=facilitySites.get(record)??rideSite;
    if(!M.mechanicRepair(build)||M.constructing(build)||!M.hasBreakdown(build))return null;
    return {...access(record,adapter),
     safe:()=>M.hasBreakdown(build)&&adapter.clear(record),
     assignmentChanged:job=>M.maintenance.claim(build,!!job),
     advance(worker,parkMinutes){
      const progress=Math.min(1,(build.repairWork??0)+parkMinutes/minutes(build,worker));
      const finished=progress>=1-1e-9;
      build.repairWork=finished?1:progress;
      return finished;
     },
     complete:worker=>M.finishRepair(build,park,worker)};
   }
  };
  function serviceProgress(build){return build.serviceWork??0}
  const service={
   id:'ride-service',engineeringPriority:({build})=>M.condition(build)<=50?3:1,roleIds:['mechanic'],label:'Servicing',exclusiveBuilding:true,safeDismissal:true,
   sites,
   target(record){
    const build=record.build,adapter=facilitySites.get(record)??rideSite;
    const {threshold}=M.maintenance.policies[M.maintenance.policyId(park,build)];
    if(threshold===null||!M.mechanicRepair(build)||!record.route||record.ready===false||M.constructing(build)||M.hasBreakdown(build)||
       build.upgradeWork||build.pendingConfiguration||build.hazard||
       (!serviceProgress(build)&&M.condition(build)>threshold))return null;
    const close=(active,worker)=>M.setDownReason(build,'maintenance',active,park,worker);
    return {...access(record,adapter),
     assignmentChanged:job=>M.maintenance.claim(build,!!job),
     prepare:worker=>close(true,worker),
     safe:()=>build.maintenance===true&&!M.hasBreakdown(build)&&!build.hazard&&
      adapter.clear(record),
     advance(worker,parkMinutes){
      const current=serviceProgress(build),{duration,quality}=qualification(worker);
      const next=current+parkMinutes/(servicePolicy.minutes*severity(build)*duration);
      build.serviceWork=next>=1-1e-9?1:next;
      build.serviceQuality=(build.serviceQuality??servicePolicy.target*current)+(build.serviceWork-current)*quality;
      return build.serviceWork===1;
     },
     cancel:()=>close(false),
     complete(worker){
      if(!M.hasBreakdown(build))M.maintenance.finishService(build,park,worker);
      close(false);
     }};
   }
  };
  let depots=new Map();
  const depot={
   id:'mechanic-base',roleIds:['mechanic'],label:'On standby at',priority:-10,stationary:true,safeDismissal:true,
   dispatchMode:'nearest-job',usesQueue:false,
   sync(builds,net){
    const next=new Map();
    for(const build of builds){
     const def=M.items[build.id]?.mechanicBase;
     if(!def)continue;
     const front=M.shopFront(build),{x,z,edge,dx,dz}=front;
     const path=[front.middle,front.left,front.right].find(p=>p&&M.inside(p.x,p.z)&&net.distance[M.tileKey(p)]>=0);
     const entry=path?M.tileKey(path):null,route=entry===null?null:Routes.routeMap(net,entry);
     const site=depots.get(build)??{build,slots:def.positions.map(()=>({worker:null}))};
     site.route=route;
     for(const [index,[across,inset]] of def.positions.entries()){
      const slot=site.slots[index];
      slot.target={key:slot,build,entry,route,waypoints:[
       {x:x+dx*(edge-.1),z:z+dz*(edge-.1)},
       {x:x+dx*(edge-inset)+dz*across,z:z+dz*(edge-inset)-dx*across}
      ],safe:()=>!!site.route&&M.operationalAvailable(build),assignmentChanged:job=>{slot.worker=job?.worker??null;slot.phase=job?.phase;}};
     }
     next.set(build,site);
    }
    depots=next;
   },
   *sites(){
    for(const site of depots.values())yield* site.slots;
   },
   target:slot=>slot.target.safe()?slot.target:null
  };
  function depotInfo(build){
   const site=depots.get(build);
   if(!site)return null;
   return {capacity:site.slots.length,connected:!!site.route,
    occupants:site.slots.filter(slot=>slot.phase==='work').map(slot=>slot.worker),
    reserved:site.slots.filter(slot=>slot.worker).length};
  }
  return {provider,service,depot,depotInfo,serviceProgress,minutes,severity,crewInfo};
 }
 return {create,qualification};
})();

if(typeof module!=='undefined')module.exports=ParkRideRepairs;

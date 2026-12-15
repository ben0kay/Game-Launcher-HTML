'use strict';
const ParkStaffWelfare=(()=>{
 const Audience=typeof ParkFacilityAudience!=='undefined'?ParkFacilityAudience:require('../facilities/audience.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('../visitors/needs.js');
 const Urgency=typeof ParkVisitorUrgency!=='undefined'?ParkVisitorUrgency:require('../visitors/urgency.js');
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 const checkSeconds=2,earlyReturnCooldown=12;
 function create(M,{frontagePath,walkTo,placeAtEntrance,life=null}){
  const available=site=>!!site&&M.operationalAvailable(site.build,!!site.route);
  let sites=new Map(),paths;
  const definitions=new Map(Object.entries(M.items).filter(([,item])=>Audience.allows(item,'staff')&&item.staffWelfare)
   .map(([id,item])=>[id,{capacity:item.staffRest?.capacity,effects:{},...item.staffWelfare}]));
  let leisureThreshold=Infinity;
  for(const def of definitions.values()){
   const leisure=def.leisure;
   if(leisure){
    const {threshold,seconds,cooldown,boredomRelief,moodRecovery,staminaRecovery=0,roles=[]}=leisure;
    if(!Number.isInteger(def.capacity)||def.capacity<1||
       ![threshold,seconds,cooldown,boredomRelief,moodRecovery,staminaRecovery].every(Number.isFinite)||
       threshold<0||threshold>100||seconds<=0||cooldown<0||boredomRelief<0||moodRecovery<0||
       staminaRecovery<0||!Array.isArray(roles))throw new TypeError('Invalid staff leisure definition');
    leisureThreshold=Math.min(leisureThreshold,threshold);
   }
   if(def.courses&&(!Array.isArray(def.courses)||!Number.isInteger(def.capacity)||def.capacity<1))
    throw new TypeError('Invalid staff training site');
  }
  const thresholds=new Map();
  for(const def of definitions.values())for(const [need,effect] of Object.entries(def.effects)){
   const current=thresholds.get(need);
   thresholds.set(need,{normal:Math.min(current?.normal??Infinity,effect.threshold),critical:Math.min(current?.critical??Infinity,effect.critical)});
  }
  const statusThresholds=Object.freeze(Object.fromEntries([...thresholds].map(([need,value])=>[need,value.normal])));
  function release(worker){
   const visit=worker.rest;
   if(!visit)return;
   visit.site.claims.delete(worker);
   worker.rest=null;
   if(visit.phase!=='approach')worker.staffInterior=false;
  }
  function refreshEffects(site){
   const {def,build}=site;
   site.capacity=Math.max(1,Math.round(def.capacity*(M.upgradeEffects?.factor(build,'staffWelfareCapacityMultiplier')??1)));
   const leisure=def.leisure;
   const relief=leisure?(M.upgradeEffects?.factor(build,'staffLeisureReliefMultiplier')??1):1;
   const mood=leisure?(M.upgradeEffects?.factor(build,'staffLeisureMoodMultiplier')??1):1;
   site.leisure=relief===1&&mood===1?leisure:{...leisure,boredomRelief:leisure.boredomRelief*relief,moodRecovery:leisure.moodRecovery*mood};
  }
  function sync(builds,net,workers){
   const next=new Map();
   paths=net.paths;
   for(const build of builds){
    const def=definitions.get(build.id);
    if(!def)continue;
    const front=M.shopFront(build),entry=frontagePath(front);
    const previous=sites.get(build);
    const site=previous?.entry===entry?previous:{build,entry,def,claims:new Set(),
     door:{x:front.x+front.dx*(front.edge-.55),z:front.z+front.dz*(front.edge-.55)}};
    site.route=entry===null?null:RouteChoice.routeMap(net,entry,site.route);
    site.connected=entry!==null&&net.distance[entry]>=0&&!!site.route;
    refreshEffects(site);
    next.set(build,site);
   }
   sites=next;
   for(const worker of workers){
    worker.welfareCheck=0;
    const visit=worker.rest;
    if(!visit||sites.get(visit.build)===visit.site&&visit.site.route)continue;
    release(worker);
    if(visit.phase==='approach')continue;
    if(paths.has(visit.entry)){Object.assign(worker,Movement.center(visit.entry));worker.node=visit.entry;worker.target=null;}
    else placeAtEntrance(worker);
    worker.stage='staffIdle';
   }
  }
  function canReserve(site,node){
   return node!==null&&node!==undefined&&available(site)&&site.claims.size<site.capacity&&
    (node===site.entry||site.route[node]>=0);
  }
  function evaluate(worker,node,criticalOnly=false,optional=true){
   let best=null,bestSeverity=-1,bestDistance=Infinity,warning=null,warningSeverity=-1;
   for(const site of sites.values()){
    const reachable=canReserve(site,node);
    for(const [need,effect] of Object.entries(site.def.effects)){
     if(need==='stamina'&&worker.restCooldown>0)continue;
     const severity=Urgency.severity(worker,need);
     if(severity<(criticalOnly?effect.critical:effect.threshold))continue;
     if(!reachable){
      if(severity>warningSeverity){warning=need;warningSeverity=severity;}
      continue;
     }
     const distance=Math.hypot(worker.x-site.door.x,worker.z-site.door.z);
     if(severity>bestSeverity||severity===bestSeverity&&distance<bestDistance){
      best=site;bestSeverity=severity;bestDistance=distance;
     }
    }
   }
   // Also warn when the park has never built a suitable service.
   for(const [need,threshold] of thresholds){
    if(need==='stamina'&&worker.restCooldown>0)continue;
    const severity=Urgency.severity(worker,need);
    if(severity>=(criticalOnly?threshold.critical:threshold.normal)&&severity>warningSeverity){warning=need;warningSeverity=severity;}
   }
   let kind='essential';
   const course=optional&&worker.record?.training?life?.courseFor(worker):null;
   if(!best&&warning===null&&!criticalOnly&&optional&&(course||worker.boredom>=leisureThreshold)){
    let score=-Infinity;
    for(const site of sites.values()){
     const leisure=site.def.leisure;
     const teaches=course&&site.def.courses?.includes(course.id);
     if(!teaches&&(!leisure||worker.leisureCooldown>0||!(worker.boredom>=leisure.threshold)||leisure.roles?.length&&!leisure.roles.includes(worker.roleId)))continue;
     if(!canReserve(site,node))continue;
     const distance=Math.hypot(worker.x-site.door.x,worker.z-site.door.z);
     const weight=(leisure?.kind===worker.lifePreferences?.preferredLeisure?1.3:1)/(1+distance);
     const candidate=teaches?1+1/(1+distance):weight/2;
     if(candidate<=score)continue;
     score=candidate;best=site;kind=teaches?'training':'leisure';
    }
   }
   if(!canReserve(best,node)){
    worker.welfareWarning=warning?'No available staff facility for '+Needs.serviceNeed(warning).label.toLowerCase():'';
    return false;
   }
   best.claims.add(worker);
   worker.rest={site:best,build:best.build,entry:best.entry,phase:'approach',elapsed:0,kind,courseId:kind==='training'?course.id:null};
   worker.welfareWarning='';
   return true;
  }
  function cancel(worker){
   const visit=worker.rest;
   if(!visit)return;
   if(visit.phase==='approach')release(worker);
   else {visit.phase='exit';worker.stage='staffWalking';}
  }
  function approach(worker){
   const visit=worker.rest;
   if(visit?.phase!=='approach')return false;
   if(!available(visit.site)){release(worker);return false;}
   if(worker.node===visit.entry){visit.phase='enter';return true;}
   const next=visit.site.route[worker.node];
   if(next>=0){worker.target=next;return true;}
   release(worker);return false;
  }
  function essentialAvailable(worker,node){
   for(const site of sites.values()){
    if(!canReserve(site,node))continue;
    for(const [need,effect] of Object.entries(site.def.effects))
     if(!(need==='stamina'&&worker.restCooldown>0)&&Urgency.severity(worker,need)>=effect.threshold)return true;
   }
   return false;
  }
  function step(worker,dt,funded=true,parkMinutes=dt){
   const visit=worker.rest;
   if(!visit)return false;
   if(!funded||!available(visit.site))cancel(worker);
   if(!worker.rest||visit.phase==='approach')return false;
   const resting=visit.kind==='essential'&&visit.site.def.restUntil;
   if(visit.phase==='enter'){
    worker.stage='staffWalking';
    if(walkTo(worker,visit.site.door,dt)){
     visit.phase=resting||visit.kind==='leisure'&&visit.site.def.restUntil?'resting':'serving';
     worker.stage=visit.phase==='resting'?'staffResting':'staffIdle';
     worker.staffInterior=visit.phase==='serving';
    }
   }else if(visit.kind==='training'&&visit.phase==='serving'){
    if(life.advance(worker,visit.courseId,parkMinutes))cancel(worker);
   }else if(visit.kind==='leisure'&&(visit.phase==='resting'||visit.phase==='serving')){
    if((visit.elapsed+=dt)>=visit.site.def.leisure.seconds||worker.boredom<=5){
     worker.leisureCooldown=visit.site.def.leisure.cooldown;
     cancel(worker);
    }
   }else if(visit.phase==='resting'){
    worker.stage='staffResting';
    if(worker.stamina>=resting)cancel(worker);
   }else if(visit.phase==='serving'){
    if((visit.elapsed+=dt)>=visit.site.def.seconds){
     for(const [need,effect] of Object.entries(visit.site.def.effects))Needs.relieve(worker,need,effect.relief);
     cancel(worker);
    }
   }else{
    worker.stage='staffWalking';
    worker.staffInterior=false;
    if(walkTo(worker,Movement.center(visit.entry),dt)){
     worker.node=visit.entry;worker.previous=null;worker.target=null;release(worker);
    }
   }
   return true;
  }
  function eject(worker){
   if(worker.rest?.phase!=='resting')return false;
   Needs.applyEvent(worker,{moodBonus:-(100-worker.stamina)*.08});
   worker.restCooldown=earlyReturnCooldown;
   if(worker.rest.kind==='leisure')worker.leisureCooldown=worker.rest.site.def.leisure.cooldown;
   cancel(worker);
   return true;
  }
  function info(build){
   const site=sites.get(build);
   if(!site)return null;
   const occupants=[...site.claims].filter(w=>['resting','serving'].includes(w.rest.phase));
   return {capacity:site.capacity,connected:site.entry!==null,available:available(site),occupants,reserved:site.claims.size-occupants.length};
  }
  function overview(){return [...sites.values()].map(site=>{const data=info(site.build);return {build:site.build,key:M.ownerKey(site.build),capacity:data.capacity,occupied:data.occupants.length,reserved:data.reserved,available:data.available,connected:data.connected&&!!site.route}})}
  return {sync,evaluate,approach,step,release,cancel,eject,info,overview,essentialAvailable,statusThresholds,
   retrofitSite:build=>sites.get(build),refreshUpgrade(build){const site=sites.get(build);if(site)refreshEffects(site);},
   trainingAvailable:(worker,id)=>[...sites.values()].some(site=>site.def.courses?.includes(id)&&canReserve(site,worker.target??worker.node))};
 }
 return {create,checkSeconds};
})();
if(typeof module!=='undefined')module.exports=ParkStaffWelfare;

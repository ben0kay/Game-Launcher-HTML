'use strict';

const ParkRideRepairs=(()=>{
 const defaults=Object.freeze({minutes:60,severityFrom:2500,severityRange:6000,maxExtraSeverity:1});
 const skill=stars=>Math.max(.7,Math.min(1.5,1.5-(stars-3)*.4));

 function create(M,overrides){
  const policy={...defaults,...overrides};
  if(!Number.isFinite(policy.minutes)||policy.minutes<=0||
     !Number.isFinite(policy.severityFrom)||!Number.isFinite(policy.severityRange)||policy.severityRange<=0||
     !Number.isFinite(policy.maxExtraSeverity)||policy.maxExtraSeverity<0)
   throw new TypeError('Invalid ride repair policy');
  const severity=build=>1+policy.maxExtraSeverity*Math.max(0,Math.min(1,((M.items[build.id]?.cost??0)-policy.severityFrom)/policy.severityRange));
  const minutes=(build,worker)=>policy.minutes*severity(build)*(worker?skill(worker.stars):1);
  const provider={
   id:'ride-repair',roleIds:['mechanic'],label:'Repairing',exclusiveBuilding:true,
   sites:(_builds,rides)=>rides?.values()??[],
   target(ride){
    const build=ride.build;
    if(M.constructing(build)||!M.downReasons(build).includes('breakdown'))return null;
    return {build,entry:ride.entryKey,route:ride.route,waypoints:ride.lane?.pts??[],
     safe:()=>M.downReasons(build).includes('breakdown')&&!ride.evacuating&&!ride.queue.length&&!ride.riders.length,
     advance(worker,parkMinutes){
      const progress=Math.min(1,(build.repairWork??0)+parkMinutes/minutes(build,worker));
      const finished=progress>=1-1e-9;
      build.repairWork=finished?1:progress;
      return finished;
     },
     complete:()=>M.finishRepair(build)};
   }
  };
  return {provider,minutes,severity};
 }
 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkRideRepairs;

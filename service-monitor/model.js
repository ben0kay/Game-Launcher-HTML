'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusStatusModel=api})(globalThis,function(){
 const labels=Object.freeze({operational:'Operational',degraded:'Degraded performance','partial-outage':'Partial outage','major-outage':'Major outage',maintenance:'Maintenance',unknown:'Unknown'});
 const states=Object.freeze(Object.keys(labels));
 const id=v=>typeof v==='string'&&/^[a-z][a-z0-9-]{0,63}$/.test(v);
 const stamp=v=>Number.isSafeInteger(v)&&v>=0&&v<=8640000000000000;
 const message=v=>typeof v==='string'?v.trim().slice(0,400):'';
 const maxAge=30*60*1000;
 function reading(raw){if(!raw||!id(raw.serviceId)||!id(raw.adapterId)||!states.includes(raw.status)||!stamp(raw.observedAt))return null;
  const sourceUpdatedAt=raw.sourceUpdatedAt??null;
  if(sourceUpdatedAt!==null&&!stamp(sourceUpdatedAt))return null;
  return Object.freeze({serviceId:raw.serviceId,adapterId:raw.adapterId,status:raw.status,observedAt:raw.observedAt,sourceUpdatedAt,description:message(raw.description)});
 }
 function effective(service,raw,{now=Date.now(),failure=false,staleAfter=maxAge}={}){
  const r=reading(raw),valid=r&&r.serviceId===service.id&&r.adapterId===service.adapterId&&r.observedAt<=now;
  const lastKnown=valid?r:null;
  let reason='fresh';
  if(!valid)reason=failure?'unavailable':'not-connected';
  else if(failure)reason='unavailable';
  else if(now-r.observedAt>staleAfter)reason='stale';
  else if(r.status==='unknown')reason='unrecognized';
  return Object.freeze({serviceId:service.id,status:reason==='fresh'?r.status:'unknown',reason,lastKnown});
 }
 function totals(rows){const counts={total:rows.length,operational:0,degraded:0,'partial-outage':0,'major-outage':0,maintenance:0,unknown:0};for(const r of rows)counts[states.includes(r.status)?r.status:'unknown']++;return counts}
 return Object.freeze({labels,states,id,stamp,reading,effective,totals,maxAge});
});

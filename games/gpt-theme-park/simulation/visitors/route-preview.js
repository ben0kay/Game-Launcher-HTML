'use strict';

const ParkVisitorRoute=(()=>{
 // Read the current movement plan without choosing targets or searching the graph.
 function read(g,net,{center,outside,departureLabels,activityRoute,waypoint=center,chooseHop=(route,key)=>route[key]}){
  if(!g||g.stage==='gone')return {label:'',points:[]};
  const points=[{x:g.x,z:g.z}],append=q=>{if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.z))return;const last=points.at(-1);if(Math.hypot(q.x-last.x,q.z-last.z)>.001)points.push({x:q.x,z:q.z})};
  const valid=k=>Number.isInteger(k)&&k>=0&&net.paths.has(k);
  const activity=activityRoute?.(g,{append,valid,center});
  if(activity?.complete)return {label:activity.label,points:activity.hidden?[]:points};
  let label=activity?.label??'Exploring · next path tile';
  if(g.external)for(const q of g.external.slice(g.externalIndex||0))append(q);
  if(g.stage==='outside'){
   if(!g.external)append({x:g.x,z:outside});
   return {label:g.returnWalk?'Returning to car':'Leaving park',points};
  }
  if(g.stage==='arriving'){
   const phase=g.screening?.phase;
   if(phase&&phase!=='cleared')return {label:({approaching:'Security waiting area',waiting:'Waiting for security',called:'Walking to security scanner',screening:'Security screening',exiting:'Leaving security scanner'})[phase],points};
   label='Park entrance';
  }
  if(g.stage==='leaving')label='Park exit'+(g.departureReason?' · '+departureLabels[g.departureReason]:'');
  let k=valid(g.target)?g.target:g.node;
  if(valid(g.target))append(waypoint(g.target));
  const next=g.stage==='leaving'?net.next:activity?.next;
  if(next&&valid(k)){
   const seen=new Set([k]);
   while(seen.size<=net.paths.size){
    const n=chooseHop(next,k);
    if(!valid(n)||seen.has(n)||!net.neighbors(k).includes(n))break;
    append(waypoint(n));seen.add(n);k=n;
   }
  }
  if(g.stage==='leaving'&&valid(k)&&net.distance[k]===0){
   if(g.returnWalk)for(const q of g.returnWalk)append(q);
   else append({x:center(k).x,z:outside});
  }
  if(g.stage==='wandering'&&!valid(g.target))label='Exploring · choosing direction';
  return {label,points};
 }
 function readStaff(w,net,center){
  if(!w||w.hidden||!Number.isFinite(w.x)||!Number.isFinite(w.z))return [];
  const points=[{x:w.x,z:w.z}];
  const append=q=>{if(!q||!Number.isFinite(q.x)||!Number.isFinite(q.z))return;const last=points.at(-1);if(Math.hypot(q.x-last.x,q.z-last.z)>.001)points.push({x:q.x,z:q.z});};
  const valid=k=>Number.isInteger(k)&&k>=0&&net.paths.has(k);
  const publicLeg=(route,entry,ordered=null,index=0)=>{
   let k=w.node;if(!valid(k))return false;
   const seen=new Set([k]);
   const hop=n=>{if(!valid(n)||seen.has(n)||!net.neighbors(k).includes(n))return false;append(center(n));seen.add(n);k=n;return true;};
   if(w.target!==null&&w.target!==undefined&&!hop(w.target))return false;
   if(entry===null||entry===undefined)return false;
   if(ordered){for(let i=index;i<ordered.length&&k!==entry;i++)if(!hop(ordered[i]))return false;}
   else while(k!==entry&&route&&seen.size<=net.paths.size){if(!hop(route[k]))break;}
   return k===entry;
  };
  const job=w.job,visit=w.rest;
  if(job){
   const t=job.target;
   if(job.phase==='approach'){
    if(publicLeg(t.route,t.entry,job.local?job.route:null,job.index??0)&&!job.local)for(const q of t.waypoints??[])append(q);
   }else if(!job.local&&job.phase==='enter'){
    for(let i=Math.max(0,job.index??0);i<(t.waypoints?.length??0);i++)append(t.waypoints[i]);
   }else if(!job.local&&job.phase==='exit'){
    for(let i=Math.min(job.index??-1,(t.waypoints?.length??0)-1);i>=0;i--)append(t.waypoints[i]);
    if(t.exitPoint)append(t.exitPoint);else if(valid(t.entry))append(center(t.entry));
   }
  }else if(visit){
   if(visit.phase==='approach'){if(publicLeg(visit.site.route,visit.entry))append(visit.site.door);}
   else if(visit.phase==='enter')append(visit.site.door);
   else if(visit.phase==='exit'&&valid(visit.entry))append(center(visit.entry));
  }else if(!w.payrollPaused&&!w.pendingDismissal){
   const goal=w.roaming?.goal??w.record?.patrol?.[w.goal];
   publicLeg(w.roaming?.next??w.routes?.[w.goal],goal);
  }
  return points.length>1?points:[];
 }
 // Use the same active movement owner as readStaff, not proximity or post intent.
 function staffDestination(w){
  if(!w||w.hidden||w.payrollPaused||w.pendingDismissal)return null;
  const inbound=phase=>phase==='approach'||phase==='enter';
  if(w.job)return inbound(w.job.phase)?(w.job.target.destinationBuild??w.job.target.build??null):null;
  return w.rest&&inbound(w.rest.phase)?w.rest.build??null:null;
 }
 return {read,readStaff,staffDestination};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorRoute;

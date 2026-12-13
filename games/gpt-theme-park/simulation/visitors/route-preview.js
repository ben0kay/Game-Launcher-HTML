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
  if(g.stage==='arriving')label='Park entrance';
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
 return {read};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorRoute;

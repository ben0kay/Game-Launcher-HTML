'use strict';
// One reverse search per request. Retain the short winning route, not a park-sized field.
const ParkStaffRequestedJobs=(()=>{
 function nearest(net,entry,workers,nodeBudget){
  if(!net.paths.has(entry)||net.distance[entry]<0||!workers.length)return null;
  const starts=new Map();
  for(const worker of workers){
   const start=worker.target??worker.node;
   if(net.distance[start]<0||!net.paths.has(start))continue;
   if(!starts.has(start))starts.set(start,worker);
  }
  if(!starts.size)return null;
  const next=new Map([[entry,null]]),queue=[entry];
  for(let i=0;i<queue.length;i++){
   const node=queue[i],worker=starts.get(node);
   if(worker){
    const route=[];
    for(let hop=next.get(node);hop!==null;hop=next.get(hop))route.push(hop);
    return {worker,route};
   }
   for(const neighbor of net.neighbors(node)){
    if(next.size>=nodeBudget)break;
    if(next.has(neighbor))continue;
    next.set(neighbor,node);
    queue.push(neighbor);
   }
  }
  return null;
 }
 // Retain a reverse search across retries for stationary requested jobs. A route
 // is awarded only when the remaining frontier cannot beat the current time.
 function fastest(net,target,workers,nodeBudget,pace,center,tileSize){
  const {entry,routeCache}=target;
  if(!net.paths.has(entry)||net.distance[entry]<0)return null;
  const candidates=new Map();
  let maxPace=0;
  for(const worker of workers){
   const start=worker.target??worker.node;
   const speed=pace(worker);
   if(!net.paths.has(start)||net.distance[start]<0||!(speed>0))continue;
   const p=center(start);
   let at=candidates.get(start);
   if(!at)candidates.set(start,at=[]);
   at.push({worker,start,speed,partial:Math.hypot(p.x-worker.x,p.z-worker.z)});
   maxPace=Math.max(maxPace,speed);
  }
  if(!candidates.size)return null;
  let search=routeCache?.search;
  if(search?.paths!==net.paths||search.entry!==entry){
   search={paths:net.paths,entry,queue:[entry],head:0,seen:new Map([[entry,{next:null,steps:0}]])};
   if(routeCache)routeCache.search=search;
  }
  const {queue,seen}=search;
  let winner=null,best=Infinity,unknown=0;
  function consider(candidate){
   const record=seen.get(candidate.start);
   if(!record)return false;
   const seconds=(record.steps*tileSize+candidate.partial)/candidate.speed;
   if(seconds<best){best=seconds;winner=candidate;}
   return true;
  }
  for(const group of candidates.values())for(const candidate of group)if(!consider(candidate))unknown++;
  const end=search.head+nodeBudget;
  while(unknown&&search.head<queue.length&&search.head<end){
   const node=queue[search.head],steps=seen.get(node).steps+1;
   if(steps*tileSize/maxPace>=best)break;
   search.head++;
   for(const neighbor of net.neighbors(node)){
    if(seen.has(neighbor))continue;
    seen.set(neighbor,{next:node,steps});queue.push(neighbor);
    const group=candidates.get(neighbor);
    if(group)for(const candidate of group){consider(candidate);unknown--;}
   }
  }
  if(!winner)return null;
  if(unknown&&search.head<queue.length&&(seen.get(queue[search.head]).steps+1)*tileSize/maxPace<best)return null;
  const route=[];
  for(let hop=seen.get(winner.start).next;hop!==null;hop=seen.get(hop).next)route.push(hop);
  return {worker:winner.worker,route};
 }
 // Opt-in event-driven requested providers wake only their own dispatch pass.
 // Unresolved work retains the ordinary bounded retry cadence.
 function scheduler(providers){
  const reactive=new Set(),wake=new Set(),pending=new Set();
  for(const provider of providers)if(provider.requested?.subscribeWake){
   reactive.add(provider);
   provider.requested.subscribeWake(()=>wake.add(provider));
  }
  function run(provider,dispatch,regular){
   if(!reactive.has(provider)){if(regular)dispatch();return;}
   if(!wake.has(provider)&&!(regular&&pending.has(provider)))return;
   // Clear before dispatch: synchronous assignment callbacks may wake again.
   wake.delete(provider);pending.delete(provider);
   if(dispatch())pending.add(provider);
  }
  return {run,get awake(){return wake.size>0;}};
 }
 return {nearest,fastest,scheduler};
})();
if(typeof module!=='undefined')module.exports=ParkStaffRequestedJobs;

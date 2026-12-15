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
 return {nearest};
})();
if(typeof module!=='undefined')module.exports=ParkStaffRequestedJobs;

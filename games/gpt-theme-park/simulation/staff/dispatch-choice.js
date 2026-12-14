'use strict';
// Shared travel-cost matching for stationary posts and engineering jobs.
const ParkStaffDispatchChoice=(()=>{
 function nearestJobs(workers,jobs,eligible,eta,claim){
  // Evaluate each available worker once, choosing its least-cost reachable
  // unclaimed target. A claim made earlier in this pass is immediately visible.
  for(const worker of workers){
   if(worker.job)continue;
   let best=null,cost=Infinity;
   for(const job of jobs){
    if(!eligible(worker,job))continue;
    const value=eta(worker,job.target);
    if(value<cost){best=job;cost=value;}
   }
   if(best)claim(worker,best);
  }
 }
 function nearestPairs(workers,jobs,eligible,eta,claim){
  // Score once per dispatch tier. Greedily consume reachable pairs in order.
  const pairs=[];
  for(const job of jobs){
   for(const worker of workers){
    if(!eligible(worker,job))continue;
    const cost=eta(worker,job.target);
    if(Number.isFinite(cost))pairs.push({job,worker,cost});
   }
  }
  pairs.sort((a,b)=>a.cost-b.cost);
  for(const {worker,job} of pairs)if(eligible(worker,job))claim(worker,job);
 }
 return {nearestJobs,nearestPairs};
})();
if(typeof module!=='undefined')module.exports=ParkStaffDispatchChoice;

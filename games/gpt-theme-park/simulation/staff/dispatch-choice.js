'use strict';
// Worker-first matching for opted-in stationary providers only. All finite
// jobs continue to use the shared dispatcher's existing job priority order.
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
 return {nearestJobs};
})();
if(typeof module!=='undefined')module.exports=ParkStaffDispatchChoice;

'use strict';

const ParkMilestones=(()=>{
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const Statistics=typeof ParkStatistics!=='undefined'?ParkStatistics:require('./statistics.js');

 function create(definitions,model,park,statistics){
  const entries=Object.entries(definitions).map(([id,definition])=>{
   const targets=Object.entries(definition.targets??{});
   if(!targets.length||targets.some(([metric,target])=>!Object.hasOwn(Statistics.metrics,metric)||!Number.isFinite(target)||target<=0))
    throw new Error('Invalid milestone targets: '+id);
   if(definition.funding!==undefined&&(!Number.isSafeInteger(definition.funding)||definition.funding<0))
    throw new Error('Invalid milestone funding: '+id);
   return {id,...definition,targets};
  });
  const active=entries.filter(entry=>!entry.future);
  const completed=id=>park.progression?.achievedMilestones.includes(id)??false;
  const prerequisites=entry=>model.progressionPrerequisites(park,'milestone',entry.id);

  function evaluate(){
   const stats=statistics.snapshot(),earned=[];
   // Repeat only on a grant, so prerequisites can resolve in either catalogue order.
   let changed;
   do{
    changed=false;
    for(const entry of active){
     if(completed(entry.id)||!entry.targets.every(([metric,target])=>stats[metric]>=target))continue;
     if(!model.recordProgression(park,'milestone',entry.id))continue;
     if(entry.funding)Finance.change(park,'grants',entry.funding);
     earned.push(entry);
     changed=true;
    }
   }while(changed);
   return earned;
  }

  function progress(){
   const stats=statistics.snapshot();
   return entries.map(entry=>({...entry,completed:completed(entry.id),unmetRequirements:prerequisites(entry).unmetRequirements,
    targets:entry.targets.map(([metric,target])=>({metric,target,
     current:stats[Statistics.metrics[metric].currentMetric??metric],
     best:stats.best[Statistics.metrics[metric].currentMetric??metric]}))}));
  }

  return {evaluate,progress};
 }

 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkMilestones;

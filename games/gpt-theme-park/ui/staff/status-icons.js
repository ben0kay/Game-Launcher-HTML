'use strict';
// Presentation-only staff state. Shared glyphs and bubble renderer live in ui/visitors.
const ParkStaffStatusIcons=(()=>{
 const Thoughts=typeof ParkVisitorThoughts!=='undefined'?ParkVisitorThoughts:require('../../simulation/visitors/thought-definitions.js');
 const welfare=Object.freeze({hunger:'hungry',thirst:'thirsty',toilet:'toilet',stamina:'tired'});
 const descriptors=Object.freeze({
  securityRadio:Object.freeze({art:'staff-radio',tone:'security',color:'blue',label:'Security call received',pulse:'radio'}),
  securityTravel:Object.freeze({art:'staff-shield',tone:'security',color:'blue',label:'Responding to incident'}),
  securityWork:Object.freeze({art:'staff-shield',tone:'need',color:'orange',label:'Intervening in incident'}),
  securityDone:Object.freeze({art:'staff-shield-check',tone:'positive',color:'green',label:'Security response completed'})
 });
 const info=id=>descriptors[id]??Thoughts.thoughts[id];
 function create(items,clock=()=>performance.now()){
  const thresholds=new Map();
  for(const item of Object.values(items)){
   const effects=item.staffWelfare?.effects??{};
   for(const [need,effect] of Object.entries(effects)){
    if(Object.hasOwn(welfare,need)&&Number.isFinite(effect.threshold))
     thresholds.set(need,Math.min(thresholds.get(need)??Infinity,effect.threshold));
   }
  }
  let outcomes=new WeakMap();
  function event(worker,provider,kind){
   if(provider!=='security-response')return;
   if(kind==='assigned')outcomes.set(worker,{kind,until:clock()+3000});
   else if(kind==='completed')outcomes.set(worker,{kind,until:clock()+3000});
  }
  function thought(worker,now=clock()){
   if(worker.pendingDismissal||worker.payrollPaused)return null;
   const job=worker.job,event=outcomes.get(worker);
   if(job?.provider.id==='security-response'){
    if(job.phase==='work')return 'securityWork';
    if(job.phase==='approach'||job.phase==='waiting'||job.phase==='enter')
     return event?.kind==='assigned'&&event.until>now?'securityRadio':'securityTravel';
   }
   if(!job&&event?.kind==='completed'&&event.until>now)return 'securityDone';
   if(event&&event.until<=now)outcomes.delete(worker);
   let best=null,highest=-Infinity;
   for(const [need,threshold] of thresholds){
    const severity=need==='stamina'?100-worker.stamina:worker[need];
    if(Number.isFinite(severity)&&severity>=threshold&&severity>highest){highest=severity;best=welfare[need];}
   }
   if(best)return best;
   if(worker.mood<=40)return 'unhappy';
   if(worker.boredom>=70)return 'bored';
   return null;
  }
  return {thought,event,clear(){outcomes=new WeakMap();}};
 }
 return {create,info};
})();
if(typeof module!=='undefined')module.exports=ParkStaffStatusIcons;

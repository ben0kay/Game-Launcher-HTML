'use strict';
// Presentation only. Shared renderer, artwork and pool are owned by ParkThoughtBubbles.
const ParkStaffStatusIcons=(()=>{
 const Thoughts=typeof ParkVisitorThoughts!=='undefined'?ParkVisitorThoughts:require('../../simulation/visitors/thought-definitions.js');
 const welfare=Object.freeze({hunger:'hungry',thirst:'thirsty',toilet:'toilet',stamina:'tired'});
 const descriptors=Object.freeze({
  securityRadio:Object.freeze({art:'staff-radio',tone:'security',color:'blue',label:'Security call received',pulse:'radio',priority:1}),
  securityTravel:Object.freeze({art:'staff-shield',tone:'security',color:'blue',label:'Responding to incident',priority:1}),
  securityWork:Object.freeze({art:'staff-shield',tone:'need',color:'orange',label:'Intervening in incident',priority:1}),
  securityDone:Object.freeze({art:'staff-shield-check',tone:'positive',color:'green',label:'Security response completed',priority:1})
 });
 // Add job families here without new renderers or staff simulation branches.
 const jobs=Object.freeze({'security-response':Object.freeze({assigned:'securityRadio',completed:'securityDone',phases:Object.freeze({approach:'securityTravel',waiting:'securityTravel',enter:'securityTravel',work:'securityWork'})})});
 const info=id=>Object.hasOwn(descriptors,id)?descriptors[id]:Object.hasOwn(Thoughts.thoughts,id)?Thoughts.thoughts[id]:null;
 function create(policy,clock=()=>performance.now()){
  let outcomes=new WeakMap();
  function event(worker,provider,kind){
   const def=jobs[provider];
   if(kind==='cancelled'||kind==='assigned')outcomes.delete(worker);
   if((kind==='assigned'||kind==='completed')&&def?.[kind])outcomes.set(worker,{kind,provider,id:def[kind],until:clock()+3000});
  }
  function thought(worker,now=clock()){
   if(worker.pendingDismissal||worker.payrollPaused)return null;
   const job=worker.job,event=outcomes.get(worker),provider=job?.provider.id,def=jobs[provider];
   if(event&&event.until<=now)outcomes.delete(worker);
   const activeEvent=event&&event.until>now?event:null;
   if(def){
    if(def.phases[job.phase]&&job.phase!=='work'&&activeEvent?.kind==='assigned'&&activeEvent.provider===provider)return activeEvent.id;
    if(def.phases[job.phase])return def.phases[job.phase];
   }
   if(!job&&activeEvent?.kind==='completed')return activeEvent.id;
   const settings=policy();if(!settings)return null;
   let best=null,highest=-Infinity;
   for(const need in welfare){
    const threshold=settings.needs[need],severity=need==='stamina'?100-worker.stamina:worker[need];
    if(Number.isFinite(threshold)&&Number.isFinite(severity)&&severity>=threshold&&severity>highest){highest=severity;best=welfare[need];}
   }
   if(best)return best;
   if(worker.mood<=settings.mood)return 'unhappy';
   if(worker.boredom>=settings.boredom)return 'bored';
   return null;
  }
  return {thought,event,clear(){outcomes=new WeakMap();}};
 }
 return {create,info};
})();
if(typeof module!=='undefined')module.exports=ParkStaffStatusIcons;

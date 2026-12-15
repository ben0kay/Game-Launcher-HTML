'use strict';
// Presentation only. Shared renderer, artwork and pool are owned by ParkThoughtBubbles.
const ParkStaffStatusIcons=(()=>{
 const Thoughts=typeof ParkVisitorThoughts!=='undefined'?ParkVisitorThoughts:require('../../simulation/visitors/thought-definitions.js');
 const welfare=Object.freeze({hunger:'hungry',thirst:'thirsty',toilet:'toilet',stamina:'tired'});
 const descriptors=Object.freeze({
  securityRadio:Object.freeze({art:'staff-radio',tone:'security',color:'blue',label:'Security call received',pulse:'radio',priority:1}),
  securityTravel:Object.freeze({art:'staff-shield',tone:'security',color:'blue',label:'Responding to incident',priority:1}),
  securityWork:Object.freeze({art:'staff-shield',tone:'need',color:'orange',label:'Intervening in incident',priority:1}),
  securityDone:Object.freeze({art:'staff-shield-check',tone:'positive',color:'green',label:'Security response completed',priority:1}),
  medicalCall:Object.freeze({art:'staff-radio',tone:'medical',color:'orange',label:'Medical call received',pulse:'radio',priority:1}),
  medicalTravel:Object.freeze({art:'medical-cross',tone:'medical',color:'orange',label:'Responding to patient',priority:1}),
  medicalTreatment:Object.freeze({art:'staff-first-aid',tone:'medical',color:'orange',label:'Treating or stabilizing patient',priority:1}),
  medicalWaiting:Object.freeze({art:'staff-first-aid',tone:'need',color:'orange',label:'Waiting for patient access or transport',priority:1}),
  medicalTransport:Object.freeze({art:'staff-stretcher',tone:'medical',color:'orange',label:'Transporting patient',priority:1}),
  medicalDone:Object.freeze({art:'service-check',tone:'positive',color:'green',label:'On-site medical treatment completed',priority:1}),
  medicalDuty:Object.freeze({art:'medical-cross',tone:'activity',color:'blue',label:'Trauma Centre care assignment'}),
  medicalStandby:Object.freeze({art:'staff-first-aid',tone:'activity',color:'blue',label:'Trauma Centre standby assignment'}),
  cleaningTravel:Object.freeze({art:'staff-broom',tone:'activity',color:'blue',label:'Heading to cleaning task'}),
  moppingWork:Object.freeze({art:'staff-mop',tone:'positive',color:'green',label:'Mopping ground mess'}),
  cleaningWork:Object.freeze({art:'staff-broom',tone:'positive',color:'green',label:'Cleaning ground'}),
  toiletTravel:Object.freeze({art:'toilet',tone:'activity',color:'blue',label:'Heading to dirty toilet'}),
  toiletWork:Object.freeze({art:'toilet-check',tone:'positive',color:'green',label:'Cleaning toilet'}),
  binTravel:Object.freeze({art:'staff-bin',tone:'activity',color:'blue',label:'Heading to bin'}),
  binWork:Object.freeze({art:'staff-bin',tone:'positive',color:'green',label:'Emptying bin'}),
  wasteDelivery:Object.freeze({art:'staff-waste',tone:'activity',color:'blue',label:'Delivering waste to recycling'}),
  wasteRecovery:Object.freeze({art:'staff-waste',tone:'need',color:'orange',label:'Recovering collected waste'}),
  cleaningDone:Object.freeze({art:'service-check',tone:'positive',color:'green',label:'Cleaning completed'})
 });
 // Add job families here without new renderers or staff simulation branches.
 const phases=(approach,work,waiting=approach)=>Object.freeze({approach,waiting,enter:approach,work});
 const jobs=Object.freeze({
  'security-response':Object.freeze({assigned:'securityRadio',completed:'securityDone',phases:phases('securityTravel','securityWork')}),
  'medical-response':Object.freeze({assigned:'medicalCall',completed:'medicalDone',phases:phases('medicalTravel','medicalTreatment','medicalWaiting'),resolve(job){
   if(job.target?.controlled?.()==='moving')return 'medicalTransport';
   // The advanced provider's existing status distinguishes stabilization from transport wait.
   if(job.phase==='work'&&job.target?.status?.()==='Waiting for transport')return 'medicalWaiting';
   return null;
  }}),
  'medical-centre':Object.freeze({phases:phases('medicalDuty','medicalDuty'),resolve:job=>job.target?.standby?'medicalStandby':null}),
  'ground-cleaning':Object.freeze({phases:phases('cleaningTravel','cleaningWork'),completed:'cleaningDone',resolve:job=>job.phase==='work'&&job.target?.presentation==='mop'?'moppingWork':null}),
  'requested-toilet':Object.freeze({phases:phases('toiletTravel','toiletWork'),completed:'cleaningDone'}),
  'bin-emptying':Object.freeze({phases:phases('binTravel','binWork')}),
  'waste-delivery':Object.freeze({phases:phases('wasteDelivery','wasteDelivery')}),
  'waste-recovery':Object.freeze({phases:phases('wasteRecovery','wasteRecovery')})
 });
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
   let routine=null;
   if(def&&def.phases[job.phase]){
    const resolved=def.resolve?.(job);
    const status=resolved??(job.phase!=='work'&&activeEvent?.kind==='assigned'&&activeEvent.provider===provider?activeEvent.id:def.phases[job.phase]);
    if(info(status)?.priority>0)return status;
    routine=status;
   }
   if(!job&&activeEvent?.kind==='completed'){
    if(info(activeEvent.id)?.priority>0)return activeEvent.id;
    routine=activeEvent.id;
   }
   // Welfare stays visible during ordinary jobs; emergency states take precedence.
   const settings=policy();if(!settings)return routine;
   let best=null,highest=-Infinity;
   for(const need in welfare){
    const threshold=settings.needs[need],severity=need==='stamina'?100-worker.stamina:worker[need];
    if(Number.isFinite(threshold)&&Number.isFinite(severity)&&severity>=threshold&&severity>highest){highest=severity;best=welfare[need];}
   }
   if(best)return best;
   if(worker.mood<=settings.mood)return 'unhappy';
   if(worker.boredom>=settings.boredom)return 'bored';
   return routine;
  }
  return {thought,event,clear(){outcomes=new WeakMap();}};
 }
 return {create,info};
})();
if(typeof module!=='undefined')module.exports=ParkStaffStatusIcons;

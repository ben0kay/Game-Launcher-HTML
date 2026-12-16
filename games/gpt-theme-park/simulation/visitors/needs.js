'use strict';

// Needs and happiness use points per simulation second. One-off effects are
// applied by the facility when the service or ride actually completes.
const ParkNeeds=(()=>{
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const Memories=typeof ParkVisitorMemories!=='undefined'?ParkVisitorMemories:require('./memories.js');
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('./behaviour-settings.js');
 const Builtins=typeof ParkVisitorActivities!=='undefined'?ParkVisitorActivities:require('./built-in-activities.js');
 const profiles=Balance.needProfiles;
 const sharedProfiles={wandering:'walking',staffWalking:'staffWalking',staffIdle:'staffIdle',staffLab:'staffLab',staffResting:'staffResting'};
 const {hunger:hungerRate,thirst:thirstRate,toilet:toiletRate}=Balance.rates;
 const services=new Map();
 function registerServiceNeed({id,label,direction=-1}={}){
  if(typeof id!=='string'||!/^[a-z][a-z0-9_-]*$/.test(id)||(typeof label!=='string'||!label.trim())||![-1,1].includes(direction))
   throw new TypeError('Invalid service need');
  if(services.has(id))throw new Error('Duplicate service need: '+id);
  services.set(id,Object.freeze({id,label,direction}));
 }
 registerServiceNeed({id:'hunger',label:'Food'});
 registerServiceNeed({id:'thirst',label:'Drinks'});
 registerServiceNeed({id:'toilet',label:'Toilets'});
 registerServiceNeed({id:'stamina',label:'Rest',direction:1});
 const balance=Balance.needs;
 const events=Balance.events;
 // Weather providers return additional mood loss per park minute. No guest state or timers.
 const environmentProviders=new Map();
 function registerEnvironment(id,read){
  if(typeof id!=='string'||!id||environmentProviders.has(id)||typeof read!=='function')throw new TypeError('Invalid environment provider');
  environmentProviders.set(id,read);
 }
 function environmentRate(id,guest,profile){
  if(!guest.inside||guest.role||!profile||guest.stage==='leaving'||guest.stage==='outside')return 0;
  const rate=environmentProviders.get(id)?.(guest,profile)??0;
  return Number.isFinite(rate)&&rate>0?rate:0;
 }
 registerEnvironment('rain',(g,profile)=>{
  // Managed indoor visits are sheltered; open-air paired sports and walkthroughs are not.
  if(g.rainwearEquipped||g.stage==='shopEntry'||(g.stage==='shopInside'&&!g.shopPair&&!g.shopWalkthrough)||profile==='riding'||profile==='carnivalPlay')return 0;
  const age=Number.isFinite(g.age)?g.age:35;
  return Balance.environmentalComfort.rain.rates.find(row=>age<row.before)?.rate??0;
 });
 const clamp=value=>Math.max(0,Math.min(100,value));
 // Movement policy is separate from stamina consumption/recovery.
 const paceProfiles=Balance.paceProfiles;
 function walkingPace(person,profile='visitor'){
  const {fullSpeedAt,maxPenalty}=paceProfiles[profile]??paceProfiles.visitor;
  const fraction=Math.min(1,clamp(person.stamina??100)/fullSpeedAt);
  return person.pace*((1-maxPenalty)+maxPenalty*fraction);
 }
 const above=(value,threshold)=>Math.max(0,value-threshold);

 const boredomDuration=guest=>guest.boredomSeconds>0&&Number.isFinite(guest.boredomSeconds)
  ?guest.boredomSeconds:balance.defaultBoredomSeconds;
 function applyEntertainment(guest,happiness,boredom){
  flushRoutine(guest);
  const mood=guest.mood,duration=boredomDuration(guest);
  const before=clamp(guest.elapsed/duration*100);
  applyEvent(guest,{moodBonus:happiness});
  if(boredom>0)guest.elapsed=Math.max(0,Math.min(guest.elapsed,duration)-boredom*duration/100);
  guest.boredom=clamp(guest.elapsed/duration*100);
  return {happinessRestored:guest.mood-mood,boredomRelieved:before-guest.boredom};
 }
 function queueRelief(guest,profileId){
  const event=guest.queueEntertainment;
  return event&&event.remaining>0&&event.budget>0&&profileId==='waiting'&&guest.stage==='queue'&&
   guest.rideId===event.rideId&&!guest.departureReason&&event.isOpen()?event:null;
 }

 function applyEvent(guest,{moodBonus=0,visitRelief=0,resetVisit=false},experience=null){
  if(guest.routineNeeds?.elapsed>0||guest.brain)flushRoutine(guest);
  const before=guest.mood;
  if(moodBonus)guest.mood=clamp(guest.mood+moodBonus);
  if(resetVisit||visitRelief){
   guest.elapsed=resetVisit?0:Math.max(0,guest.elapsed-visitRelief);
   guest.boredom=0;
  }
  if(experience)Memories.record(guest,{...experience,delta:guest.mood-before});
 }

 function relieve(guest,need,amount){
  if(guest.routineNeeds?.elapsed>0||guest.brain)flushRoutine(guest);
  const service=services.get(need);
  if(service&&Number.isFinite(guest[need])&&Number.isFinite(amount))
   guest[need]=clamp(guest[need]+amount*service.direction);
 }

 function tick(guest,dt,profileId=Builtins.profileFor(guest)??sharedProfiles[guest.stage],sceneryInfluence=0,environmentLoss=0,staffLife=null,entertainment=guest.queueEntertainment?queueRelief(guest,profileId):null,minute=entertainment?.clock(),staffTuning=null,visitorTuning=null){
  const activity=typeof profileId==='string'&&Object.hasOwn(profiles,profileId)?profiles[profileId]:null;
  if(!activity||dt<=0)return;
  const profile=guest.personality,needRate=activity.needRate*(guest.needPace??1);
  let hungerDelta=hungerRate*needRate*(profile?.appetite??1)*dt,thirstDelta=thirstRate*needRate*dt,toiletDelta=toiletRate*needRate*dt;
  const effort=activity.staminaRate<0?(profile?.staminaUse??1):(profile?.recovery??1);
  let staminaDelta=activity.staminaRate*effort*dt;
  // Only the corresponding engine supplies its normalized tuning snapshot.
  // One-off service relief and age/personality multipliers remain unchanged.
  if(staffTuning){
   hungerDelta*=staffTuning.staffHunger;thirstDelta*=staffTuning.staffThirst;toiletDelta*=staffTuning.staffToilet;
   staminaDelta*=activity.staminaRate<0?staffTuning.staffStaminaDrain:staffTuning.staffStaminaRecovery;
  }else if(visitorTuning){
   hungerDelta*=visitorTuning.visitorHunger;thirstDelta*=visitorTuning.visitorThirst;toiletDelta*=visitorTuning.visitorToilet;
   staminaDelta*=activity.staminaRate<0?visitorTuning.visitorStaminaDrain:visitorTuning.visitorStaminaRecovery;
  }
  guest.hunger=clamp(guest.hunger+hungerDelta);
  guest.thirst=clamp(guest.thirst+thirstDelta);
  guest.toilet=clamp(guest.toilet+toiletDelta);
  guest.stamina=clamp(guest.stamina+staminaDelta);
  if(activity.accumulatesBoredom){
   guest.elapsed+=dt;
   // Walking and waiting share one age-specific boredom clock; queue patience is independent.
   guest.boredom=clamp(guest.elapsed/boredomDuration(guest)*100);
  }
  guest.needWait=activity.waiting?(guest.needWait||0)+dt:0;
  const discomfort=Math.min(100,Math.max(guest.hunger,guest.thirst,guest.toilet,100-guest.stamina)+(guest.securityDiscomfort??0));
  const recovery=discomfort<=balance.comfortable?balance.recovery:0;
  const waitPenalty=activity.waiting?Math.min(balance.maxWaitPenalty,above(guest.needWait,balance.waitGrace)*balance.waitRate)*(visitorTuning?.visitorQueueFrustration??1):0;
  if(staffLife){
   if(staffLife.leisure?.staminaRecovery)guest.stamina=clamp(guest.stamina+staffLife.leisure.staminaRecovery*dt*(staffTuning?.staffStaminaRecovery??1));
   const rate=staffLife.leisure?-staffLife.leisure.boredomRelief:
    staffLife.policy.boredomRates[staffLife.activity]*guest.lifePreferences.boredomRate;
   guest.boredom=clamp(guest.boredom+rate*dt*(rate<0?(staffTuning?.staffBoredomRelief??1):(staffTuning?.staffBoredomGain??1)));
  }
  const boredomPenalty=staffLife?above(guest.boredom,staffLife.policy.boredomThreshold)*staffLife.policy.boredomMoodRate:
   above(guest.boredom,balance.boredomThreshold)*balance.boredomRate;
  if(staffLife)guest.boredomMoodLoss=boredomPenalty;
  // Scenery can only soften the existing boredom penalty while exploring.
  // It never changes needs, fatigue, boredom accumulation or queue penalties.
  const sceneryRelief=boredomPenalty>0&&activity.exploring&&Number.isFinite(sceneryInfluence)&&Number.isFinite(guest.sceneryAppreciation)
   ?Math.max(0,Math.min(1,sceneryInfluence))*Math.max(0,Math.min(.4,guest.sceneryAppreciation)):0;
  const moodRate=activity.moodRateOverride??(recovery+(activity.moodRecovery||0)+(staffLife?.leisure?.moodRecovery??0)-above(discomfort,balance.uncomfortable)*balance.discomfort*(visitorTuning?.visitorDiscomfort??1)
   -boredomPenalty*(1-sceneryRelief)-waitPenalty);
  const mood=guest.mood+moodRate*dt-environmentLoss;
  if(entertainment){
   const seconds=Math.min(dt,entertainment.remaining);
   const avoided=Math.min(entertainment.budget,waitPenalty*entertainment.fraction*seconds);
   entertainment.remaining-=seconds;
   entertainment.budget-=avoided;
   guest.mood=clamp(mood+avoided);
   const delivered=guest.mood-clamp(mood);
   if(delivered>0)entertainment.deliver(guest,minute,delivered);
  }else guest.mood=clamp(mood);
 }

 // Experiment: accumulate elapsed time using the visitor's actual needs profile.
 // No saved state, RNG, delayed service events, or per-frame queue allocations.
 function flushRoutine(guest){
  if(guest.brain)return guest.brain.flush(guest);
  const pending=guest.routineNeeds;
  if(!pending||pending.elapsed<=0)return false;
  const dt=pending.elapsed,scenery=pending.scenery/dt,loss=pending.environmentLoss??0;
  pending.elapsed=0;pending.scenery=0;pending.environmentLoss=0;
  tick(guest,dt,pending.profileId,scenery,loss,null,pending.entertainment??null,pending.entertainmentMinute,null,pending.visitorTuning??null);
  pending.metrics.calls++;pending.metrics.flushes++;
  return true;
 }
 function accumulateRoutine(guest,dt,hz,scenery,force,metrics,profileId='walking',environmentLoss=0,visitorTuning=null){
  let pending=guest.routineNeeds;
  if(!pending){
   // Stable, evenly distributed initial phases, independent of rendering and RNG.
   const phase=((guest.id%64+64)%64+1)/64;
   pending=guest.routineNeeds={elapsed:0,scenery:0,remaining:phase/hz,metrics,profileId,entertainment:null,visitorTuning};
  }
  // Settle the old profile before accumulating time at the new rates.
  const entertainment=guest.queueEntertainment?queueRelief(guest,profileId):null;
  const minute=entertainment?.clock();
  if(pending.profileId!==profileId||pending.entertainment!==entertainment||pending.visitorTuning!==visitorTuning||
     entertainment&&Math.floor(pending.entertainmentMinute/Calendar.MINUTES_PER_DAY)!==Math.floor(minute/Calendar.MINUTES_PER_DAY)){
   flushRoutine(guest);pending.profileId=profileId;pending.entertainment=entertainment;
   pending.entertainmentMinute=minute;pending.visitorTuning=visitorTuning;
  }
  pending.elapsed+=dt;pending.scenery+=scenery*dt;pending.environmentLoss=(pending.environmentLoss??0)+environmentLoss;pending.remaining-=dt;
  const due=pending.remaining<=1e-9;
  if(due){const period=1/hz;pending.remaining+=period*Math.max(1,Math.floor(-pending.remaining/period)+1);}
  if(force||due)flushRoutine(guest);else metrics.deferred++;
 }
 const tickStaff=(worker,dt,life,tuning=null)=>tick(worker,dt,sharedProfiles[worker.stage]??'staffIdle',0,0,life,undefined,undefined,tuning);
 return {tickStaff,applyEvent,applyEntertainment,registerEnvironment,environmentRate,remember:Memories.record,entertainmentThought:Memories.entertainmentThought,rememberWithCooldown:Memories.recordWithCooldown,priceFeedback:Memories.priceFeedback,priceThought:Memories.priceThought,relieve,tick,walkingPace,events,registerServiceNeed,serviceNeed:id=>services.get(id),serviceNeeds:()=>[...services.values()],flushRoutine,accumulateRoutine};
})();
if(typeof module!=='undefined')module.exports=ParkNeeds;

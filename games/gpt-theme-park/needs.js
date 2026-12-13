'use strict';

// Needs and happiness use points per simulation second. One-off effects are
// applied by the facility when the service or ride actually completes.
const ParkNeeds=(()=>{
 const walking={needRate:1,staminaRate:-.51,exploring:true};
 const waiting={needRate:.8,staminaRate:-.20,waiting:true};
 const riding={needRate:.65,staminaRate:-.12};
 const resting={needRate:.55,staminaRate:1.2};
 const dining={needRate:.45,staminaRate:.65};
 const Builtins=typeof ParkVisitorActivities!=='undefined'?ParkVisitorActivities:require('./simulation/visitors/built-in-activities.js');
 const profiles={
  walking,waiting,riding,resting,dining,shopExit:{...walking,exploring:false},carnivalPlay:{needRate:.6,staminaRate:0},
  staffWalking:{needRate:.32,staminaRate:-.95},staffIdle:{needRate:.20,staminaRate:0},
  staffLab:{needRate:.20,staminaRate:-.35},
  staffResting:{needRate:.12,staminaRate:5,moodRecovery:.45}
 };
 const sharedProfiles={wandering:'walking',staffWalking:'staffWalking',staffIdle:'staffIdle',staffLab:'staffLab',staffResting:'staffResting'};
 const rates={hunger:.68,thirst:.95,toilet:.60};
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
 const balance={
  comfortable:55,uncomfortable:65,recovery:.30,discomfort:.026,
  boredomThreshold:40,boredomRate:.010,waitGrace:8,waitRate:.050,maxWaitPenalty:.75
 };
 const events={
  rideEnjoyed:{moodBonus:28,resetVisit:true},
  shopUnavailable:{moodBonus:-6},
  rideQueueFull:{moodBonus:-12},
  rideQueueAbandoned:{moodBonus:-8}
 };
 const clamp=value=>Math.max(0,Math.min(100,value));
 // Movement policy is separate from stamina consumption/recovery.
 const paceProfiles=Object.freeze({
  visitor:Object.freeze({fullSpeedAt:50,maxPenalty:.20}),
  staff:Object.freeze({fullSpeedAt:100,maxPenalty:.45})
 });
 function walkingPace(person,profile='visitor'){
  const {fullSpeedAt,maxPenalty}=paceProfiles[profile]??paceProfiles.visitor;
  const fraction=Math.min(1,clamp(person.stamina??100)/fullSpeedAt);
  return person.pace*((1-maxPenalty)+maxPenalty*fraction);
 }
 const above=(value,threshold)=>Math.max(0,value-threshold);

 function applyEvent(guest,{moodBonus=0,visitRelief=0,resetVisit=false}){
  if(moodBonus)guest.mood=clamp(guest.mood+moodBonus);
  if(resetVisit||visitRelief){
   guest.elapsed=resetVisit?0:Math.max(0,guest.elapsed-visitRelief);
   guest.boredom=0;
  }
 }

 function relieve(guest,need,amount){
  const service=services.get(need);
  if(service&&Number.isFinite(guest[need])&&Number.isFinite(amount))
   guest[need]=clamp(guest[need]+amount*service.direction);
 }

 function tick(guest,dt,profileId=Builtins.profileFor(guest)??sharedProfiles[guest.stage],sceneryInfluence=0){
  const activity=typeof profileId==='string'&&Object.hasOwn(profiles,profileId)?profiles[profileId]:null;
  if(!activity||dt<=0)return;
  const needRate=activity.needRate*(guest.needPace??1);
  guest.hunger=clamp(guest.hunger+rates.hunger*needRate*(guest.personality?.appetite??1)*dt);
  guest.thirst=clamp(guest.thirst+rates.thirst*needRate*dt);
  guest.toilet=clamp(guest.toilet+rates.toilet*needRate*dt);
  const profile=guest.personality;
  const effort=activity.staminaRate<0?(profile?.staminaUse??1):(profile?.recovery??1);
  guest.stamina=clamp(guest.stamina+activity.staminaRate*effort*dt);
  if(activity.exploring){
   guest.elapsed+=dt;
   guest.boredom=clamp(guest.elapsed/guest.patience*100);
  }
  guest.needWait=activity.waiting?(guest.needWait||0)+dt:0;
  const discomfort=Math.max(guest.hunger,guest.thirst,guest.toilet,100-guest.stamina);
  const recovery=discomfort<=balance.comfortable?balance.recovery:0;
  const waitPenalty=Math.min(balance.maxWaitPenalty,above(guest.needWait,balance.waitGrace)*balance.waitRate);
  // Scenery can only soften the existing boredom penalty while exploring.
  // It never changes needs, fatigue, boredom accumulation or queue penalties.
  const sceneryRelief=activity.exploring&&Number.isFinite(sceneryInfluence)&&Number.isFinite(guest.sceneryAppreciation)
   ?Math.max(0,Math.min(1,sceneryInfluence))*Math.max(0,Math.min(.4,guest.sceneryAppreciation)):0;
  const moodRate=recovery+(activity.moodRecovery||0)-above(discomfort,balance.uncomfortable)*balance.discomfort
   -above(guest.boredom,balance.boredomThreshold)*balance.boredomRate*(1-sceneryRelief)-waitPenalty;
  guest.mood=clamp(guest.mood+moodRate*dt);
 }

 return {applyEvent,relieve,tick,walkingPace,events,registerServiceNeed,serviceNeed:id=>services.get(id),serviceNeeds:()=>[...services.values()]};
})();
if(typeof module!=='undefined')module.exports=ParkNeeds;

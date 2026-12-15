'use strict';
// Single balance source for gameplay and future debug lab. Units are simulation
// seconds unless indicated. Facility-specific thresholds/prices stay in assets.
const ParkVisitorBalance=(()=>{
 const {toSimulationSeconds}=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const ageProfiles=[
  {before:13,label:'Child',boredomSeconds:190,exhibition:0.78,experience:0.65,diningPreference:0.4,binRadius:4,binRetry:0.55,cleanlinessSensitivity:0.25,shopping:0.2,carnival:0.65,sceneryAppreciation:0,scale:.72,pace:1.02,activity:1.22,staminaUse:1.16,recovery:1.18,thrill:.52,gentle:.76,family:.88,appetite:1.20,patience:.87,outing:toSimulationSeconds(360)},
  {before:19,label:'Teen',boredomSeconds:205,exhibition:0.58,experience:0.76,diningPreference:0.2,binRadius:5,binRetry:0.6,cleanlinessSensitivity:0.5,shopping:0.25,carnival:0.5,sceneryAppreciation:0.05,scale:.88,pace:1.13,activity:1.19,staminaUse:1.08,recovery:1.10,thrill:.94,gentle:.40,family:.56,appetite:1.13,patience:.93,outing:toSimulationSeconds(480)},
  {before:65,label:'Adult',boredomSeconds:220,exhibition:0.64,experience:0.67,diningPreference:0.5,binRadius:8,binRetry:0.78,cleanlinessSensitivity:1,shopping:0.45,carnival:0.4,sceneryAppreciation:0.25,scale:1,pace:1,activity:1,staminaUse:1,recovery:1,thrill:.65,gentle:.67,family:.73,appetite:1,patience:1,outing:toSimulationSeconds(480)},
  {before:Infinity,label:'Older adult',boredomSeconds:260,exhibition:0.74,experience:0.56,diningPreference:0.8,binRadius:9,binRetry:0.85,cleanlinessSensitivity:1.25,shopping:0.5,carnival:0.25,sceneryAppreciation:0.4,scale:1,pace:.87,activity:.81,staminaUse:.89,recovery:.83,thrill:.35,gentle:.98,family:.66,appetite:.90,patience:1.18,outing:toSimulationSeconds(360)}
 ];
 const takeawayDining={radius:8,elderAge:75,elderBonus:.15,seatedReliefMultiplier:1.1,seatedMoodBonus:2,reliefInterval:1};
 const visitBalance={
  checkSeconds:5,happyMood:65,happyCheckSeconds:10,veryHappyMood:85,veryHappyCheckSeconds:15,arrivalGrace:25,serviceGrace:24,criticalThreshold:96,criticalSeconds:15,
  unhappyMood:40,urgentMood:0,recoveryThreshold:65,recoverySeconds:60,recoveryAttempts:2,recoveryRetry:5,plannedExtension:toSimulationSeconds(120),maxVisit:toSimulationSeconds(720),needPace:.65
 };
 // Shared continuous probability curve, per eligible departure check.
 const departureCurve=[[0,1],[5,.75],[10,.45],[15,.25],[20,.15],[25,.08],[30,.04],[35,.015],[37,.009],[40,0]];
 function unhappyChance(mood,visit=visitBalance){
  if(!Number.isFinite(mood)||!(visit.unhappyMood>0)||mood>=visit.unhappyMood)return 0;
  const value=Math.max(0,mood)*40/visit.unhappyMood;
  for(let i=1;i<departureCurve.length;i++){
   const a=departureCurve[i-1],b=departureCurve[i];
   if(value<=b[0])return a[1]+(b[1]-a[1])*(value-a[0])/(b[0]-a[0]);
  }
  return 0;
 }
 // Ordinary travel should not dominate fatigue during a full park outing.
 const walkingStaminaRate=-.065;
 const walking={needRate:1,staminaRate:walkingStaminaRate,exploring:true,accumulatesBoredom:true};
 // Standing in a queue is less tiring than walking; impatience is independent.
 const waiting={needRate:.8,staminaRate:-.025,waiting:true,accumulatesBoredom:true};
 const riding={needRate:.65,staminaRate:-.12};
 const resting={needRate:.55,staminaRate:1.2};
 const dining={needRate:.45,staminaRate:.65};
 const indoorAttraction={needRate:.65,staminaRate:-.065};
 const profiles={
  walking,waiting,riding,resting,dining,indoorAttraction,
  medical:{needRate:0,staminaRate:walkingStaminaRate,moodRateOverride:-.35},shopExit:{...walking,exploring:false},carnivalPlay:{needRate:.6,staminaRate:0},
  staffWalking:{needRate:.32,staminaRate:walkingStaminaRate},staffIdle:{needRate:.20,staminaRate:0},
  staffLab:{needRate:.20,staminaRate:-.35},
  staffResting:{needRate:.12,staminaRate:5,moodRecovery:.45}
 };
 const rates={hunger:.34,thirst:.475,toilet:.30};
 // 0 preserves the original every-step needs integration.
 const routineNeedsHzOptions=[0,20,10,5];
 const routineNeedsHz=value=>routineNeedsHzOptions.includes(value)?value:0;
 const needs={
  comfortable:55,uncomfortable:65,recovery:.30,discomfort:.026,
  defaultBoredomSeconds:ageProfiles[2].boredomSeconds,boredomThreshold:40,boredomRate:.005,waitGrace:8,waitRate:.050,maxWaitPenalty:.75
 };
 // Environmental rates are happiness points per park minute; first match by age.
 const environmentalComfort={rain:{rates:[{before:13,rate:.12},{before:19,rate:.05},{before:65,rate:.08},{before:75,rate:.15},{before:Infinity,rate:.20}]}};
 const events={
  rideEnjoyed:{moodBonus:28,resetVisit:true},
  shopUnavailable:{moodBonus:-6},
  rideQueueFull:{moodBonus:-12},
  rideQueueAbandoned:{moodBonus:-8}
 };
 const paceProfiles=Object.freeze({
  visitor:Object.freeze({fullSpeedAt:50,maxPenalty:.20}),
  staff:Object.freeze({fullSpeedAt:100,maxPenalty:.45})
 });
 const queue=Object.freeze({defaultPatience:28,minPatience:10,maxPatience:90,toleranceMultiplier:1.875,checkSeconds:5,retrySeconds:30});
 const chances=[[1,.05],[1.25,.15],[1.5,.30],[2,.60],[3,.95]];

 // Need severity knots; fatigue = 100 - stamina. Percent chance when this is the only available need.
 const urgencyKnots=[30,40,50,60,70,80,90,100];
 const urgency={hunger:[0,3,10,25,55,80,95,99],thirst:[0,5,15,35,65,87,97,99],toilet:[0,2,8,30,70,94,98,99],stamina:[0,3,12,30,58,83,96,99]};
 function normalizeUrgency(raw){
  return Object.fromEntries(Object.entries(urgency).map(([need,defaults])=>{
   let previous=0;
   return [need,defaults.map((value,i)=>{const n=raw?.[need]?.[i];return previous=i===0?0:Math.max(previous,Math.min(99,Math.max(0,Number.isFinite(n)?n:value)))})];
  }));
 }
 const decisions={fullQueueWait:3,queueRetry:.5,fullRideCooldown:20,rideDecisionRetry:15,recreationRetry:6,browseClaimSeconds:45,ride:2.5,shopping:.7,carnival:.9,exhibition:1.05,experience:1.05,explore:.45,appealPower:3,shoppingPower:2,carnivalPower:2,repeatRide:.35};
 // Independent stable guest variation preserves the simulation RNG order.
 const cleanlinessVariation=.10;
 function cleanlinessSensitivity(baseline,roll=.5){
  return baseline*(1+cleanlinessVariation*(2*Math.max(0,Math.min(1,roll))-1));
 }
 const personality={preferenceSpread:.65,rareTailZ:3.719016485,variation:{activity:.29,staminaUse:.25,recovery:.25,appetite:.27,patience:.25,outing:toSimulationSeconds(120)}};
 // Ordered cumulative thresholds preserve the original single-roll access distribution.
 const accessibility=[{label:'Wheelchair user',short:'Wheelchair',until:.055,mobility:'wheelchair',pace:.93},{label:'Uses a walking aid',short:'Walking aid',until:.10,mobility:'cane',pace:.73},{label:'Low vision',short:'Low vision',until:.14,mobility:'walking',pace:1},{label:'Hearing impairment',short:'Hearing',until:.18,mobility:'walking',pace:1},{label:'No specific access need',short:'None',until:1,mobility:'walking',pace:1}];
 const accessibilityFor=roll=>accessibility.find(p=>roll<p.until)??accessibility.at(-1);
 const mobilityPace=mobility=>accessibility.find(p=>p.mobility===mobility)?.pace??1;
 const arrival={age:[7,83],pace:[1.55,2.35],money:[18,65],hunger:[8,55],thirst:[10,58],toilet:[4,45],stamina:[62,100],mood:[68,94],patience:[19,36],think:[.5,2]};
 function deepFreeze(value){if(value&&typeof value==='object'){for(const child of Object.values(value))deepFreeze(child);Object.freeze(value)}return value}
 // Only these fields are exposed to the session-local debug tuning API.
 const ageFields={
  thrill:['Thrill preference',.01,.99,.01],gentle:['Gentle preference',.01,.99,.01],family:['Family preference',.01,.99,.01],shopping:['Shopping interest',.01,.99,.01],carnival:['Carnival interest',.01,.99,.01],exhibition:['Exhibition interest',.01,.99,.01],experience:['Experience interest',.01,.99,.01],
  activity:['Activity level',.4,1.8,.01],pace:['Walking pace',.4,1.8,.01],staminaUse:['Stamina consumption',.4,1.8,.01],recovery:['Rest recovery',.4,1.8,.01],
  appetite:['Appetite',.4,1.8,.01],patience:['Queue patience',.4,1.8,.01],boredomSeconds:['Time to full boredom (sim s)',30,720,1],outing:['Visit length (sim s)',30,visitBalance.maxVisit,1],sceneryAppreciation:['Scenery appreciation',0,.4,.01],
  cleanlinessSensitivity:['Cleanliness sensitivity (×)',.05,2,.05],binRadius:['Bin search radius (tiles)',1,12,1],binRetry:['Full-bin retry tendency',0,1,.01],diningPreference:['Takeaway seating preference',0,1,.01]
 };
 const decisionFields={ride:['Rides',0,5,.05],shopping:['Shopping',0,5,.05],carnival:['Carnival games',0,5,.05],exhibition:['Exhibitions',0,5,.05],experience:['Experiences',0,5,.05],explore:['Exploring',0,5,.05],
  recreationRetry:['Decision interval (sim s)',1,30,1],appealPower:['Ride preference curve',1,5,.1],shoppingPower:['Shopping preference curve',1,5,.1],carnivalPower:['Carnival preference curve',1,5,.1],repeatRide:['Repeat ride weight',0,1,.05]};
 const queueFields={toleranceMultiplier:['Queue tolerance multiplier',.25,4,.025],checkSeconds:['Abandonment check interval (sim s)',1,20,1],retrySeconds:['Retry cooldown (sim s)',0,120,1]};
 function bounded(source,key,rule,fallback){const n=source?.[key];return Number.isFinite(n)?Math.max(rule[1],Math.min(rule[2],n)):fallback}
 function normalizeTuning(raw){
  const nextAge=ageProfiles.map((profile,i)=>{const out={...profile};for(const [key,rule] of Object.entries(ageFields))out[key]=bounded(raw?.ageProfiles?.[i],key,rule,profile[key]);out.binRadius=Math.round(out.binRadius);return out});
  const nextDecisions={...decisions};for(const [key,rule] of Object.entries(decisionFields))nextDecisions[key]=bounded(raw?.decisions,key,rule,decisions[key]);
  const nextQueue={...queue};for(const [key,rule] of Object.entries(queueFields))nextQueue[key]=bounded(raw?.queue,key,rule,queue[key]);
  return deepFreeze({ageProfiles:nextAge,decisions:nextDecisions,queue:nextQueue,urgency:normalizeUrgency(raw?.urgency)});
 }
 return deepFreeze({routineNeedsHzOptions,routineNeedsHz,ageProfiles,cleanlinessVariation,cleanlinessSensitivity,takeawayDining,visit:visitBalance,departureCurve,unhappyChance,needProfiles:profiles,rates,needs,events,paceProfiles,environmentalComfort,queue,queueChances:chances,urgency,urgencyKnots,normalizeUrgency,decisions,personality,arrival,accessibility,accessibilityFor,mobilityPace,ageFields,decisionFields,queueFields,normalizeTuning});
})();
if(typeof module!=='undefined')module.exports=ParkVisitorBalance;

'use strict';
// Shared ride appeal and actual-wait abandonment policy. All times are simulation seconds.
const ParkQueuePatience=(()=>{
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('./behaviour-settings.js');
 const balance=Balance.queue,simplifiedCheckSeconds=1;
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 function appeal(guest,def){
  const profile=guest.personality;
  if(!profile)return .5;
  let sum=0,count=0;
  for(const tag of def.appeal??[])if(Number.isFinite(profile[tag])){sum+=profile[tag];count++}
  return count?clamp(sum/count,0,1):0;
 }
 function tolerance(guest,def,settings=balance,tierMultiplier=1){
  // guest.patience already includes the age-adjusted personality multiplier.
  const base=clamp(Number.isFinite(guest.patience)?guest.patience:settings.defaultPatience,settings.minPatience,settings.maxPatience);
  return base*(.5+appeal(guest,def))*settings.toleranceMultiplier*(Number.isFinite(tierMultiplier)&&tierMultiplier>0?tierMultiplier:1);
 }
 const chances=Balance.queueChances;
 function probability(wait,limit){
  const ratio=wait/limit;
  if(ratio<1)return 0;
  for(let i=1;i<chances.length;i++){
   const [x,y]=chances[i],[px,py]=chances[i-1];
   if(ratio<=x)return py+(y-py)*(ratio-px)/(x-px);
  }
  return .95;
 }
 function enter(guest,def,settings=balance,serviceMultiplier=1,tierMultiplier=1){
  delete guest.queueEntertainment;
  guest.rideQueueSeconds=0;
  // Snapshot tier and service modifiers for this visit; later changes never reroll it.
  guest.rideQueueTolerance=tolerance(guest,def,settings,tierMultiplier)*(Number.isFinite(serviceMultiplier)&&serviceMultiplier>0?serviceMultiplier:1);
  guest.rideQueueNextCheck=guest.rideQueueTolerance;
  guest.queueAbandoned=false;
 }
 function clear(guest){
  delete guest.queueEntertainment;
  delete guest.rideQueueSeconds;delete guest.rideQueueTolerance;delete guest.rideQueueNextCheck;
 }
 function tick(guest,dt,random,settings=balance){
  if(guest.stage!=='queue'||!Number.isFinite(guest.rideQueueSeconds)||!Number.isFinite(dt)||dt<=0)return false;
  guest.rideQueueSeconds+=dt;
  if(guest.rideQueueSeconds+1e-8<guest.rideQueueNextCheck)return false;
  guest.rideQueueNextCheck+=guest.brain?.simple?simplifiedCheckSeconds:settings.checkSeconds;
  return random()<probability(guest.rideQueueSeconds+1e-8,guest.rideQueueTolerance);
 }
 return {balance,appeal,tolerance,probability,enter,clear,tick,simplifiedCheckSeconds};
})();
if(typeof module!=='undefined')module.exports=ParkQueuePatience;

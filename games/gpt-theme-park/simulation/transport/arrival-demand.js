'use strict';
// Park-wide arrival request scheduler. Cached rating input; no visitor-count input or backlog.
const ParkArrivalDemand=(()=>{
 const CAR=1,COACH=2,STARTER=4;
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 // One opportunity every 20 park minutes. Unrated parks use baseline demand.
 const defaults=Object.freeze({interval:Calendar.toSimulationSeconds(20),carChance:.40,coachChance:.03});
 const ratingMaximum=Object.freeze({carChance:.90,coachChance:.18});
 const Attractiveness=typeof ParkAttractiveness!=='undefined'?ParkAttractiveness:require('../progression/attractiveness.js');
 const maximumEffectiveCarChance=.98;
 function ratingChances(score){
  const factor=Number.isFinite(score)?Math.max(0,Math.min(100,score))/100:0;
  return {carChance:defaults.carChance+(ratingMaximum.carChance-defaults.carChance)*factor,coachChance:defaults.coachChance+(ratingMaximum.coachChance-defaults.coachChance)*factor};
 }
 function demandChances(score,attractiveness=Attractiveness.empty){
  const base=ratingChances(score),factor=Number.isFinite(score)?Math.max(0,Math.min(100,score))/100:0;
  const potential=Number.isFinite(attractiveness?.bonus)?Math.max(0,Math.min(Attractiveness.rules.maxBonus,attractiveness.bonus)):0;
  const carChance=Math.min(maximumEffectiveCarChance,base.carChance+potential*factor);
  return {...base,carChance,baseCarChance:base.carChance,appliedBonus:Math.max(0,carChance-base.carChance)};
 }
 function create({random=Math.random,starterPending=false,onStarterComplete=()=>{},interval=defaults.interval,carChance=defaults.carChance,coachChance=defaults.coachChance,getRatingScore=null,getAttractiveness=null}={}){
  if(!Number.isFinite(interval)||interval<1||![carChance,coachChance].every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw Error('Invalid arrival demand settings');
  if(getRatingScore!==null&&typeof getRatingScore!=='function')throw Error('Invalid arrival rating reader');
  if(getAttractiveness!==null&&typeof getAttractiveness!=='function')throw Error('Invalid attractiveness reader');
  // Explicit probability overrides keep the legacy fixed-rate test/sandbox contract.
  const ratingDriven=getRatingScore!==null&&carChance===defaults.carChance&&coachChance===defaults.coachChance;
  let currentCarChance=carChance,currentCoachChance=coachChance,demandSample=null;
  let elapsed=0,pending=starterPending===true,inFlight=false,announced=false,blocked=false;
  const counts={requestedCars:0,requestedCoaches:0,starterRequests:0,dispatchedCars:0,dispatchedCoaches:0,deferredStarter:0,droppedCars:0,droppedCoaches:0,unloadedGroups:0,admittedGroups:0,admittedPassengers:0};
  function advance(dt,gate){
   if(!gate){elapsed=0;return 0}
   if(!(dt>0)||!Number.isFinite(dt))return 0;
   if(pending){if(inFlight)return 0;if(!announced){counts.starterRequests++;announced=true}return STARTER}
   elapsed+=dt;
   if(elapsed+1e-9<interval)return 0;
   // Drop missed opportunities after unusually large steps; never build a backlog.
   elapsed=Math.max(0,elapsed-interval)%interval;
   if(ratingDriven){
    const score=getRatingScore(),attractiveness=getAttractiveness?.()??Attractiveness.empty;
    const rates=demandChances(score,attractiveness);
    currentCarChance=rates.carChance;currentCoachChance=rates.coachChance;
    if(getAttractiveness)demandSample=Object.freeze({...attractiveness,...rates,ratingScore:Number.isFinite(score)?Math.max(0,Math.min(100,score)):null});
   }
   let request=0;
   if(random()<currentCarChance){request|=CAR;counts.requestedCars++}
   if(random()<currentCoachChance){request|=COACH;counts.requestedCoaches++}
   return request;
  }
  function dispatched(kind){if(kind===CAR)counts.dispatchedCars++;else{counts.dispatchedCoaches++;if(kind===STARTER){inFlight=true;blocked=false}}}
  function rejected(kind){if(kind===STARTER){if(!blocked){counts.deferredStarter++;blocked=true}}else if(kind===CAR)counts.droppedCars++;else counts.droppedCoaches++}
  function cancelled(starter){if(starter){inFlight=false;blocked=false;announced=false}}
  function unloaded(starter){counts.unloadedGroups++;if(starter&&pending){pending=false;inFlight=false;onStarterComplete()}}
  function admitted(group){counts.admittedPassengers++;if(!group.admitted){group.admitted=true;counts.admittedGroups++}}
  return {advance,dispatched,rejected,cancelled,unloaded,admitted,stats:()=>({...counts,starterPending:pending,starterInFlight:inFlight,currentCarChance,currentCoachChance,...(getAttractiveness?{demandSample}:{})})};
 }
 return {create,defaults,ratingMaximum,ratingChances,demandChances,maximumEffectiveCarChance,CAR,COACH,STARTER};
})();
if(typeof module!=='undefined')module.exports=ParkArrivalDemand;

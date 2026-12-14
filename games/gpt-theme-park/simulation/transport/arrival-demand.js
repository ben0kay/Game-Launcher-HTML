'use strict';
// Park-wide arrival request scheduler. No visitor-count input or backlog.
const ParkArrivalDemand=(()=>{
 const CAR=1,COACH=2,STARTER=4;
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 // The original 10-second request interval represented 20 park minutes.
 const defaults=Object.freeze({interval:Calendar.toSimulationSeconds(20),carChance:.20,coachChance:.03});
 function create({random=Math.random,starterPending=false,onStarterComplete=()=>{},interval=defaults.interval,carChance=defaults.carChance,coachChance=defaults.coachChance}={}){
  if(!Number.isFinite(interval)||interval<1||![carChance,coachChance].every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw Error('Invalid arrival demand settings');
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
   let request=0;
   if(random()<carChance){request|=CAR;counts.requestedCars++}
   if(random()<coachChance){request|=COACH;counts.requestedCoaches++}
   return request;
  }
  function dispatched(kind){if(kind===CAR)counts.dispatchedCars++;else{counts.dispatchedCoaches++;if(kind===STARTER){inFlight=true;blocked=false}}}
  function rejected(kind){if(kind===STARTER){if(!blocked){counts.deferredStarter++;blocked=true}}else if(kind===CAR)counts.droppedCars++;else counts.droppedCoaches++}
  function cancelled(starter){if(starter){inFlight=false;blocked=false;announced=false}}
  function unloaded(starter){counts.unloadedGroups++;if(starter&&pending){pending=false;inFlight=false;onStarterComplete()}}
  function admitted(group){counts.admittedPassengers++;if(!group.admitted){group.admitted=true;counts.admittedGroups++}}
  return {advance,dispatched,rejected,cancelled,unloaded,admitted,stats:()=>({...counts,starterPending:pending,starterInFlight:inFlight})};
 }
 return {create,defaults,CAR,COACH,STARTER};
})();
if(typeof module!=='undefined')module.exports=ParkArrivalDemand;

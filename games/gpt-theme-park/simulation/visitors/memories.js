'use strict';
// Last five significant outcomes, newest first. Observational only: never
// modifies needs, happiness, departure timing, prices or activity selection.
const ParkVisitorMemories=(()=>{
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const cooldown=Calendar.toSimulationSeconds(30),last=new WeakMap();
 const LIMIT=5,empty=Object.freeze([]);
 const types=Object.freeze({
  ride:['Enjoyed','positive'],queueAbandoned:['Left a long queue at','negative'],
  queueFull:['Queue full at','negative'],service:['Enjoyed','positive'],
  toilet:['Used','positive'],rest:['Rested on','positive'],
  carnival:['Played','positive'],carnivalWin:['Won at','positive'],
  dirtySurroundings:['Noticed','negative'],dirtyToilet:['Used a dirty','negative'],
  securityIncident:['Witnessed','negative'],securityWarning:['Received a warning for','negative'],
  securityExpulsion:['Expelled for','negative'],
  serviceUnavailable:['Could not get service','negative'],needMiss:['Unmet need','negative']
 });
 function record(guest,{kind,subject='',detail='',delta=null,thoughtId=null}={}){
  // Only live visitor records have a visit clock; shared staff needs do not.
  if(!guest||guest.role||!Number.isFinite(guest.visitTime)||!Object.hasOwn(types,kind))return false;
  const [prefix,emotion]=types[kind];
  const name=typeof subject==='string'?subject.trim().slice(0,120):'';
  const reason=typeof detail==='string'?detail.trim().slice(0,120):'';
  const entry=Object.freeze({kind,emotion,...(typeof thoughtId==='string'?{thoughtId}:{}),label:prefix+(name?' '+name:''),detail:reason,
   delta:Number.isFinite(delta)?Math.max(-100,Math.min(100,delta)):null,time:Math.max(0,guest.visitTime)});
  guest.experiences=Object.freeze([entry,...(guest.experiences??empty).slice(0,LIMIT-1)]);
  return true;
 }
 function recent(guest){return guest?.experiences??empty}
 function recordWithCooldown(guest,event){
  const previous=last.get(guest);
  if(guest.visitTime-(previous?.[event.kind]??-Infinity)<cooldown||!record(guest,event))return false;
  const times=previous??Object.create(null);
  times[event.kind]=guest.visitTime;
  if(!previous)last.set(guest,times);
  return true;
 }
 return {LIMIT,record,recordWithCooldown,recent};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorMemories;

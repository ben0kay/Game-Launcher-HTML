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
  serviceUnavailable:['Could not get service','negative'],needMiss:['Unmet need','negative'],
  tooExpensive:['Too expensive:','negative'],goodValue:['Good value:','positive'],
  entertained:['Cheered up by','positive'],entertainmentWelcome:['Welcomed by','positive'],entertainmentQueue:['Enjoyed queue entertainment from','positive']
 });
 function record(guest,{kind,subject='',detail='',delta=null,thoughtId=null,sourceId=null}={}){
  // Only live visitor records have a visit clock; shared staff needs do not.
  if(!guest||guest.role||!Number.isFinite(guest.visitTime)||!Object.hasOwn(types,kind))return false;
  const [prefix,emotion]=types[kind];
  const name=typeof subject==='string'?subject.trim().slice(0,120):'';
  const reason=typeof detail==='string'?detail.trim().slice(0,120):'';
  const entry=Object.freeze({kind,emotion,...(typeof thoughtId==='string'?{thoughtId}:{}),...(typeof sourceId==='string'?{sourceId}:{}),label:prefix+(name?' '+name:''),detail:reason,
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
 // Price feedback is observational and shares the existing memory cooldown.
 // Record the actual rejected offer or completed quoted charge, not a preview.
 const priceFeedbackRules=Object.freeze({goodValueDiscount:10,thoughtDuration:Calendar.toSimulationSeconds(4)});
 const priceStages=new Set(['wandering','headingShop','shopExit','carnivalExit']);
 function priceThought(g){
  if(!g?.priceFeedback||g.departureReason||!priceStages.has(g.stage)||g.visitTime>=g.priceFeedback.until)return null;
  if(g.toilet>=85||g.hunger>=95||g.thirst>=95||g.stamina<=15)return null;
  return g.priceFeedback.id;
 }
 function priceFeedback(g,kind,model,build,fee,tolerance,reason){
  if(kind!=='tooExpensive'&&kind!=='goodValue')return false;
  if(!g||g.role||!Number.isFinite(g.visitTime)||g.visitTime-(last.get(g)?.[kind]??-Infinity)<cooldown)return false;
  const base=model.defaultGuestPrice(build),item=model.items[build?.id];
  if(!(base>0)||!Number.isFinite(fee)||fee<0||!item||Object.hasOwn(item.service?.effects??{},'toilet'))return false;
  const adjustment=Math.round((fee/base-1)*10000)/100;
  if(kind==='goodValue'&&adjustment>(tolerance??model.priceTolerance?.(g)??0)-priceFeedbackRules.goodValueDiscount+1e-9)return false;
  const money=n=>'$'+n.toFixed(2),pct=(adjustment>0?'+':'')+adjustment+'%';
  const detail=money(fee)+' ('+pct+' vs '+money(base)+' default)'+(reason==='unaffordable'?' · Cannot afford':'');
  if(!recordWithCooldown(g,{kind,subject:item.name,detail,thoughtId:kind}))return false;
  g.priceFeedback={id:kind,until:g.visitTime+priceFeedbackRules.thoughtDuration};
  if(priceThought(g))g.thought=kind;
  return true;
 }
 const entertainmentKinds={walking:'entertained',welcome:'entertainmentWelcome',queue:'entertainmentQueue'};
 function entertainmentThought(guest){
  const feedback=guest.entertainmentFeedback;
  if(!feedback||guest.visitTime>=feedback.until||guest.departureReason||!guest.inside||guest.hidden||
    (feedback.id==='entertainmentQueue'?guest.stage!=='queue':guest.stage!=='wandering'&&!guest.stage?.startsWith('heading')))return null;
  if(guest.toilet>=85||guest.hunger>=95||guest.thirst>=95||guest.stamina<=15)return null;
  return feedback.id;
 }
 function entertainmentFeedback(guest,type,staffId,delta){
  const kind=entertainmentKinds[type];
  if(!recordWithCooldown(guest,{kind,subject:'an entertainer',delta:type==='queue'||delta<=0?null:delta,thoughtId:kind,sourceId:staffId}))return false;
  guest.entertainmentFeedback={id:kind,until:guest.visitTime+priceFeedbackRules.thoughtDuration};
  if(entertainmentThought(guest)&&!priceThought(guest))guest.thought=kind;
  return true;
 }
 return {LIMIT,types,cooldown,record,recordWithCooldown,recent,priceFeedbackRules,priceFeedback,priceThought,entertainmentFeedback,entertainmentThought};
})();
if(typeof module!=='undefined')module.exports=ParkVisitorMemories;

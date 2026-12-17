'use strict';
// Durable staff-life state and park-owned course transactions.
const ParkStaffLife=(()=>{
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const builtinCourses=Object.freeze([{"id":"mechanic_training","name":"Engineering skills","roles":["mechanic"],"minutes":120,"cost":250},{"id":"janitor_training","name":"Cleaning and hygiene","roles":["janitor"],"minutes":90,"cost":150},{"id":"scientist_training","name":"Research methods","roles":["scientist"],"minutes":150,"cost":350},{"id":"attendant_training","name":"Ride operations","roles":["ride_attendant"],"minutes":90,"cost":175}].map(c=>Object.freeze({...c,roles:Object.freeze(c.roles)})));
 const defaults=Object.freeze({
  boredomRates:Object.freeze({idle:.05,walking:.03,working:.04,training:-.1}),
  boredomThreshold:65,boredomMoodRate:.003,workMoodBonus:.25,
  retention:Object.freeze({low:25,recover:40,graceMinutes:720,warningMinutes:720,responseMinutes:1440})
 });
 const cap=value=>Math.max(0,Math.min(100,value));
 const courseId=value=>typeof value==='string'&&/^[a-z][a-z0-9_-]{0,63}$/.test(value);
 const validStars=value=>Number.isInteger(value)&&value>=1&&value<=5;
 function restore(record,raw,baseStars){
  if(Number.isFinite(raw.boredom))record.boredom=cap(raw.boredom);
  if(validStars(raw.stars)&&raw.stars>baseStars)record.stars=raw.stars;
  const course=raw.training;
  if(courseId(course?.id)&&Number.isFinite(course.minutes)&&course.minutes>=0)
   record.training={id:course.id,minutes:Math.min(100000,course.minutes)};
  const retention=raw.retention;
  if(Number.isFinite(retention?.tenure)&&Number.isFinite(retention?.lowMinutes))
   record.retention={tenure:Math.min(100000,Math.max(0,retention.tenure)),lowMinutes:Math.min(100000,Math.max(0,retention.lowMinutes))};
 }
 // Stable per employee, with no draw from the gameplay RNG or saved random state.
 function hashId(id){
  let hash=0;
  for(let i=0;i<id.length;i++)hash=Math.imul(hash,31)+id.charCodeAt(i)|0;
  return hash>>>0;
 }
 function preferences(id){
  const hash=hashId(id);
  return Object.freeze({boredomRate:.85+(hash>>>0)%31*.01,
   preferredLeisure:['quiet','social','active'][(hash>>>8)%3]});
 }
 function observeRetention(worker,minutes,policy){
  const record=worker.record;
  const state=record.retention??(record.retention={tenure:0,lowMinutes:0});
  const before=state.lowMinutes;
  const eligibleMinutes=Math.max(0,state.tenure+minutes-policy.graceMinutes)-Math.max(0,state.tenure-policy.graceMinutes);
  state.tenure=Math.min(100000,state.tenure+minutes);
  if(worker.mood<=policy.low)state.lowMinutes=Math.min(100000,state.lowMinutes+eligibleMinutes);
  else if(worker.mood>=policy.recover)state.lowMinutes=0;
  else state.lowMinutes=Math.max(0,state.lowMinutes-minutes);
  // Crossing the warning threshold always precedes a resignation request.
  if(before<policy.warningMinutes&&state.lowMinutes>=policy.warningMinutes)return 'warning';
  if(worker.mood<=policy.low&&state.lowMinutes+1e-8>=policy.warningMinutes+policy.responseMinutes)return 'resign';
  return null;
 }
 function create(park,{onQualification,settings={}}){
  const policy={...defaults,...settings,boredomRates:{...defaults.boredomRates,...settings.boredomRates},
   retention:{...defaults.retention,...settings.retention}};
  const courses=new Map();
  function registerCourse({id,name=id,roles=[],minutes,cost}){
   if(!courseId(id)||courses.has(id)||typeof name!=='string'||!name.trim()||!Array.isArray(roles)||roles.some(role=>!courseId(role))||
      !Number.isFinite(minutes)||minutes<=0||minutes>100000||!Number.isSafeInteger(cost)||cost<0)
    throw new TypeError('Invalid staff course');
   courses.set(id,Object.freeze({id,name,roles:Object.freeze(roles.slice()),minutes,cost}));
  }
  const eligible=(worker,course)=>!!course&&worker.stars<5&&(!course.roles.length||course.roles.includes(worker.roleId));
  function courseFor(worker){
   const course=courses.get(worker.record.training?.id);
   return eligible(worker,course)?course:null;
  }
  function enrol(worker,id){
   const course=courses.get(id);
   if(worker.record.training||!eligible(worker,course)||!Number.isFinite(park.cash)||park.cash<course.cost)return false;
   Finance.change(park,'training',-course.cost);
   worker.record.training={id,minutes:0};
   return true;
  }
  function advance(worker,id,minutes){
   const course=courseFor(worker);
   if(course?.id!==id)return true;
   const enrolment=worker.record.training;
   enrolment.minutes=Math.min(course.minutes,enrolment.minutes+minutes);
   if(enrolment.minutes+1e-8<course.minutes)return false;
   delete worker.record.training;
   worker.record.stars=++worker.stars;
   onQualification(worker);
   return true;
  }
  function cancel(worker){
   if(!worker.record.training)return false;
   delete worker.record.training;
   return true;
  }
  return {policy,registerCourse,enrol,cancel,advance,courseFor,courses:()=>courses.values(),course:id=>courses.get(id),eligible,
   observe:(worker,minutes)=>observeRetention(worker,minutes,policy.retention),
   retentionInfo(worker){
    const state=worker.record.retention;
    const p=policy.retention,lowMinutes=state?.lowMinutes??0;
    const warning=worker.mood<p.recover&&lowMinutes>=p.warningMinutes&&!worker.pendingDismissal;
    return {warning,lowMinutes,graceRemaining:Math.max(0,p.graceMinutes-(state?.tenure??0)),
     warningRemaining:Math.max(0,p.warningMinutes-lowMinutes),
     responseRemaining:Math.max(0,p.warningMinutes+p.responseMinutes-lowMinutes),
     low:p.low,recover:p.recover,recovering:worker.mood>p.low&&worker.mood<p.recover,
     paused:!!worker.payrollPaused||!!worker.hidden,leaving:worker.pendingDismissal==='resigned'};
   },retentionStatus(worker){
    const r=this.retentionInfo(worker);
    if(r.leaving)return 'Resigned · leaving safely';
    if(r.warning)return 'Resignation risk · '+(r.paused?'timer paused':r.recovering?'recovering':Math.ceil(r.responseRemaining)+' park min to resignation')+' · restore happiness to '+r.recover+'%';
    if(r.lowMinutes>0&&worker.mood<r.recover)return 'Low happiness · '+(r.paused?'timer paused':r.recovering?'recovering':Math.ceil(r.warningRemaining)+' park min to warning');
    return '';

   }};
 }
 return {restore,preferences,create,builtinCourses,defaults,optionalDelay:id=>(hashId(id)%64)/32};
})();
if(typeof module!=='undefined')module.exports=ParkStaffLife;

'use strict';
// Cached activity-dependent demand and park-time metering.
const ParkUtilities=(()=>{
 const resources=Object.freeze({
  electricity:Object.freeze({id:'electricity',rateKey:'electricityKw',unit:'kW'}),
  water:Object.freeze({id:'water',rateKey:'waterLitresPerHour',unit:'L/h'})
 });
 const ZERO=Object.freeze({electricityKw:0,waterLitresPerHour:0});
 const keys=Object.freeze(Object.values(resources).map(r=>r.rateKey));
 function resolveProfile(asset){
  const raw=asset?.utilities;
  if(raw===undefined)return undefined;
  const fail=()=>{throw new Error('Invalid utility profile for '+asset.id)};
  const record=value=>value&&typeof value==='object'&&!Array.isArray(value);
  const rates=(value,fields)=>{
   for(const key of fields)if(Object.hasOwn(value,key)&&!valid(value[key]))fail();
   return Object.fromEntries(fields.map(key=>[key,value[key]??0]));
  };
  const modes=['idle','active','standby'],events=['perService','perDispatch'];
  if(!record(raw)||Object.keys(raw).some(k=>![...keys,...modes,...events,'schedule'].includes(k)))fail();
  const profile=rates(raw,keys);
  for(const mode of modes){
   if(!Object.hasOwn(raw,mode))continue;
   if(!record(raw[mode])||Object.keys(raw[mode]).some(key=>!keys.includes(key)))fail();
   profile[mode]=Object.freeze(rates(raw[mode],keys));
  }
  for(const event of events){
   if(!Object.hasOwn(raw,event))continue;
   const fields=['electricityKwh','waterLitres'];
   if(!record(raw[event])||Object.keys(raw[event]).some(key=>!fields.includes(key)))fail();
   profile[event]=Object.freeze(rates(raw[event],fields));
  }
  if(Object.hasOwn(raw,'schedule')){
   if(raw.schedule!=='night')fail();
   profile.schedule=raw.schedule;
  }
  return Object.freeze(profile);
 }

 // UTIL-01D: durable aggregate meters; rates stay in the catalogue.
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const defaultTariffs=Object.freeze({electricity:.15,water:2}); // $/kWh and $/1000 L
 const ids=Object.keys(resources);
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const day=Calendar.MINUTES_PER_DAY,dawn=330,nightfall=1260;
 const isNight=minute=>minute%day<dawn||minute%day>=nightfall;
 function nightMinutes(minute){
  const time=minute%day;
  return Math.floor(minute/day)*(dawn+day-nightfall)+Math.min(dawn,time)+Math.max(0,time-nightfall);
 }
 const valid=n=>Number.isFinite(n)&&n>=0;
 const validTariff=n=>valid(n)&&n<=100;
 const emptyResource=tariff=>({tariff,consumed:0,today:0,outstanding:0});
 function initial(minutes){
  return {version:1,minute:minutes,resources:Object.fromEntries(ids.map(id=>[id,emptyResource(defaultTariffs[id])]))};
 }
 function normalize(raw,minutes){
  if(raw===undefined)return undefined;
  if(!raw||raw.version!==1||!valid(raw.minute)||raw.minute!==minutes||!raw.resources)return null;
  const out=initial(minutes);
  for(const id of ids){
   const r=raw.resources[id];
   if(!r||!validTariff(r.tariff)||!valid(r.consumed)||!valid(r.today)||r.today>r.consumed||!valid(r.outstanding))return null;
   out.resources[id]={tariff:r.tariff,consumed:r.consumed,today:r.today,outstanding:r.outstanding};
  }
  return out;
 }
 function meter(park){
  // Existing saves begin at their saved clock, with no retroactive charge.
  return park.utilityMeter??=(initial(park.minutes));
 }
 function settle(park,m,at){
  for(const id of ids){
   const r=m.resources[id];
   // Preserve fractional cents and unpaid balances. Never make cash negative.
   const due=Math.max(0,Math.floor(r.outstanding*100+1e-7));
   const affordable=Math.max(0,Math.floor(park.cash*100));
   const cents=Math.min(due,affordable,Number.MAX_SAFE_INTEGER);
   if(cents&&Finance.tryExpense(park,id,cents/100,at))r.outstanding=Math.max(0,r.outstanding-cents/100);
   r.today=0;
  }
 }
 function add(m,e,w){
  const a=m.resources.electricity,b=m.resources.water;
  a.consumed+=e;a.today+=e;a.outstanding+=e*a.tariff;
  b.consumed+=w;b.today+=w;b.outstanding+=w*b.tariff/1000;
 }
 function advance(park,base,night,to){
  const m=meter(park);
  if(!valid(to)||to<m.minute)throw new RangeError('Utility clock moved backwards');
  while(m.minute<to){
   const boundary=(Math.floor(m.minute/day)+1)*day,end=Math.min(boundary,to);
   const hours=(end-m.minute)/60;
   const darkHours=night.count?(nightMinutes(end)-nightMinutes(m.minute))/60:0;
   add(m,base.electricityKw*hours+night.electricityKw*darkHours,
    base.waterLitresPerHour*hours+night.waterLitresPerHour*darkHours);
   m.minute=end;
   if(end===boundary)settle(park,m,end);
  }
 }
 const consumes=p=>p?.electricityKw>0||p?.waterLitresPerHour>0;
 const hasProfile=p=>consumes(p)||consumes(p.idle)||consumes(p.active)||consumes(p.standby)||p.perService||p.perDispatch;
 const bucket=()=>({...ZERO,count:0});
 function create({items,available,constructing=()=>false}){
  let owner=null,activity=new WeakSet(),base=bucket(),night=bucket(),dark=false,current;
  const consumers=new Map();
  // End-of-slice events must not advance the meter ahead of park.minutes.
  const pending=[],pendingActive=new Map();
  const profileFor=id=>items[id]?.utilities??ZERO;
  const minute=()=>owner?.minutes??720;
  function rateFor(b,p){
   if(constructing(b))return ZERO;
   if(activity.has(b)&&p.active)return p.active;
   if(!available(b))return p.standby??ZERO;
   return p.idle??p;
  }
  function demandFor(b){
   if(!b)return ZERO;
   const p=profileFor(b.id);
   return p.schedule==='night'&&!isNight(minute())?ZERO:rateFor(b,p);
  }
  function publish(at){
   dark=isNight(at);
   current=Object.freeze({
    electricityKw:base.electricityKw+(dark?night.electricityKw:0),
    waterLitresPerHour:base.waterLitresPerHour+(dark?night.waterLitresPerHour:0),
    consumers:consumers.size,activeConsumers:base.count+(dark?night.count:0)
   });
   return current;
  }
  function bind(park){owner=park;meter(park);consumers.clear();pending.length=0;pendingActive.clear();activity=new WeakSet();base=bucket();night=bucket();publish(minute());}
  function tick(at=minute()){
   if(owner){
    if(!valid(at)||at>owner.minutes||at<meter(owner).minute)throw new RangeError('Invalid utility clock');
    let i=0;
    while(i<pending.length&&pending[i].at<=at){
     const event=pending[i++];
     advance(owner,base,night,event.at);
     if(event.amount)add(meter(owner),event.amount.electricityKwh,event.amount.waterLitres);
     else applyActive(event.b,event.active,event.at);
    }
    if(i===pending.length){if(i){pending.length=0;pendingActive.clear();}}
    else if(i)pending.splice(0,i);
    advance(owner,base,night,at);
   }
   if(dark!==isNight(at))publish(at);
  }
  function defer(event){
   if(!valid(event.at)||event.at<meter(owner).minute||
    pending.length&&event.at<pending[pending.length-1].at)throw new RangeError('Invalid utility event time');
   pending.push(event);
  }
  function setTariff(id,value){if(!owner||!Object.hasOwn(resources,id)||!validTariff(value))return false;tick();owner.utilityMeter.resources[id].tariff=value;return true;}
  function billingSnapshot(){if(!owner)return null;const m=meter(owner);return {resources:Object.fromEntries(ids.map(id=>[id,{...m.resources[id]}]))};}
  function sync(builds){
   tick();consumers.clear();
   for(const b of builds)if(hasProfile(profileFor(b.id)))consumers.set(b,ZERO);
   return sample();
  }
  function adjust(b,old,rate){
   const totals=profileFor(b.id).schedule==='night'?night:base;
   totals.electricityKw=Math.max(0,totals.electricityKw+rate.electricityKw-old.electricityKw);
   totals.waterLitresPerHour=Math.max(0,totals.waterLitresPerHour+rate.waterLitresPerHour-old.waterLitresPerHour);
   totals.count+=Number(consumes(rate))-Number(consumes(old));
   if(!totals.count)totals.electricityKw=totals.waterLitresPerHour=0;
   consumers.set(b,rate);
  }
  function sample(){
   tick();base=bucket();night=bucket();
   for(const b of consumers.keys())adjust(b,ZERO,rateFor(b,profileFor(b.id)));
   return publish(minute());
  }
  function applyActive(b,active,at){
   if(active)activity.add(b);else activity.delete(b);
   const old=consumers.get(b);
   if(old){adjust(b,old,rateFor(b,profileFor(b.id)));publish(at);}
  }
  function setActive(b,active,at=minute()){
   if(!profileFor(b.id).active)return;
   // Suppress repeated unchanged state on the existing ride tick.
   if((pendingActive.get(b)??activity.has(b))===active)return;
   if(owner&&at>owner.minutes){defer({b,active,at});pendingActive.set(b,active);return;}
   tick(at);applyActive(b,active,at);
  }
  function record(b,event,at=minute()){
   if(event!=='perService'&&event!=='perDispatch')return;
   const amount=profileFor(b.id)[event];
   if(!owner||!amount||!consumers.has(b))return;
   if(at>owner.minutes){defer({amount,at});return;}
   tick(at);add(meter(owner),amount.electricityKwh,amount.waterLitres);
  }
  publish(minute());
  return Object.freeze({resources,profileFor,demandFor,sync,sample,snapshot:()=>current,bind,tick,setTariff,billingSnapshot,setActive,record});
 }
 return Object.freeze({resources,resolveProfile,create,normalize,defaultTariffs});
})();
if(typeof module!=='undefined')module.exports=ParkUtilities;

'use strict';
// UTIL-01A/D: cached baseline demand and park-time metering.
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
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!keys.includes(k)))fail();
  for(const key of keys)if(Object.hasOwn(raw,key)&&(!Number.isFinite(raw[key])||raw[key]<0))fail();
  return Object.freeze({electricityKw:raw.electricityKw??0,waterLitresPerHour:raw.waterLitresPerHour??0});
 }

 // UTIL-01D: durable aggregate meters; rates stay in the catalogue.
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const defaultTariffs=Object.freeze({electricity:.15,water:2}); // $/kWh and $/1000 L
 const ids=Object.keys(resources);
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
 function accrue(m,demand,minutes){
  if(!(minutes>0))return;
  const e=demand.electricityKw*minutes/60,w=demand.waterLitresPerHour*minutes/60;
  const a=m.resources.electricity,b=m.resources.water;
  a.consumed+=e;a.today+=e;a.outstanding+=e*a.tariff;
  b.consumed+=w;b.today+=w;b.outstanding+=w*b.tariff/1000;
 }
 function advance(park,demand){
  const m=meter(park),to=park.minutes;
  if(!valid(to)||to<m.minute)throw new RangeError('Utility clock moved backwards');
  if(to===m.minute)return;
  const day=(typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js')).MINUTES_PER_DAY;
  let boundary=(Math.floor(m.minute/day)+1)*day;
  while(boundary<=to){
   accrue(m,demand,boundary-m.minute);m.minute=boundary;
   settle(park,m,boundary);boundary+=day;
  }
  accrue(m,demand,to-m.minute);m.minute=to;
 }
 const consumes=p=>p.electricityKw>0||p.waterLitresPerHour>0;
 function create({items,available}){
  let owner=null,consumers=[],current=Object.freeze({...ZERO,consumers:0,activeConsumers:0});
  const profileFor=id=>items[id]?.utilities??ZERO;
  function demandFor(b){
   if(!b)return ZERO;
   const p=profileFor(b.id);
   return consumes(p)&&available(b)?p:ZERO;
  }
  // Existing placement/network refresh owns membership; no independent timer.
  function bind(park){owner=park;meter(park);consumers=[];current=Object.freeze({...ZERO,consumers:0,activeConsumers:0});}
  function tick(){if(owner)advance(owner,current);}
  function setTariff(id,value){if(!owner||!Object.hasOwn(resources,id)||!validTariff(value))return false;tick();owner.utilityMeter.resources[id].tariff=value;return true;}
  function billingSnapshot(){if(!owner)return null;const m=meter(owner);return {resources:Object.fromEntries(ids.map(id=>[id,{...m.resources[id]}]))};}
  function sync(builds){
   tick();
   consumers=builds.filter(b=>consumes(profileFor(b.id)));
   return sample();
  }
  // Existing coarse statistics cadence; only consumers are visited.
  function sample(){
   tick();
   let electricityKw=0,waterLitresPerHour=0,activeConsumers=0;
   for(const b of consumers){
    const demand=demandFor(b);
    if(demand===ZERO)continue;
    electricityKw+=demand.electricityKw;waterLitresPerHour+=demand.waterLitresPerHour;activeConsumers++;
   }
   current=Object.freeze({electricityKw,waterLitresPerHour,consumers:consumers.length,activeConsumers});
   return current;
  }
  return Object.freeze({resources,profileFor,demandFor,sync,sample,snapshot:()=>current,bind,tick,setTariff,billingSnapshot});
 }
 return Object.freeze({resources,resolveProfile,create,normalize,defaultTariffs});
})();
if(typeof module!=='undefined')module.exports=ParkUtilities;

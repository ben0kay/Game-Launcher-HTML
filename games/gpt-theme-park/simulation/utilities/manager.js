'use strict';
// UTIL-01A: instantaneous baseline demand, not metering or billing.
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
 const consumes=p=>p.electricityKw>0||p.waterLitresPerHour>0;
 function create({items,available}){
  let consumers=[],current=Object.freeze({...ZERO,consumers:0,activeConsumers:0});
  const profileFor=id=>items[id]?.utilities??ZERO;
  function demandFor(b){
   if(!b)return ZERO;
   const p=profileFor(b.id);
   return consumes(p)&&available(b)?p:ZERO;
  }
  // Existing placement/network refresh owns membership; no independent timer.
  function sync(builds){
   consumers=builds.filter(b=>consumes(profileFor(b.id)));
   return sample();
  }
  // Existing coarse statistics cadence; only consumers are visited.
  function sample(){
   let electricityKw=0,waterLitresPerHour=0,activeConsumers=0;
   for(const b of consumers){
    const demand=demandFor(b);
    if(demand===ZERO)continue;
    electricityKw+=demand.electricityKw;waterLitresPerHour+=demand.waterLitresPerHour;activeConsumers++;
   }
   current=Object.freeze({electricityKw,waterLitresPerHour,consumers:consumers.length,activeConsumers});
   return current;
  }
  return Object.freeze({resources,profileFor,demandFor,sync,sample,snapshot:()=>current});
 }
 return Object.freeze({resources,resolveProfile,create});
})();
if(typeof module!=='undefined')module.exports=ParkUtilities;

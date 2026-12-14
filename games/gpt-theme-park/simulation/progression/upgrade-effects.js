'use strict';

// Shared registered stat/capability contracts, composition and runtime queries.
const ParkUpgradeEffects=(()=>{
 const maintained=a=>a?.capabilities?.maintenance==='condition';
 const mechanical=a=>maintained(a)&&!!(a.ride||a.carnival);
 const ride=a=>!!a?.ride&&a.ride.operational!==false;
 const service=a=>Number.isFinite(a?.service?.seconds)&&a.service.seconds>0;
 const multiplier=(supports,min,max)=>Object.freeze({supports,min,max});
 const stats=Object.freeze({
  conditionDecayMultiplier:multiplier(maintained,.1,4),
  breakdownRiskMultiplier:multiplier(mechanical,.1,4),
  boardingSpeedMultiplier:multiplier(ride,.25,4),
  serviceSpeedMultiplier:multiplier(service,.25,4),
  staffWelfareCapacityMultiplier:multiplier(a=>!!a?.staffWelfare,.25,4),
  staffLeisureReliefMultiplier:multiplier(a=>!!a?.staffWelfare?.leisure,.25,4),
  staffLeisureMoodMultiplier:multiplier(a=>!!a?.staffWelfare?.leisure,.25,4)
 });
 const capabilities=Object.freeze({
  'ride.dispatch_when_queue_empty':a=>ride(a)&&!a.ride.wheel&&!a.ride.walkUp
 });
 const defaults=Object.freeze(Object.fromEntries(Object.keys(stats).map(k=>[k,1])));
 const none=Object.freeze({stats:defaults,capabilities:Object.freeze([]),visuals:Object.freeze([]),installed:Object.freeze([])});
 function validate(entry,items){
  for(const [key,value] of Object.entries(entry.effects.stats)){
   if(!Object.hasOwn(stats,key))throw Error('Upgrade '+entry.id+': Unknown stat effect '+key);
   const def=stats[key];
   if(!Number.isFinite(value)||value<def.min||value>def.max)throw Error('Upgrade '+entry.id+': Stat effect out of range '+key);
   if(entry.compatibleAssets.some(id=>!def.supports(items[id])))throw Error('Upgrade '+entry.id+': Stat effect incompatible with asset '+key);
  }
  for(const key of entry.effects.capabilities){
   if(!Object.hasOwn(capabilities,key))throw Error('Upgrade '+entry.id+': Unknown capability effect '+key);
   if(entry.compatibleAssets.some(id=>!capabilities[key](items[id])))throw Error('Upgrade '+entry.id+': Capability effect incompatible with asset '+key);
  }
 }
 function create(registry,linkedFactors=()=>null){
  const cache=new WeakMap();
  const same=(a,b)=>a.length===b.length&&a.every((id,i)=>id===b[i]);
  function compose(assetId,ids){
   if(!registry.all.length||!Array.isArray(ids)||!ids.length)return none;
   const active=new Map();
   for(const id of new Set(ids)){
    if(typeof id!=='string')continue;
    const entry=registry.get(id);
    if(entry?.compatibleAssets.includes(assetId))active.set(id,entry);
   }
   // Contradictory alternatives cancel rather than depending on save order.
   const groups=new Map();
   for(const e of active.values())if(e.exclusiveGroup){
    if(!groups.has(e.exclusiveGroup))groups.set(e.exclusiveGroup,[]);
    groups.get(e.exclusiveGroup).push(e.id);
   }
   for(const ids of groups.values())if(ids.length>1)for(const id of ids)active.delete(id);
   let changed;
   do{
    changed=false;
    for(const [id,e] of active)if(e.requiresInstalled.some(p=>!active.has(p))){active.delete(id);changed=true;}
   }while(changed);
   if(!active.size)return none;
   const installed=[...active.keys()].sort(),values={...defaults},grants=new Set(),visuals=new Set();
   // Stable ID order; log-space multiplication prevents overflow before clamping.
   const logs=Object.fromEntries(Object.keys(stats).map(k=>[k,0]));
   const counts=Object.fromEntries(Object.keys(stats).map(k=>[k,0]));
   for(const id of installed){
    const e=active.get(id);
    for(const [key,value] of Object.entries(e.effects.stats)){
     logs[key]+=Math.log(value);counts[key]++;
     if(counts[key]===1)values[key]=value;
    }
    for(const key of e.effects.capabilities)grants.add(key);
    for(const key of e.effects.visuals)visuals.add(key);
   }
   for(const [key,def] of Object.entries(stats))if(counts[key]>1)
    values[key]=Math.max(def.min,Math.min(def.max,Math.exp(logs[key])));
   return Object.freeze({stats:Object.freeze(values),capabilities:Object.freeze([...grants].sort()),visuals:Object.freeze([...visuals].sort()),installed:Object.freeze(installed)});
  }
  function resolve(build){
   // Unmodified buildings and the empty live catalogue allocate nothing here.
   if(!registry.all.length||!build||typeof build!=='object'||!Array.isArray(build.installedUpgrades)||!build.installedUpgrades.length)return none;
   const ids=build.installedUpgrades,previous=cache.get(build);
   if(previous?.assetId===build.id&&same(previous.ids,ids))return previous.value;
   const value=compose(build.id,ids);
   cache.set(build,{assetId:build.id,ids:[...ids],value});
   return value;
  }
  function factor(build,key){
   if(!Object.hasOwn(stats,key))throw Error('Unknown stat effect '+key);
   const value=resolve(build).stats[key],linked=linkedFactors(build)?.[key];
   return linked===undefined?value:Math.max(stats[key].min,Math.min(stats[key].max,value*linked));
  }
  function hasCapability(build,key){
   if(!Object.hasOwn(capabilities,key))throw Error('Unknown capability effect '+key);
   return resolve(build).capabilities.includes(key);
  }
  // Preview does not mutate; caller checks eligibility.
  function preview(build,id){return compose(build?.id,[...(Array.isArray(build?.installedUpgrades)?build.installedUpgrades:[]),id]);}
  return Object.freeze({resolve,factor,hasCapability,preview});
 }
 return Object.freeze({create,validate,stats,capabilities});
})();
if(typeof module!=='undefined')module.exports=ParkUpgradeEffects;

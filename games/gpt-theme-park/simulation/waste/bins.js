'use strict';
// LITTER-02A: one state owner (the placed building), one derived access index.
// No visitor search, timers, worker claims, route fields or rendering here.
const ParkWasteBins=(()=>{
 const defaults=Object.freeze({capacity:100,emptyingThreshold:1});
 const tagged=item=>item?.tags?.includes('waste-disposal')===true;
 function resolveDefinition(item){
  const raw=item.wasteDisposal;
  if(!tagged(item)){
   if(raw!==undefined)throw new Error('Waste disposal metadata requires waste-disposal tag: '+item.id);
   return undefined;
  }
  if(raw===undefined)return defaults;
  if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).some(k=>!['capacity','emptyingThreshold'].includes(k)))throw new Error('Invalid waste disposal definition: '+item.id);
  const capacity=raw.capacity??defaults.capacity,emptyingThreshold=raw.emptyingThreshold??defaults.emptyingThreshold;
  if(!Number.isSafeInteger(capacity)||capacity<1||!Number.isFinite(emptyingThreshold)||emptyingThreshold<=0||emptyingThreshold>1)
   throw new Error('Invalid waste disposal capacity or threshold: '+item.id);
  return Object.freeze({capacity,emptyingThreshold});
 }
 function fill(build,def){
  const value=build?.wasteFill;
  return def&&Number.isSafeInteger(value)?Math.max(0,Math.min(def.capacity,value)):0;
 }
 // Zero is the legacy/default representation. Only declared disposal assets
 // may retain this optional field through normalization or relocation.
 function copyFill(build,source,def){
  const amount=fill(source,def);
  if(amount>0)build.wasteFill=amount;else delete build.wasteFill;
 }
 const empty=Object.freeze([]);
 function create(model){
  let sites=new Map(),byAccess=new Map();
  function sync(builds,network){
   const next=new Map(),index=new Map();
   for(const build of builds){
    const def=model.items[build.id]?.wasteDisposal;
    if(!def)continue;
    const f=model.footprint(build.id,build.x,build.z,build.rot??0),access=[];
    const add=(x,z)=>{
     if(!model.inside(x,z))return;
     const key=model.tileKey({x,z});
     if(network.paths.has(key)&&network.distance[key]>=0)access.push(key);
    };
    // Rotation affects the footprint, not which cardinal perimeter is usable.
    for(let x=f.x;x<f.x+f.w;x++){add(x,f.z-1);add(x,f.z+f.h);}
    for(let z=f.z;z<f.z+f.h;z++){add(f.x-1,z);add(f.x+f.w,z);}
    access.sort((a,b)=>a-b);
    const old=sites.get(build);
    const site=old&&old.access.length===access.length&&old.access.every((k,i)=>k===access[i])?old:Object.freeze({build,def,access:Object.freeze(access)});
    next.set(build,site);
    for(const key of site.access){
     let list=index.get(key);if(!list)index.set(key,list=[]);
     list.push(site);
    }
   }
   for(const [key,list] of index){
    list.sort((a,b)=>a.build.z-b.build.z||a.build.x-b.build.x);
    const old=byAccess.get(key);
    index.set(key,old&&old.length===list.length&&old.every((site,i)=>site===list[i])?old:Object.freeze(list));
   }
   sites=next;byAccess=index;
  }
  const siteFor=build=>sites.get(build)??null;
  const at=key=>byAccess.get(key)??empty;
  const available=site=>!!site&&sites.get(site.build)===site&&model.operationalAvailable(site.build,site.access.length>0);
  function inspect(build){
   const site=siteFor(build);if(!site)return null;
   const amount=fill(build,site.def),capacity=site.def.capacity;
   return Object.freeze({fill:amount,capacity,remaining:capacity-amount,full:amount===capacity,
    due:amount>=Math.ceil(capacity*site.def.emptyingThreshold),available:available(site),access:site.access});
  }
  // The future activity calls this only at its actual access node, and consumes
  // its own obligation once on 'accepted'. No capacity is reserved in advance.
  function tryDeposit(site,key,amount){
   if(!Number.isSafeInteger(amount)||amount<1)return 'invalid';
   if(!available(site)||!site.access.includes(key))return 'unavailable';
   const current=fill(site.build,site.def);
   if(amount>site.def.capacity-current)return 'full';
   site.build.wasteFill=current+amount;
   return 'accepted';
  }
  return Object.freeze({sync,siteFor,at,available,inspect,tryDeposit});
 }
 return Object.freeze({resolveDefinition,copyFill,create});
})();
if(typeof module!=='undefined')module.exports=ParkWasteBins;

'use strict';

const ParkTransportInfrastructure=(()=>{
 const EMPTY=Object.freeze([]);
 function create(map,finance,construction){
  // Merge vacant scanner slots into the existing shared ownership registry.
  const scanners=(map.securityPlazas??[]).flatMap(p=>p.slots.filter(slot=>!slot.installed));
  const sites=scanners.length?Object.freeze([...map.transportSites,...scanners]):map.transportSites;
  const byId=new Map(sites.map(site=>[site.id,site]));
  const bridges=new Map();
  for(const bridge of map.pedestrianBridges){
   bridges.set(bridge.parkingSiteId,bridge);
   byId.set(bridge.id,bridge);
  }
  const geometry=new Map();
  for(const site of byId.values()){
   const bridge=bridges.get(site.id);
   geometry.set(site.id,Object.freeze([site.footprint,...(site.approach?[site.approach]:[]),...(bridge?[bridge.footprint]:[])]));
  }
  const cache=new WeakMap();
  const owner=site=>site.parkingSiteId??site.id;
  const siteFor=id=>byId.get(id)??null;
  const footprints=id=>geometry.get(id)??EMPTY;
  const contains=(f,x,z)=>x>=f.minX&&x<f.maxX&&z>=f.minZ&&z<f.maxZ;
  function siteAt(x,z){
   // Prefer the principal parcel at shared bridge landings.
   for(const site of sites)if(contains(site.footprint,x,z))return site;
   for(const site of byId.values()){
    if(site.parkingSiteId&&contains(site.footprint,x,z)||site.approach&&contains(site.approach,x,z))return site;
   }
   return null;
  }
  function runtime(park){
   let current=cache.get(park);
   if(!current){
    const records=new Map(),pending=new Set();
    for(const row of park.transportSites??EMPTY){
     records.set(row.id,row);
     if(Number.isFinite(row.completesAt))pending.add(row);
    }
    current={records,pending,completed:null,constructing:null,nextFinish:Infinity};
    for(const row of pending)current.nextFinish=Math.min(current.nextFinish,row.completesAt);
    cache.set(park,current);
   }
   return current;
  }
  function status(park,id){
   const site=siteFor(id);
   if(!site)return null;
   const row=runtime(park).records.get(owner(site));
   if(!row)return {state:'unpurchased',progress:0,remaining:0};
   if(!Number.isFinite(row.completesAt))return {state:'completed',progress:1,remaining:0};
   const remaining=construction.remainingTime(row,park.minutes);
   return {state:'under-construction',progress:1-remaining/(row.completesAt-row.startedAt),remaining};
  }
  function quote(park,id){
   const site=siteFor(id);
   if(!site)return {ok:false,reason:'unknown-site'};
   const linkedTo=site.parkingSiteId??null;
   const price=siteFor(owner(site)).price,affordable=Number.isFinite(park.cash)&&park.cash>=price;
   const records=runtime(park).records;
   let reason=null;
   if(linkedTo)reason='linked-site';
   else if(records.has(id))reason='already-owned';
   else if(site.requires.some(required=>!records.has(required)||Number.isFinite(records.get(required).completesAt)))reason='dependency';
   else if(!affordable)reason='insufficient-funds';
   return {ok:reason===null,reason,site,price,affordable,linkedTo};
  }
  function purchase(park,id){
   const result=quote(park,id);
   if(!result.ok)return result;
   const startedAt=park.minutes,completesAt=startedAt+result.site.constructionMinutes;
   if(!Number.isFinite(startedAt)||startedAt<0||!Number.isFinite(completesAt)||completesAt<=startedAt)
    return {...result,ok:false,reason:'invalid-construction-time'};
   if(!finance.tryExpense(park,'construction',result.price))return {...result,ok:false,reason:'payment-failed'};
   const row={id,startedAt,completesAt},current=runtime(park);
   (park.transportSites??=[]).push(row);
   current.records.set(id,row);
   current.pending.add(row);
   current.constructing=null;
   current.nextFinish=Math.min(current.nextFinish,completesAt);
   return result;
  }
  function finishConstruction(park){
   const current=cache.get(park)??(park.transportSites?runtime(park):null);
   if(!current||park.minutes<current.nextFinish||!current.pending.size)return false;
   let changed=false;
   current.nextFinish=Infinity;
   for(const row of current.pending){
    if(construction.finishDeadline(row,park.minutes)){
     delete row.startedAt;
     current.pending.delete(row);
     changed=true;
    }else current.nextFinish=Math.min(current.nextFinish,row.completesAt);
   }
   if(changed)current.completed=current.constructing=null;
   return changed;
  }
  // Identity acts as the static art revision. Starting work and advancing time
  // leave it unchanged. The same list feeds colour and shadow builders.
  function completedAssets(park){
   if(!park?.transportSites)return EMPTY;
   const current=runtime(park);
   if(!current.completed){
    const built=[];
    for(const site of sites){
     const row=current.records.get(site.id);
     if(!row||Number.isFinite(row.completesAt))continue;
     built.push(site);
     const bridge=bridges.get(site.id);
     if(bridge)built.push(bridge);
    }
    current.completed=built.length?Object.freeze(built):EMPTY;
   }
   return current.completed;
  }
  // Stable transient active descriptors, including linked bridges.
  function constructingAssets(park){
   if(!park?.transportSites)return EMPTY;
   const current=runtime(park);
   if(!current.constructing){
    const active=[];
    for(const row of current.pending){
     const site=siteFor(row.id);active.push(site);
     const bridge=bridges.get(row.id);if(bridge)active.push(bridge);
    }
    current.constructing=active.length?Object.freeze(active):EMPTY;
   }
   return current.constructing;
  }
  function restore(raw,minutes){
   if(raw===undefined)return undefined;
   if(!Array.isArray(raw)||raw.length>sites.length)return null;
   const rows=[],seen=new Map();
   for(const row of raw){
    const site=siteFor(row?.id);
    if(!site||site.parkingSiteId||seen.has(site.id))return null;
    const copy={id:site.id};
    if(row.startedAt!==undefined||row.completesAt!==undefined){
     if(!Number.isFinite(row.startedAt)||!Number.isFinite(row.completesAt)||
      row.startedAt<0||row.startedAt>minutes||row.completesAt<=row.startedAt)return null;
     if(row.completesAt>minutes){
      copy.startedAt=row.startedAt;
      copy.completesAt=row.completesAt;
     }
    }
    seen.set(site.id,copy);
    rows.push(copy);
   }
   for(const row of rows){
    if(siteFor(row.id).requires.some(id=>!seen.has(id)||seen.get(id).completesAt!==undefined))return null;
   }
   return rows.length?rows:undefined;
  }
  return {sites,siteFor,siteAt,footprints,status,quote,purchase,finishConstruction,completedAssets,constructingAssets,restore};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkTransportInfrastructure;

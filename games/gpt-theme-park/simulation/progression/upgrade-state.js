'use strict';

// Per-building upgrade persistence and read-only installation eligibility.
// RES-08 owns the paid transaction, safe closure and actual mechanic work.
const ParkUpgradeState=(()=>{
 const owns=(progress,id)=>progress?.completedResearch?.includes(id)&&progress?.acquiredBlueprints?.includes(id);
 const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
 function create(registry,effects,blueprintAvailability,constructing){
  function validated(assetId,source,progress){
   const raw=source?.installedUpgrades,work=source?.upgradeWork;
   if(raw===undefined&&work===undefined)return {};
   if(raw!==undefined&&!Array.isArray(raw))return null;
   const unique=new Set();
   for(const id of raw??[]){
    if(typeof id!=='string'||!registry.get(id))return null;
    unique.add(id);
   }
   const ids=[...unique].sort();
   const resolved=effects.resolve({id:assetId,installedUpgrades:ids}).installed;
   if(resolved.length!==ids.length||ids.some(id=>!owns(progress,registry.get(id)?.blueprint)))return null;
   const result=ids.length?{installedUpgrades:[...ids]}:{};
   if(work!==undefined){
    if(!record(work)||Object.keys(work).some(k=>!['id','paidCost','duration','elapsed'].includes(k))||
       typeof work.id!=='string'||!Number.isSafeInteger(work.paidCost)||work.paidCost<0||
       !Number.isFinite(work.duration)||work.duration<=0||!Number.isFinite(work.elapsed)||work.elapsed<0||work.elapsed>work.duration)
     return null;
    if(!registry.status(assetId,work.id,progress,ids).available)return null;
    // Keep paid cost and original duration even after catalogue balance changes.
    result.upgradeWork={id:work.id,paidCost:work.paidCost,duration:work.duration,elapsed:work.elapsed};
   }
   return result;
  }
  function copy(target,source,progress){
   const data=validated(target.id,source,progress);
   if(!data)return false;
   delete target.installedUpgrades;delete target.upgradeWork;Object.assign(target,data);
   return true;
  }
  function status(park,b,id){
   const d=registry.get(id);
   if(!d||!d.compatibleAssets.includes(b?.id))return {state:'incompatible',available:false};
   const p=park?.progression;
   if(!p?.completedResearch?.includes(d.blueprint))return {state:'undiscovered',available:false};
   const installed=effects.resolve(b).installed;
   const eligibility=registry.status(b.id,id,p,installed);
   if(eligibility.reason==='installed')return {state:'installed',available:false};
   if(b.upgradeWork?.id===id&&eligibility.available)return {state:'installing',available:false};
   if(!eligibility.available)return {state:eligibility.reason==='blueprint'?'discovered':'blocked',available:false,reason:eligibility.reason,missing:eligibility.missing,unmet:eligibility.unmet};
   if(constructing(b))return {state:'blocked',available:false,reason:'construction'};
   if(b.upgradeWork)return {state:'blocked',available:false,reason:'active-work'};
   if(!Number.isFinite(park?.cash)||park.cash<d.installation.cost)return {state:'blocked',available:false,reason:'cash'};
   return {state:'available',available:true};
  }
  function rows(park,b){
   const entries=registry.forAsset(b?.id);
   if(!entries.length)return [];
   const result=[],current=effects.resolve(b);
   let hidden=false;
   for(const d of entries){
    const s=status(park,b,d.id);
    if(s.state==='undiscovered'){hidden=true;continue;}
    const purchase=blueprintAvailability(park,d.blueprint);
    const preview=s.state==='installed'?current:effects.preview(b,d.id);
    // A blocked dependency/exclusive choice cannot be previewed as installed.
    const proposed=preview.installed.includes(d.id)?preview:null;
    result.push({...s,id:d.id,name:d.name,description:d.description,blueprint:d.blueprint,
     blueprintFee:purchase.fee,acquired:purchase.acquired,installationCost:d.installation.cost,
     duration:s.state==='installing'?b.upgradeWork.duration:d.installation.duration,
     paidCost:s.state==='installing'?b.upgradeWork.paidCost:null,
     progress:s.state==='installing'?Math.min(100,Math.floor(b.upgradeWork.elapsed/b.upgradeWork.duration*100)):null,
     stats:Object.keys(d.effects.stats).map(key=>({key,current:current.stats[key],proposed:proposed?.stats[key]??null})),
     addsCapability:d.effects.capabilities.length>0,addsVisual:d.effects.visuals.length>0});
   }
   // One anonymous entry, never an ID, name, price, effect or hidden design count.
   if(hidden)result.push({state:'undiscovered',available:false});
   return result;
  }
  return Object.freeze({validated,copy,status,rows});
 }
 return Object.freeze({create});
})();
if(typeof module!=='undefined')module.exports=ParkUpgradeState;

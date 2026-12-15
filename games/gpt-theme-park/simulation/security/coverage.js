'use strict';
const ParkSecurityCoverage=(()=>{
 const guardCategory='guards';
 function onDuty(worker){
  return worker.roleId==='security'&&!worker.hidden&&!worker.payrollPaused&&!worker.pendingDismissal&&
   !worker.rest&&worker.node!==null;
 }
 const Dynamic=typeof ParkDynamicInfluence!=='undefined'?ParkDynamicInfluence:require('../influence/dynamic.js');
 const Definitions=typeof ParkSecurityDefinitions!=='undefined'?ParkSecurityDefinitions:require('./definitions.js');
 function create(model,policy,{isOpen,influence=Dynamic.create(model,{isOpen})}={}){
  const categories=new Map();
  const channels=Definitions.guardInfluence(policy);
  const profile=influence.registerStaffRole('security',{eligible:onDuty,channels});
  const deterrence=profile.effects.get('security-deterrence');
  const visualBands=Object.freeze(channels['security-deterrence'].bands.map(b=>Object.freeze({radius:b.radius,strength:b.strength})));
  function guardView(worker,out){
   if(worker?.roleId!=='security'){out.active=false;return out;}
   return influence.staffCoverage(worker,'security-deterrence',out);
  }
  const detection=profile.effects.get('security-detection');
  const legacyIds=new WeakMap();
  let serial=0;
  function updateGuard(worker){
   if(worker.roleId!=='security')return;
   let id=worker.id??legacyIds.get(worker);
   if(id===undefined){id='legacy-guard:'+ ++serial;legacyIds.set(worker,id);}
   influence.updateStaff(worker,id);
  }
  function removeGuard(worker){influence.removeStaff(worker,worker.id??legacyIds.get(worker));}
  function guardCoverage(x,z,out){
   const nearest=influence.nearestDistanceSquared(profile,x,z);
   out.detection=nearest<=detection.limit;
   out.deterrence=deterrence.valueAt(nearest);
  }
  function registerCategory({id,query,operational=()=>true,capacity=()=>Infinity}){
   if(!/^[a-z][a-z0-9-]*$/.test(id??'')||categories.has(id)||
    [query,operational,capacity].some(fn=>typeof fn!=='function'))throw new TypeError('Invalid coverage category: '+id);
   categories.set(id,{query,operational,capacity});
  }
  registerCategory({id:guardCategory,query:guardCoverage});
  const result={detection:false,deterrence:0};
  function read(tile,detail=false){
   let remaining=1,detected=false;
   const channels=detail?{}:null;
   if(model.MAP.validKey(tile)){
    const {x,z}=model.tilePosition(tile);
    for(const [id,source] of categories){
     result.detection=false;
     result.deterrence=0;
     const capacity=source.operational()?source.capacity():0;
     if(capacity>0)source.query(x,z,result,capacity);
     const deterrence=Number.isFinite(result.deterrence)?Math.max(0,Math.min(1,result.deterrence)):0;
     remaining*=1-deterrence;
     detected||=result.detection===true;
     if(channels)channels[id]=Object.freeze({detection:result.detection===true,deterrence});
    }
   }
   return detail?Object.freeze({detected,deterrence:1-remaining,channels:Object.freeze(channels)}):remaining;
  }
  return {influence,visualBands,guardView,registerCategory,updateGuard,removeGuard,multiplier:read,query:tile=>read(tile,true)};
 }
 return {create,onDuty};
})();
if(typeof module!=='undefined')module.exports=ParkSecurityCoverage;

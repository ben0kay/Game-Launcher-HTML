'use strict';

const ParkStaffJobs=(()=>{
 // A requested public-path job may opt into a bounded approach-only pace.
 const approachPaceMultiplier=provider=>provider?.requested?.approachPaceMultiplier??1;
 function create(roles,definitions){
  const providers=new Map();
  for(const definition of definitions){
   const {id,label,roleIds,priority=0,sites,target,sync,eligible,localAt,localKey,welfarePolicy,requested,requests}=definition;
   if(typeof id!=='string'||!/^[a-z][a-z0-9-]*$/.test(id)||providers.has(id))
    throw new Error('Invalid or duplicate staff job provider: '+id);
   if(typeof label!=='string'||!label.trim()||!Array.isArray(roleIds)||!roleIds.length||
      new Set(roleIds).size!==roleIds.length||roleIds.some(role=>!Object.hasOwn(roles,role))||
      !Number.isFinite(priority)||typeof target!=='function'||
      (requested!==undefined&&(localAt!==undefined||typeof requests!=='function'||definition.stationary||
       !Number.isSafeInteger(requested.limit)||requested.limit<1||requested.limit>8||
       !Number.isSafeInteger(requested.routeBudget)||requested.routeBudget<1||requested.routeBudget>16384||
       (requested.subscribeWake!==undefined&&typeof requested.subscribeWake!=='function')||
       (requested.approachPaceMultiplier!==undefined&&(!Number.isFinite(requested.approachPaceMultiplier)||requested.approachPaceMultiplier<1||requested.approachPaceMultiplier>3))))||
      (localAt===undefined?requested===undefined&&typeof sites!=='function':typeof localAt!=='function'||typeof localKey!=='function'||definition.stationary===true)||
      (welfarePolicy!==undefined&&welfarePolicy!=='finish-work')||
      (sync!==undefined&&typeof sync!=='function')||(eligible!==undefined&&typeof eligible!=='function'))
    throw new TypeError('Invalid staff job definition: '+id);
   providers.set(id,Object.freeze({...definition,...(requested?{requested:Object.freeze({...requested})}:{}),priority,roleIds:Object.freeze([...roleIds])}));
  }
  return Object.freeze([...providers.values()].sort((a,b)=>b.priority-a.priority));
 }

 return {create,approachPaceMultiplier};
})();

if(typeof module!=='undefined')module.exports=ParkStaffJobs;

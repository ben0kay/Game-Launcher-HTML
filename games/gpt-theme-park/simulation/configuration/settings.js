'use strict';

const ParkBuildingConfiguration=(()=>{
 const Definitions=typeof ParkAssetConfiguration!=='undefined'?ParkAssetConfiguration:require('../../assets/configuration.js');
 function create(model){
  function schema(b){return model.items[b?.id]?.settings??Definitions.empty;}
  function describe(b,setting,runtime){
   const item=model.items[b.id],limits=Definitions.limitsFor(setting,item),defaultValue=Definitions.defaultFor(setting,item);
   const override=setting.read?setting.read(b):b.configuration?.[setting.id];
   const requested=override??defaultValue;
   const effectiveLimits=setting.effectiveLimits?.(b,model)??limits;
   const bounded=effectiveLimits?Math.min(effectiveLimits.max,Math.max(effectiveLimits.min,requested)):requested;
   const effective=runtime?.effectiveSetting?.(b,setting.id)??setting.effective?.(bounded,b,model)??bounded;
   const pending=b.pendingConfiguration?.id===setting.id?b.pendingConfiguration:null;
   const reason=pending?null:policyReason(b,setting,runtime);
   return {limits,effectiveLimits,defaultValue,override,requested,effective,pending,reason};
  }
  function validate(b,id,value){
   const setting=schema(b).find(entry=>entry.id===id);
   if(!setting)return {ok:false,reason:'Setting is unavailable'};
   const limits=Definitions.limitsFor(setting,model.items[b.id]);
   const current=setting.read?setting.read(b):b.configuration?.[id];
   if(value!==undefined&&(!Definitions.valid(setting,value,limits)||setting.validate?.(value,b,model)===false))
    return {ok:false,reason:'Enter a supported value'};
   return {ok:true,setting,unchanged:value===current||value===Definitions.defaultFor(setting,model.items[b.id])&&current===undefined&&!setting.keepExplicitDefault};
  }
  function write(b,setting,value){
   if(setting.write)return setting.write(model,b,value)!==false;
   if(value!==undefined)(b.configuration??={})[setting.id]=value;
   else if(b.configuration){
    delete b.configuration[setting.id];
    if(!Object.keys(b.configuration).length)delete b.configuration;
   }
   return true;
  }
  function policyReason(b,setting,runtime){
   if(b.pendingConfiguration&&b.pendingConfiguration.id!==setting.id)return 'Finish or cancel the pending change first';
   if(setting.policy==='live-safe')return null;
   if(model.constructing(b))return 'Wait for construction to finish';
   if(model.downReasons(b).some(reason=>reason!=='manual'&&reason!=='configuration'))return 'Wait for the current shutdown to clear';
   const idle=runtime?.idle?.(b);
   if(idle==null)return 'Safe occupancy information is unavailable';
   if(setting.policy==='idle-only'&&!idle)return 'Wait until all guests have exited';
   return null;
  }
  function apply(b,setting,value,runtime){
   if(!setting.write&&!setting.keepExplicitDefault&&value===Definitions.defaultFor(setting,model.items[b.id]))value=undefined;
   if(!write(b,setting,value))return {ok:false,reason:'Setting could not be applied'};
   setting.changed?.(b,model,runtime);
   return {ok:true};
  }
  function request(b,id,value,runtime){
   const result=validate(b,id,value);
   if(!result.ok||result.unchanged)return result;
   const {setting}=result;
   if(b.pendingConfiguration)return {ok:false,reason:'Finish or cancel the pending change first'};
   const reason=policyReason(b,setting,runtime);
   if(reason)return {ok:false,reason};
   const issue=runtime?.configurationIssue?.(b,setting.id,value);
   if(issue)return {ok:false,reason:issue};
   if(setting.policy==='close-drain-apply'&&!runtime.idle(b)){
    b.pendingConfiguration=value===undefined?{id}:{id,value};
    runtime.watch(b);
    return {ok:true,pending:true};
   }
   return apply(b,setting,value,runtime);
  }
  function cancel(b,id){
   if(b.pendingConfiguration?.id!==id)return false;
   delete b.pendingConfiguration;
   return true;
  }
  function advance(b,runtime){
   const pending=b.pendingConfiguration;
   if(!pending)return true;
   const {id,value}=pending,result=validate(b,id,value);
   if(!result.ok||result.unchanged)return cancel(b,id);
   if(policyReason(b,result.setting,runtime)||!runtime.idle(b))return false;
   if(!runtime.configurationIssue?.(b,id,value))apply(b,result.setting,value,runtime);
   return cancel(b,id);
  }
  function restore(b,source){
   const saved=source.configuration;
   for(const setting of schema(b)){
    if(setting.write||!saved||!Object.hasOwn(saved,setting.id))continue;
    const value=saved[setting.id];
    const result=validate(b,setting.id,value);
    if(result.ok&&!result.unchanged)write(b,setting,value);
   }
   const pending=source.pendingConfiguration;
   if(!pending||typeof pending.id!=='string')return;
   const result=validate(b,pending.id,pending.value);
   if(result.ok&&!result.unchanged&&result.setting.policy==='close-drain-apply')
    b.pendingConfiguration=pending.value===undefined?{id:pending.id}:{id:pending.id,value:pending.value};
  }
  return {schema,describe,request,cancel,advance,restore};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkBuildingConfiguration;

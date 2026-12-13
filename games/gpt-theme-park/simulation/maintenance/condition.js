'use strict';

const ParkConditionMaintenance=(()=>{
 const profiles=Object.freeze({
  ordinary:Object.freeze({wear:.6,closedRate:.25}),
  mechanical:Object.freeze({wear:1.2,closedRate:.25,threshold:40}),
  ride:Object.freeze({wear:1.2,closedRate:.05,threshold:40,activity:Object.freeze({
   variationChance:.15,runningEmpty:.25,runningBase:.65,passengerLoad:.45,loadingOccupied:.15,idle:.10
  }),mechanic:true})
 });
 function resolveProfile(item){
  const input=item.maintenanceProfile;
  const fail=()=>{throw new Error('Invalid maintenance profile for '+item.id)};
  if(item.capabilities?.maintenance!=='condition'){
   if(input!==undefined)fail();
   return undefined;
  }
  // Resolve historical definitions once at registration for legacy callers.
  const legacy=item.carnival?.maintenance;
  const raw=input!==undefined?input:(legacy?{profile:item.ride?'ride':'mechanical',threshold:legacy.threshold,fixedRepairCost:legacy.cost,closeBelowThreshold:true}:
   {profile:item.ride?'ride':'ordinary'});
  if(!raw||typeof raw!=='object'||Array.isArray(raw))fail();
  const {profile,threshold,fixedRepairCost,closeBelowThreshold=false}=raw;
  if(typeof profile!=='string'||!Object.hasOwn(profiles,profile)||Object.keys(raw).some(key=>!['profile','threshold','fixedRepairCost','closeBelowThreshold'].includes(key))||
   threshold!==undefined&&(!Number.isFinite(threshold)||threshold<=0||threshold>100)||
   fixedRepairCost!==undefined&&(!Number.isSafeInteger(fixedRepairCost)||fixedRepairCost<0)||
   typeof closeBelowThreshold!=='boolean')fail();
  const base=profiles[profile],limit=threshold??base.threshold;
  if(closeBelowThreshold&&limit===undefined)fail();
  return Object.freeze({...base,threshold:limit,fixedRepairCost,closeBelowThreshold});
 }
 function create({items,constructing,condition,durability,resistance,ownerKey,isDown,setDownReason,upgradeEffects,recordPaidRepair}){
  const profile=b=>items[b?.id]?.conditionProfile;
  const implicitBreakdown=b=>{const p=profile(b);return !!p?.closeBelowThreshold&&condition(b)<p.threshold};
  const mechanicRepair=b=>profile(b)?.mechanic===true;
  const factor=value=>1-(value-50)/100;
  function tickWear(builds,minutes,random=Math.random,rideOperations=null){
   if(!Number.isFinite(minutes)||minutes<=0)return;
   for(const b of builds){
    const p=profile(b);
    if(!p||constructing(b))continue;
    const activity=p.activity;
    if(!Number.isFinite(b.wearMultiplier))b.wearMultiplier=activity&&random()<activity.variationChance?1.5+random()*.75:.8+random()*.4;
    const operation=activity&&rideOperations?.get(ownerKey(b));
    const down=isDown(b);
    let rate=down?p.closedRate:1;
    // A running cycle keeps its motion and load wear during evacuation.
    if(activity){
     if(operation?.phase==='running'){
      const count=operation.riders?.length??0;
      const capacity=Math.max(1,operation.def?.slots?.length??items[b.id].ride?.slots.length??1);
      rate=count>0?activity.runningBase+activity.passengerLoad*Math.min(1,count/capacity):activity.runningEmpty;
     }else if(!down&&rideOperations)rate=operation?.riders?.length?activity.loadingOccupied:activity.idle;
    }
    b.condition=Math.max(0,condition(b)-p.wear*b.wearMultiplier*minutes/1440*rate*factor(durability(b))*upgradeEffects.factor(b,'conditionDecayMultiplier'));
    const threshold=p.threshold;
    if(threshold!==undefined&&!b.breakdown&&b.condition<=threshold){
     const hazardPerHour=(.01+.11*(1-b.condition/threshold))*factor(resistance(b))*upgradeEffects.factor(b,'breakdownRiskMultiplier');
     if(b.condition<=0||random()<1-Math.exp(-hazardPerHour*minutes/60))setDownReason(b,'breakdown',true);
    }
   }
  }
  const repairCost=b=>profile(b)?.fixedRepairCost??Math.max(10,Math.ceil((items[b.id]?.cost??0)*.12*(100-condition(b))/100));
  function finishRepair(b){
   if(!profile(b)||constructing(b))return false;
   b.condition=100;setDownReason(b,'breakdown',false);return true;
  }
  function repairBuilding(b,state){
   if(!profile(b)||constructing(b)||(condition(b)>=100&&!b.breakdown)||state.cash<repairCost(b))return false;
   const cost=repairCost(b);
   state.cash-=cost;recordPaidRepair(state,cost);return finishRepair(b);
  }
  return {implicitBreakdown,mechanicRepair,tickWear,repairCost,finishRepair,repairBuilding};
 }
 return {resolveProfile,create};
})();
if(typeof module!=='undefined')module.exports=ParkConditionMaintenance;

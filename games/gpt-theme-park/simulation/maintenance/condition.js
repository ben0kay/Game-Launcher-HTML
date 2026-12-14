'use strict';

const ParkConditionMaintenance=(()=>{
 const rideFailure=Object.freeze({healthyPerHour:.0005,thresholdPerHour:.01,zeroPerHour:.12,exponent:3});
 const profiles=Object.freeze({
  ordinary:Object.freeze({wear:.6,closedRate:.25}),
  mechanical:Object.freeze({wear:1.2,closedRate:.25,threshold:40}),
  ride:Object.freeze({wear:1.2,closedRate:.05,threshold:40,failure:rideFailure,activity:Object.freeze({
   variationChance:.15,runningEmpty:.25,runningBase:.65,passengerLoad:.45,loadingOccupied:.15,idle:.10
  }),mechanic:true})
 });
 // Continuous hourly hazard; the legacy 40% boundary remains the curve knee.
 function failureHazard(profile,condition){
  const p=profile.failure,t=profile.threshold,c=Math.max(0,Math.min(100,condition));
  if(!p)return t!==undefined&&c<=t ? .01+.11*(1-c/t) : 0;
  return c>t?p.healthyPerHour+(p.thresholdPerHour-p.healthyPerHour)*Math.pow((100-c)/(100-t),p.exponent):
   p.thresholdPerHour+(p.zeroPerHour-p.thresholdPerHour)*(1-c/t);
 }
 const weatherFactor=n=>Number.isFinite(n)&&n>0?Math.max(.1,Math.min(5,n)):1;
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
  const {profile,threshold,fixedRepairCost,closeBelowThreshold=false,failure}=raw;
  if(typeof profile!=='string'||!Object.hasOwn(profiles,profile)||Object.keys(raw).some(key=>!['profile','threshold','fixedRepairCost','closeBelowThreshold','failure'].includes(key))||
   threshold!==undefined&&(!Number.isFinite(threshold)||threshold<=0||threshold>100)||
   fixedRepairCost!==undefined&&(!Number.isSafeInteger(fixedRepairCost)||fixedRepairCost<0)||
   typeof closeBelowThreshold!=='boolean')fail();
  const base=profiles[profile],limit=threshold??base.threshold;
  if(closeBelowThreshold&&limit===undefined)fail();
  let risk=base.failure;
  if(risk&&limit>=100)fail();
  if(failure!==undefined){
   if(!risk||!failure||typeof failure!=='object'||Array.isArray(failure)||Object.keys(failure).some(k=>!Object.hasOwn(rideFailure,k)))fail();
   risk={...risk,...failure};
   const {healthyPerHour:h,thresholdPerHour:t,zeroPerHour:z,exponent:e}=risk;
   if(![h,t,z,e].every(Number.isFinite)||h<=0||h>t||t>=z||z>1||e<1||e>6)fail();
   risk=Object.freeze(risk);
  }
  return Object.freeze({...base,threshold:limit,fixedRepairCost,closeBelowThreshold,...(risk?{failure:risk}:{})});
 }
 function create({items,constructing,condition,durability,resistance,ownerKey,isDown,setDownReason,upgradeEffects,recordPaidRepair}){
  const profile=b=>items[b?.id]?.conditionProfile;
  const implicitBreakdown=b=>{const p=profile(b);return !!p?.closeBelowThreshold&&condition(b)<p.threshold};
  const mechanicRepair=b=>profile(b)?.mechanic===true;
  const factor=value=>1-(value-50)/100;
  // Optional future weather provider: (build, resolvedProfile) => {wearMultiplier, breakdownRiskMultiplier}.
  // Omitted today: neutral, no additional allocation or weather query.
  function tickWear(builds,minutes,random=Math.random,rideOperations=null,environment=null){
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
    const weather=environment?.(b,p);
    const weatherWear=weather?weatherFactor(weather.wearMultiplier):1;
    b.condition=Math.max(0,condition(b)-p.wear*b.wearMultiplier*minutes/1440*rate*factor(durability(b))*upgradeEffects.factor(b,'conditionDecayMultiplier')*weatherWear);
    const threshold=p.threshold;
    if(threshold===undefined||b.breakdown)continue;
    if(b.condition<=0){setDownReason(b,'breakdown',true);continue}
    // Only mechanical ride profiles gain the high-condition failure curve.
    // Running cycles may fail during safe evacuation; closed idle or missing
    // live ride records do not accumulate random operating risk. The legacy
    // mechanical/carnival threshold path retains its former exposure policy.
    const exposure=p.failure?(operation?.phase==='running'?1:down?0:rideOperations?(operation&&operation.ready!==false ? .10 : 0):1):1;
    if(!exposure||(!p.failure&&b.condition>threshold))continue;
    const weatherRisk=weather?weatherFactor(weather.breakdownRiskMultiplier):1;
    const hazardPerHour=failureHazard(p,b.condition)*factor(resistance(b))*upgradeEffects.factor(b,'breakdownRiskMultiplier')*weatherRisk*exposure;
    if(hazardPerHour>0&&random()<-Math.expm1(-hazardPerHour*minutes/60))setDownReason(b,'breakdown',true);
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
 return {resolveProfile,create,failureHazard};
})();
if(typeof module!=='undefined')module.exports=ParkConditionMaintenance;

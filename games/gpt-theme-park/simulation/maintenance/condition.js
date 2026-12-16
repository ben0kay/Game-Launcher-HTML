'use strict';

const ParkConditionMaintenance=(()=>{
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const breakdownSeverities=Object.freeze({
  breakdown:Object.freeze({label:'Breakdown',weight:70,mechanics:1,duration:1}),
  major_breakdown:Object.freeze({label:'Major Breakdown',weight:25,mechanics:2,duration:2}),
  critical_breakdown:Object.freeze({label:'Critical Breakdown',weight:5,mechanics:3,duration:4,partsRate:.10,minimumParts:100})
 });
 const ordinary='breakdown';
 const severityEntries=Object.entries(breakdownSeverities);
 const totalSeverityWeight=severityEntries.reduce((sum,[,def])=>sum+def.weight,0);
 function rollSeverity(random){
  let draw=random()*totalSeverityWeight;
  for(const [id,def] of severityEntries){draw-=def.weight;if(draw<0)return id;}
  return severityEntries.at(-1)[0];
 }
 function copyBreakdown(build,source,item){
  const input=source.breakdownIncident;
  if(!build.breakdown||!item?.ride||!item.conditionProfile?.mechanic||!input||
     !Object.hasOwn(breakdownSeverities,input.severity)||!Number.isSafeInteger(input.id)||input.id<1)return;
  const {id,severity}=input,def=breakdownSeverities[severity];
  if(!def.partsRate){build.breakdownIncident=Object.freeze({id,severity});return;}
  const quote=Number.isSafeInteger(input.quote)&&input.quote>=def.minimumParts?input.quote:
   Math.max(def.minimumParts,Math.ceil(item.cost*def.partsRate));
  const paid=input.approval==='approved'&&input.paid===quote&&input.quote===quote;
  build.breakdownIncident=Object.freeze({id,severity,quote,approval:paid?'approved':input.approval==='declined'?'declined':'pending',paid:paid?quote:0});
 }
 const policies=Object.freeze({
  reactive:Object.freeze({label:'Reactive',threshold:null}),
  economy:Object.freeze({label:'Economy',threshold:65}),
  balanced:Object.freeze({label:'Balanced',threshold:75}),
  premium:Object.freeze({label:'Premium',threshold:85})
 });
 const validPolicy=id=>typeof id==='string'&&Object.hasOwn(policies,id);
 const policyId=(park,build)=>validPolicy(build?.configuration?.maintenancePolicy)?build.configuration.maintenancePolicy:
  validPolicy(park?.maintenancePolicy)?park.maintenancePolicy:'balanced';
 const setPolicy=(park,id)=>{
  if(!validPolicy(id))return false;
  if(id==='balanced')delete park.maintenancePolicy;
  else park.maintenancePolicy=id;
  return true;
 };
 const servicePolicy=Object.freeze({target:95,minutes:30});
 const eventIds=Object.freeze(['breakdowns','repairs','services','maintenanceClosures']);
 const telemetryIds=Object.freeze(['spending','breakdownMinutes','serviceMinutes','availableMinutes','observedMinutes','waitingMinutes']);
 const bounded=(value,max=Number.MAX_SAFE_INTEGER)=>Number.isFinite(value)?Math.max(0,Math.min(max,value)):0;
 function add(owner,key,id,amount){
  if(!(amount>0))return;
  const totals=owner[key]??={};
  totals[id]=bounded((totals[id]??0)+amount);
 }
 function copyTotals(source,keys){
  return Object.fromEntries(keys.filter(id=>bounded(source?.[id])>0).map(id=>[id,bounded(source[id])]));
 }
 function copyService(build,source){
  if(Number.isFinite(source.serviceWork)&&source.serviceWork>0){
   build.serviceWork=Math.min(1,source.serviceWork);
   const weighted=Number.isFinite(source.serviceQuality)?source.serviceQuality:95*build.serviceWork;
   build.serviceQuality=Math.max(90*build.serviceWork,Math.min(100*build.serviceWork,weighted));
  }
  const counts=copyTotals(source.maintenanceCounts,eventIds);
  const metrics=copyTotals(source.maintenanceMetrics,telemetryIds);
  if(Object.keys(counts).length)build.maintenanceCounts=counts;
  if(Object.keys(metrics).length)build.maintenanceMetrics=metrics;
  for(const key of ['lastRepair','lastService'])if(Number.isFinite(source[key])&&source[key]>=0)build[key]=bounded(source[key]);
 }
 function copyPark(target,source,items){
  const counts=copyTotals(source.maintenanceCounts,eventIds),metrics=copyTotals(source.maintenanceMetrics,telemetryIds);
  if(Object.keys(counts).length)target.maintenanceCounts=counts;
  if(Object.keys(metrics).length)target.maintenanceMetrics=metrics;
  if(!Array.isArray(source.maintenanceHistory))return;
  const history=source.maintenanceHistory.slice(-24).filter(event=>event&&eventIds.includes(event.type)&&
   Object.hasOwn(items,event.asset)&&Number.isFinite(event.minute)&&event.minute>=0&&event.minute<=target.minutes)
   .map(({type,asset,minute,staff,stars,cost})=>({type,asset,minute,
    ...(typeof staff==='string'&&/^[a-z0-9_]{1,48}$/.test(staff)?{staff}:{}),
    stars:Math.floor(bounded(stars,5)),cost:bounded(cost)}));
  if(history.length)target.maintenanceHistory=history;
 }
 function record(build,id,park,worker,cost=0){
  add(build,'maintenanceCounts',id,1);
  if(!park)return;
  add(park,'maintenanceCounts',id,1);
  if(id==='repairs')build.lastRepair=park.minutes;
  if(id==='services')build.lastService=park.minutes;
  if(cost)measure(build,'spending',cost,park);
  if(!Number.isFinite(park.minutes))return;
  const history=park.maintenanceHistory??=[];
  const staff=worker?.record?.id;
  history.push({type:id,asset:build.id,minute:park.minutes,...(staff===undefined?{}:{staff}),stars:worker?.stars??0,cost});
  if(history.length>24)history.shift();
 }
 function measure(build,id,amount,park){
  add(build,'maintenanceMetrics',id,amount);
  if(park)add(park,'maintenanceMetrics',id,amount);
 }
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
  const {profile,threshold,fixedRepairCost,closeBelowThreshold=false,failure,mechanic}=raw;
  if(typeof profile!=='string'||!Object.hasOwn(profiles,profile)||Object.keys(raw).some(key=>!['profile','threshold','fixedRepairCost','closeBelowThreshold','failure','mechanic'].includes(key))||
   threshold!==undefined&&(!Number.isFinite(threshold)||threshold<=0||threshold>100)||
   fixedRepairCost!==undefined&&(!Number.isSafeInteger(fixedRepairCost)||fixedRepairCost<0)||
   typeof closeBelowThreshold!=='boolean'||
   mechanic!==undefined&&(typeof mechanic!=='boolean'||profile==='ordinary'))fail();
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
  return Object.freeze({...base,threshold:limit,fixedRepairCost,closeBelowThreshold,...(mechanic!==undefined?{mechanic}:{}),...(risk?{failure:risk}:{})});
 }
 function create({items,constructing,condition,durability,resistance,ownerKey,isDown,setDownReason,upgradeEffects,recordPaidRepair}){
  const engineeringClaims=new WeakSet();
  const profile=b=>items[b?.id]?.conditionProfile;
  const implicitBreakdown=b=>{const p=profile(b);return !!p?.closeBelowThreshold&&condition(b)<p.threshold};
  const mechanicRepair=b=>profile(b)?.mechanic===true;
  const factor=value=>1-(value-50)/100;
  // Optional future weather provider: (build, resolvedProfile) => {wearMultiplier, breakdownRiskMultiplier}.
  // Omitted today: neutral, no additional allocation or weather query.
  function tickWear(builds,minutes,random=Math.random,rideOperations=null,environment=null,park=null,tuning=null){
   if(!Number.isFinite(minutes)||minutes<=0)return;
   const wearScale=tuning?.maintenanceWear??1,riskScale=tuning?.maintenanceBreakdownRisk??1;
   for(const b of builds){
    const p=profile(b);
    if(!p||constructing(b))continue;
    const activity=p.activity;
    if(!Number.isFinite(b.wearMultiplier))b.wearMultiplier=activity&&random()<activity.variationChance?1.5+random()*.75:.8+random()*.4;
    const operation=activity&&rideOperations?.get(ownerKey(b));
    const down=isDown(b),before=condition(b);
    if(park&&p.mechanic){
     const broken=b.breakdown===true||implicitBreakdown(b);
     if(broken)measure(b,'breakdownMinutes',minutes,park);
     else if(b.maintenance)measure(b,'serviceMinutes',minutes,park);
     if(operation?.ready&&b.open!==false&&!b.hazard&&!b.upgradeWork&&!b.pendingConfiguration){
      measure(b,'observedMinutes',minutes,park);
      if(!down)measure(b,'availableMinutes',minutes,park);
     }
    }
    let rate=down?p.closedRate:1;
    // A running cycle keeps its motion and load wear during evacuation.
    if(activity){
     if(operation?.phase==='running'){
      const count=operation.riders?.length??0;
      const capacity=Math.max(1,operation.capacity??operation.def?.slots?.length??items[b.id].ride?.slots.length??1);
      rate=count>0?activity.runningBase+activity.passengerLoad*Math.min(1,count/capacity):activity.runningEmpty;
     }else if(!down&&rideOperations)rate=operation?.riders?.length?activity.loadingOccupied:activity.idle;
    }
    const weather=environment?.(b,p);
    const weatherWear=weather?weatherFactor(weather.wearMultiplier):1;
    b.condition=Math.max(0,before-p.wear*b.wearMultiplier*minutes/1440*rate*factor(durability(b))*upgradeEffects.factor(b,'conditionDecayMultiplier')*weatherWear*wearScale);
    const threshold=p.threshold;
    if(p.closeBelowThreshold&&!b.breakdown&&before>=threshold&&b.condition<threshold)record(b,'breakdowns',park);
    if(threshold===undefined||b.breakdown)continue;
    if(b.condition<=0){setDownReason(b,'breakdown',true,park);continue}
    // Only mechanical ride profiles gain the high-condition failure curve.
    // Running cycles may fail during safe evacuation; closed idle or missing
    // live ride records do not accumulate random operating risk. The legacy
    // mechanical/carnival threshold path retains its former exposure policy.
    const exposure=p.failure?(operation?.phase==='running'?1:down?0:rideOperations?(operation&&operation.ready!==false ? .10 : 0):1):1;
    if(!exposure||(!p.failure&&b.condition>threshold))continue;
    const weatherRisk=weather?weatherFactor(weather.breakdownRiskMultiplier):1;
    const hazardPerHour=failureHazard(p,b.condition)*factor(resistance(b))*upgradeEffects.factor(b,'breakdownRiskMultiplier')*weatherRisk*exposure*riskScale;
    if(hazardPerHour>0&&random()<-Math.expm1(-hazardPerHour*minutes/60))setDownReason(b,'breakdown',true,park,null,p.mechanic&&items[b.id].ride?rollSeverity(random):ordinary);
   }
  }
  function startBreakdown(b,severity){
   if(!b.breakdown||b.breakdownIncident||!items[b.id]?.ride||!mechanicRepair(b)||!Object.hasOwn(breakdownSeverities,severity))return;
   const def=breakdownSeverities[severity],id=b.maintenanceCounts?.breakdowns??1;
   const parts=def.partsRate?{quote:Math.max(def.minimumParts,Math.ceil(items[b.id].cost*def.partsRate)),approval:'pending',paid:0}:{};
   b.breakdownIncident=Object.freeze({id,severity,...parts});
  }
  function breakdownInfo(b){
   const incident=b.breakdown&&b.breakdownIncident;
   const severity=incident?.severity??ordinary;
   return {incident,severity,...breakdownSeverities[severity],approval:incident?.approval,quote:incident?.quote??0};
  }
  const teamBreakdown=b=>!!b.breakdown&&b.breakdownIncident?.severity!==undefined&&b.breakdownIncident.severity!==ordinary;
  const awaitingApproval=b=>!!(b.breakdown&&b.breakdownIncident?.quote&&b.breakdownIncident.approval!=='approved');
  function approveBreakdown(b,park,expected,accept=true){
   if(!expected||b?.breakdownIncident!==expected||!awaitingApproval(b)||!park?.builds?.includes(b))
    return {ok:false,reason:'This repair approval is no longer available'};
   const {quote}=expected;
   if(accept&&(!Number.isFinite(park.cash)||!Finance.tryExpense(park,'maintenance',quote)))
    return {ok:false,reason:'Insufficient funds for repair parts'};
   b.breakdownIncident=Object.freeze({...expected,approval:accept?'approved':'declined',paid:accept?quote:0});
   if(accept){recordPaidRepair(park,quote);measure(b,'spending',quote,park);}
   return {ok:true};
  }
  const repairCost=b=>profile(b)?.fixedRepairCost??Math.max(10,Math.ceil((items[b.id]?.cost??0)*.12*(100-condition(b))/100));
  function finishRepair(b,park=null,worker=null,cost=0,expected=null){
   if(!profile(b)||constructing(b)||teamBreakdown(b)&&
      (expected!==b.breakdownIncident||awaitingApproval(b)||b.repairWork!==1))return false;
   if(expected&&(!b.breakdown||b.breakdownIncident!==expected))return false;
   delete b.breakdownIncident;
   b.condition=100;delete b.serviceWork;delete b.serviceQuality;
   setDownReason(b,'breakdown',false);
   record(b,'repairs',park,worker,cost);
   return true;
  }
  function repairBuilding(b,state){
   if(teamBreakdown(b)||engineeringClaims.has(b)||!profile(b)||constructing(b)||(condition(b)>=100&&!b.breakdown)||state.cash<repairCost(b))return false;
   const cost=repairCost(b);
   Finance.change(state,'maintenance',-cost);recordPaidRepair(state,cost);return finishRepair(b,state,null,cost);
  }
  const claim=(build,active)=>active?engineeringClaims.add(build):engineeringClaims.delete(build);
  const claimed=build=>engineeringClaims.has(build);
  function finishService(build,park,worker){
   if(build.serviceWork!==1||build.breakdown)return false;
   build.condition=Math.max(condition(build),Math.min(100,Math.round((build.serviceQuality??servicePolicy.target)*1e9)/1e9));
   delete build.serviceWork;delete build.serviceQuality;
   record(build,'services',park,worker);
   return true;
  }
  return {implicitBreakdown,mechanicRepair,tickWear,repairCost,finishRepair,repairBuilding,startBreakdown,breakdownInfo,teamBreakdown,awaitingApproval,approveBreakdown,finishService,claim,claimed,policies,policyId,setPolicy,measure};
 }
 return {resolveProfile,create,breakdownSeverities,copyBreakdown,failureHazard,servicePolicy,policies,copyService,copyPark,record};
})();
if(typeof module!=='undefined')module.exports=ParkConditionMaintenance;

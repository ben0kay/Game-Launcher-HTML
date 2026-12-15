'use strict';

const ParkMedicalIncidents=(()=>{
 const D=typeof ParkMedicalDefinitions!=='undefined'?ParkMedicalDefinitions:require('./definitions.js');
 const Persistence=typeof ParkMedicalPersistence!=='undefined'?ParkMedicalPersistence:require('./persistence.js');
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const Advanced=typeof ParkAdvancedMedical!=='undefined'?ParkAdvancedMedical:require('./advanced-response.js');
 const Metrics=typeof ParkMedicalMetrics!=='undefined'?ParkMedicalMetrics:require('./metrics.js');
 const stage='medicalPatient';
 function create({network,release,canHold=()=>true,saved,seed=D.defaults.seed,
  treatmentMinutes=D.defaults.treatmentMinutes,maxWaitMinutes=D.defaults.maxWaitMinutes,
  riskModifier=()=>1,onIncident=()=>{},facilities,getMinute=()=>0}){
  const active=new Map(),history=[],requestListeners=new Set();
  const wakeRequests=()=>{for(const listener of requestListeners)listener();};
  function subscribeWake(listener){requestListeners.add(listener);if(active.size)listener();return ()=>requestListeners.delete(listener);}
  const treatmentTime=Number.isFinite(treatmentMinutes)&&treatmentMinutes>0?treatmentMinutes:D.defaults.treatmentMinutes;
  const waitLimit=Number.isFinite(maxWaitMinutes)&&maxWaitMinutes>0?maxWaitMinutes:D.defaults.maxWaitMinutes;
  let rng=saved?.rng??seed>>>0,serial=saved?.serial??0,cursor=0,checks=0;
  let resolved=saved?.resolved??0,unmet=saved?.unmet??0;
  const reachable=entry=>Number.isInteger(entry)&&network().paths.has(entry)&&network().distance[entry]>=0;
  const metrics=Metrics.create(getMinute);
  const advanced=Advanced.create(facilities,network,reachable,metrics.record,wakeRequests);
  const medicalRandom=()=>{rng=D.roll(rng);return rng/0x100000000;};
  function eligible(guest){
   return guest.inside&&guest.stage==='wandering'&&guest.target===null&&reachable(guest.node)&&canHold(guest);
  }
  function register(guest,{source,severity='minor'}={},restored=null){
   if(!D.severities[severity]?.enabled||typeof source?.type!=='string'||!source.type||
      active.size>=D.defaults.activeLimit||(!restored&&!eligible(guest)))return null;
   const incident={id:restored?.id??++serial,patientId:guest.id,guest,severity,
    source:Persistence.source(source),entry:guest.node,
    elapsed:restored?.elapsed??0,waiting:restored?.waiting??0,progress:restored?.progress??0,job:null,
    get status(){
     if(this.outcome)return this.outcome;
     if(this.team){
      if(this.phase!=='response')return this.phase;
      return this.team.jobs.some(j=>j?.phase==='work')?
       this.progress<D.severities[this.severity].stabilization?'stabilizing':'awaiting-transport':
       this.team.jobs.some(Boolean)?'assigned':'waiting';
     }
     return this.job?.phase==='work'?'treating':this.job?'assigned':'waiting';
    },
    requiredStaff:D.severities[severity].requiredStaff};
   guest.stage=stage;
   guest.thought='medicalWaiting';
   if(severity!=='minor')advanced.initialize(incident,restored);
   active.set(incident.id,incident);
   wakeRequests();
   if(!restored)onIncident(incident);
   return incident;
  }
  function rideCompleted(guest,ride,asset){
   // Only susceptible guests roll at discharge; explicit incidents are independent.
   // No queue, refund or per-tick rolls, and no RNG advancement for ordinary guests.
   if(guest.spawnTraits?.['injury-prone']!==true)return null;
   const roll=medicalRandom();checks++;
   const modifier=riskModifier({guest,ride,asset});
   if(roll>=Math.min(1,D.risk(asset)*(Number.isFinite(modifier)?Math.max(0,modifier):1)))return null;
   const weights=Object.entries(D.severities).filter(([,rule])=>rule.enabled);
   let sample=medicalRandom()*weights.reduce((sum,[,rule])=>sum+rule.weight,0);
   const severity=weights.find(([,rule])=>(sample-=rule.weight)<0)?.[0]??'minor';
   return register(guest,{severity,source:{type:'ride',id:ride.id??ride.build.id,assetId:ride.build.id}});
  }
  function finish(incident,outcome,reason){
   if(!active.delete(incident.id))return false;
   incident.outcome=outcome;
   if(incident.team)advanced.finish(incident);
   if(outcome==='resolved')resolved++;
   else unmet++;
   history.push({id:incident.id,patientId:incident.patientId,source:incident.source,
    severity:incident.severity,outcome,reason,elapsed:incident.elapsed,waiting:incident.waiting});
   if(history.length>D.defaults.historyLimit)history.shift();
   if(incident.guest.stage===stage)release(incident.guest,reason,incident.severity);
   return true;
  }
  function update(minutes,open){
   for(const incident of active.values()){
    incident.elapsed+=minutes;
    if(incident.guest.stage!==stage){finish(incident,'unmet','patient-unavailable');continue;}
    if(incident.team){
     advanced.update(incident,minutes,open,(outcome,reason)=>finish(incident,outcome,reason),medicalRandom);
     if(!active.has(incident.id))continue;
     if(incident.phase==='response'&&incident.waiting>=waitLimit)advanced.assist(incident,'timeout');
     else if(incident.phase==='response'){
      incident.guest.thought=incident.status==='stabilizing'?'medicalTreatment':
       incident.status==='assigned'?'medicalResponding':'medicalWaiting';
     }else if(incident.phase==='recovering')incident.guest.thought='medicalRecovery';
     else if(incident.phase==='discharging')incident.guest.thought='medicalDischarge';
     continue;
    }
    if(incident.status!=='treating')incident.waiting+=minutes;
    if(!open)finish(incident,'unmet','park-closed');
    else if(!reachable(incident.entry))finish(incident,'unmet','path-unavailable');
    else if(incident.waiting>=waitLimit)finish(incident,'unmet','timeout');
   }
  }
  function* requests(){
   // Rotate same-severity calls so repeated unreachable requests cannot starve newer ones.
   const pending=[...active.values()].filter(i=>i.team?i.phase==='response'&&!i.team.jobs.every(Boolean):!i.job);
   pending.sort((a,b)=>D.severities[b.severity].priority-D.severities[a.severity].priority||
    Number(b.team?.jobs.some(Boolean)??false)-Number(a.team?.jobs.some(Boolean)??false)||
    (a.id<=cursor)-(b.id<=cursor)||a.id-b.id);
   for(const incident of pending){
    if(!incident.team){yield {incident};continue;}
    const jobs=incident.team.jobs;
    if(!jobs[0])yield {incident,slot:0};
    else if(jobs[0].phase==='work')for(let slot=1;slot<jobs.length;slot++)if(!jobs[slot])yield {incident,slot};
   }
  }
  const provider={
   id:'medical-response',label:'Treating',roleIds:['medic'],priority:90,
   requested:{limit:4,routeBudget:512,travelTime:true,interruptIdle:true,approachPaceMultiplier:D.defaults.responsePaceMultiplier,subscribeWake},requests,
   target({incident,slot}){
    cursor=incident.id;
    if(incident.team)return advanced.target(incident,slot,()=>active.get(incident.id)===incident);
    const {id,guest,entry}=incident;
    return {key:id,entry,label:guest.name??'visitor',routeCache:incident,
     safe:()=>active.get(id)===incident&&guest.stage===stage&&guest.node===entry&&reachable(entry),
     assignmentChanged(job){
      incident.job=job;
      if(active.has(id)&&!job)wakeRequests();
      if(active.has(id)&&job?.phase==='work')metrics.record(incident,job.worker,'responses');
      if(active.has(id))guest.thought=job?.phase==='work'?'medicalTreatment':job?'medicalResponding':'medicalWaiting';
     },
     advance(worker,minutes){
      incident.progress+=minutes*D.speed[worker.stars-1];
      return incident.progress>=treatmentTime-1e-8;
     },
     complete:worker=>{if(active.has(id)){metrics.record(incident,worker,'treatments');finish(incident,'resolved','treated');}}
    };
   }
  };
  const activity={
   id:'medical-patient',priority:0,tryStart:()=>false,managedStages:[stage],
   needsProfile:()=> 'medical',tick:(dt,open)=>update(Calendar.toParkMinutes(dt),open),
   thought:g=>g.stage===stage?g.thought:null,
   thoughts:{
    medicalWaiting:{icon:'🩹',art:'injured-leg',label:'Waiting for first aid',tone:'negative',color:'#f27979',persistent:true,pulse:'waiting'},
    medicalResponding:{icon:'🩹',art:'injured-leg',label:'Medic on the way',tone:'need',color:'#e5b65b',persistent:true,pulse:'waiting'},
    medicalTransport:{icon:'🩹',art:'injured-leg',label:'Going to the Trauma Centre',tone:'need',color:'#e5b65b',persistent:true},
    medicalRecovery:{icon:'🩹',art:'injured-leg',label:'Recovering in the Trauma Centre',tone:'positive',color:'#65bd84',persistent:true},
    medicalDischarge:{icon:'🩹',art:'injured-leg',label:'Leaving medical care',tone:'positive',color:'#65bd84',persistent:true},
    medicalTreatment:{icon:'🩹',art:'injured-leg',label:'Receiving first aid',tone:'positive',color:'#65bd84',persistent:true,pulse:'treatment'}
   }
  };
  function snapshot(){
   return {rng,serial,resolved,unmet,active:[...active.values()].map(i=>({
    id:i.id,patientId:i.patientId,entry:i.entry,source:i.source,severity:i.severity,
    elapsed:i.elapsed,waiting:i.waiting,progress:i.progress,patient:Persistence.patient(i.guest),...advanced.saved(i)
   }))};
  }
  function statistics(){
   let assigned=0,treating=0;
   for(const i of active.values()){
    assigned+=i.team?i.team.jobs.filter(Boolean).length:Number(!!i.job);
    if(['treating','stabilizing','transporting','recovering'].includes(i.status))treating++;
   }
   return {active:active.size,waiting:active.size-treating,assigned,treating,resolved,unmet,checks};
  }
  // Bounded read-only management projection; no save snapshot or population scan.
  function inspection(){
   return [...active.values()].map(i=>({id:i.id,patientId:i.patientId,patient:i.guest.name,severity:i.severity,
    status:i.status,waiting:i.waiting,centre:i.bed?.site.id,
    team:(i.team?i.team.jobs:[i.job]).filter(Boolean).map(j=>j.worker?.name).filter(Boolean)}));
  }
  // Read only the selected medic's current exclusive claim, not a park population.
  function medicInfo(worker){
   const job=worker.job,provider=job?.provider?.id;
   const base={stats:metrics.read(worker.id),qualification:D.speed[worker.stars-1]??1};
   if(worker.payrollPaused||worker.pendingDismissal||worker.rest||worker.record?.training)return {...base,status:worker.pendingDismissal?'Leaving duty':worker.payrollPaused?'Payroll paused':worker.rest?'Welfare break':'Training'};
   if(provider==='medical-response'){
    for(const i of active.values()){
     const jobs=i.team?.jobs??[i.job];
     if(!jobs.includes(job))continue;
     // A stale advanced job can remain briefly after admission or cancellation.
     if(i.team&&i.phase!=='response'&&i.phase!=='transporting')break;
     const status=i.phase==='transporting'?'transporting':job.phase!=='work'?'assigned':i.status;
     const total=i.severity==='minor'?treatmentTime:D.severities[i.severity].stabilization;
     return {...base,status,patient:i.guest.name,severity:i.severity,
      progress:status==='treating'||status==='stabilizing'?Math.min(100,Math.max(0,100*i.progress/total)):null,
      team:jobs.filter(j=>j?.worker).length,required:i.requiredStaff,centre:i.bed?.site.id};
    }
   }
   if(provider==='medical-centre'){
    const info=job.target.build&&facilities?.info(job.target.build);
    const onDuty=info?.careStaffId===worker.id;
    return {...base,status:job.phase!=='work'?'centre-approach':job.target.standby?'standby':onDuty?'ward-care':'centre-approach',
     centre:info?.id,occupied:info?.occupied??0,capacity:info?.capacity??0};
   }
   return {...base,status:'available'};
  }
  function hasTransport(){
   for(const incident of active.values())if(incident.phase==='transporting'&&incident.team?.ready()&&incident.team.motion)return true;
   return false;
  }
  function* transportPoses(){
   for(const incident of active.values())if(incident.team){
    const pose=advanced.pose(incident);
    if(pose)yield pose;
   }
  }
  function cancel(id,reason='cancelled'){
   const incident=active.get(id);
   if(!incident)return false;
   if(incident.phase==='recovering'){advanced.discharge(incident,reason);return true;}
   if(incident.phase==='transporting'){advanced.assist(incident,reason);return true;}
   if(incident.phase==='discharging'||incident.phase==='assisting')return false;
   return finish(incident,'unmet',reason);
  }
  return {register,rideCompleted,activity,provider,eligible,snapshot,statistics,inspection,medicInfo,hasTransport,transportPoses,cancel,
   recent:()=>history.slice()};
 }
 return {create,stage};
})();
if(typeof module!=='undefined')module.exports=ParkMedicalIncidents;

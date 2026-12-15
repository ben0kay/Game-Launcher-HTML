'use strict';

const ParkMedicalIncidents=(()=>{
 const D=typeof ParkMedicalDefinitions!=='undefined'?ParkMedicalDefinitions:require('./definitions.js');
 const Persistence=typeof ParkMedicalPersistence!=='undefined'?ParkMedicalPersistence:require('./persistence.js');
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const stage='medicalPatient';
 function create({network,release,canHold=()=>true,saved,seed=D.defaults.seed,
  treatmentMinutes=D.defaults.treatmentMinutes,maxWaitMinutes=D.defaults.maxWaitMinutes,
  riskModifier=()=>1,onIncident=()=>{}}){
  const active=new Map(),history=[];
  const treatmentTime=Number.isFinite(treatmentMinutes)&&treatmentMinutes>0?treatmentMinutes:D.defaults.treatmentMinutes;
  const waitLimit=Number.isFinite(maxWaitMinutes)&&maxWaitMinutes>0?maxWaitMinutes:D.defaults.maxWaitMinutes;
  let rng=saved?.rng??seed>>>0,serial=saved?.serial??0,cursor=0,checks=0;
  let resolved=saved?.resolved??0,unmet=saved?.unmet??0;
  const reachable=entry=>Number.isInteger(entry)&&network().paths.has(entry)&&network().distance[entry]>=0;
  function eligible(guest){
   return guest.inside&&guest.stage==='wandering'&&guest.target===null&&reachable(guest.node)&&canHold(guest);
  }
  function register(guest,{source,severity='minor'}={},restored=null){
   if(!D.severities[severity]?.enabled||typeof source?.type!=='string'||!source.type||
      active.size>=D.defaults.activeLimit||(!restored&&!eligible(guest)))return null;
   const incident={id:restored?.id??++serial,patientId:guest.id,guest,severity,
    source:Persistence.source(source),entry:guest.node,
    elapsed:restored?.elapsed??0,waiting:restored?.waiting??0,progress:restored?.progress??0,job:null,
    get status(){return this.outcome??(this.job?.phase==='work'?'treating':this.job?'assigned':'waiting');},
    requiredStaff:D.severities[severity].requiredStaff};
   guest.stage=stage;
   guest.thought='medicalWaiting';
   active.set(incident.id,incident);
   if(!restored)onIncident(incident);
   return incident;
  }
  function rideCompleted(guest,ride,asset){
   // The discharge event owns the roll; no queue, refund or per-tick rolls.
   rng=D.roll(rng);checks++;
   const modifier=riskModifier({guest,ride,asset});
   if(rng/0x100000000>=Math.min(1,D.risk(asset)*(Number.isFinite(modifier)?Math.max(0,modifier):1)))return null;
   return register(guest,{source:{type:'ride',id:ride.id??ride.build.id,assetId:ride.build.id}});
  }
  function finish(incident,outcome,reason){
   if(!active.delete(incident.id))return false;
   incident.outcome=outcome;
   if(outcome==='resolved')resolved++;
   else unmet++;
   history.push({id:incident.id,patientId:incident.patientId,source:incident.source,
    severity:incident.severity,outcome,reason,elapsed:incident.elapsed,waiting:incident.waiting});
   if(history.length>D.defaults.historyLimit)history.shift();
   if(incident.guest.stage===stage)release(incident.guest,reason);
   return true;
  }
  function update(minutes,open){
   for(const incident of active.values()){
    incident.elapsed+=minutes;
    if(incident.status!=='treating')incident.waiting+=minutes;
    if(incident.guest.stage!==stage)finish(incident,'unmet','patient-unavailable');
    else if(!open)finish(incident,'unmet','park-closed');
    else if(!reachable(incident.entry))finish(incident,'unmet','path-unavailable');
    else if(incident.waiting>=waitLimit)finish(incident,'unmet','timeout');
   }
  }
  function* requests(){
   // Rotate same-severity calls so repeated unreachable requests cannot starve newer ones.
   const pending=[...active.values()].filter(i=>!i.job);
   pending.sort((a,b)=>D.severities[b.severity].priority-D.severities[a.severity].priority||
    (a.id<=cursor)-(b.id<=cursor)||a.id-b.id);
   yield* pending;
  }
  const provider={
   id:'medical-response',label:'Treating',roleIds:['medic'],priority:90,
   requested:{limit:4,routeBudget:512,travelTime:true},requests,
   target(incident){
    cursor=incident.id;
    const {id,guest,entry}=incident;
    return {key:id,entry,label:guest.name??'visitor',routeCache:incident,
     safe:()=>active.get(id)===incident&&guest.stage===stage&&guest.node===entry&&reachable(entry),
     assignmentChanged(job){
      incident.job=job;
      if(active.has(id))guest.thought=job?.phase==='work'?'medicalTreatment':job?'medicalResponding':'medicalWaiting';
     },
     advance(worker,minutes){
      incident.progress+=minutes*D.speed[worker.stars-1];
      return incident.progress>=treatmentTime-1e-8;
     },
     complete:()=>finish(incident,'resolved','treated')
    };
   }
  };
  const activity={
   id:'medical-patient',priority:0,tryStart:()=>false,managedStages:[stage],
   needsProfile:()=> 'waiting',tick:(dt,open)=>update(Calendar.toParkMinutes(dt),open),
   thought:g=>g.stage===stage?g.thought:null,
   thoughts:{
    medicalWaiting:{icon:'✚',art:'medical-cross',label:'Waiting for first aid',tone:'negative',color:'#f27979',persistent:true,pulse:'waiting'},
    medicalResponding:{icon:'✚',art:'medical-cross',label:'Medic on the way',tone:'need',color:'#e5b65b',persistent:true,pulse:'waiting'},
    medicalTreatment:{icon:'✚',art:'medical-cross',label:'Receiving first aid',tone:'positive',color:'#65bd84',persistent:true,pulse:'treatment'}
   }
  };
  function snapshot(){
   return {rng,serial,resolved,unmet,active:[...active.values()].map(i=>({
    id:i.id,patientId:i.patientId,entry:i.entry,source:i.source,severity:i.severity,
    elapsed:i.elapsed,waiting:i.waiting,progress:i.progress,patient:Persistence.patient(i.guest)
   }))};
  }
  function statistics(){
   let assigned=0,treating=0;
   for(const i of active.values()){
    if(i.job)assigned++;
    if(i.job?.phase==='work')treating++;
   }
   return {active:active.size,waiting:active.size-treating,assigned,treating,resolved,unmet,checks};
  }
  return {register,rideCompleted,activity,provider,eligible,snapshot,statistics,
   cancel:(id,reason='cancelled')=>active.has(id)&&finish(active.get(id),'unmet',reason),
   recent:()=>history.slice()};
 }
 return {create,stage};
})();
if(typeof module!=='undefined')module.exports=ParkMedicalIncidents;

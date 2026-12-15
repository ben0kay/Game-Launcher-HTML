'use strict';
const ParkSecurityIncidents=(()=>{
 const Definitions=typeof ParkSecurityDefinitions!=='undefined'?ParkSecurityDefinitions:require('./definitions.js');
 const Coverage=typeof ParkSecurityCoverage!=='undefined'?ParkSecurityCoverage:require('./coverage.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('../visitors/needs.js');

 function create(model,{random=Math.random,settings={},traits=Definitions.traits,queueEntry=()=>null,isOpen}={}){
  const policy={...Definitions.policy,...settings},registry=Definitions.registry();
  const active=new Map(),byGuest=new Map(),tiles=new Map(),recent=[];
  const sample=[];
  const totals={created:0,detected:0,warnings:0,expulsions:0,cancelled:0,deterrences:0};
  let serial=0,now=0,network,parkOpen=true,cursor=0;
  const coverage=Coverage.create(model,policy,{isOpen:isOpen??(()=>parkOpen)});
  const reachable=tile=>network?.distance[tile]>=0&&network.paths.has(tile);
  const publicTile=guest=>guest.inside&&reachable(guest.node)?guest.node:null;
  const live=guest=>guest.inside&&guest.stage!=='gone'&&guest.stage!=='leaving'&&!guest.departureReason;
  function contactTile(guest){
   if(!live(guest)||guest.hidden)return null;
   if(guest.stage==='wandering'||guest.stage.startsWith('heading'))return publicTile(guest);
   if(guest.stage!=='queue')return null;
   const tile=queueEntry(guest);
   if(!reachable(tile))return null;
   const {x,z}=model.tilePosition(tile);
   return Math.hypot(guest.x-(x+.5)*model.TILE,guest.z-(z+.5)*model.TILE)<=model.TILE*1.5?tile:null;
  }
  function intercept(guest){
   const tile=contactTile(guest);
   return tile!==null&&guest.stage==='wandering'&&reachable(guest.target)?guest.target:tile;
  }

  function init(guest,sample=random){
   guest.behaviourTrait=Definitions.traitFor(sample,traits).id;
   guest.securityCheckAt=(guest.visitTime??0)+sample()*policy.checkMinutes;
  }
  const profiles=new Map(traits.map(trait=>[trait.id,trait]));
  function unindex(guest){
   if(guest.securityTile==null)return;
   const bucket=tiles.get(guest.securityTile);
   bucket?.delete(guest);
   if(bucket&&!bucket.size)tiles.delete(guest.securityTile);
   guest.securityTile=null;
  }
  function index(guest,tile){
   if((guest.securityTile??null)===tile)return;
   unindex(guest);
   if(tile===null)return;
   let bucket=tiles.get(tile);
   if(!bucket)tiles.set(tile,bucket=new Set());
   bucket.add(guest);
   guest.securityTile=tile;
  }
  function collect(tile,guest){
   sample.length=0;
   const {x,z}=model.tilePosition(tile),radius=policy.witnessRadius;
   for(let dz=-radius;dz<=radius;dz++){
    for(let dx=-radius;dx<=radius;dx++){
     if(dx*dx+dz*dz>radius*radius||!model.inside(x+dx,z+dz))continue;
     const bucket=tiles.get(model.tileKey({x:x+dx,z:z+dz}));
     if(!bucket)continue;
     let checked=0;
     for(const witness of bucket){
      if(witness!==guest&&contactTile(witness)===witness.securityTile)sample.push(witness);
      if(sample.length>=policy.maxWitnesses)return;
      if(++checked>=policy.maxWitnesses)break;
     }
    }
   }
  }
  function snapshot(incident){
   const {id,type,severity,location,createdAt,detectedBy,detectedAt,guardId,outcome,finishedAt}=incident;
   return Object.freeze({id,type,severity,location,createdAt,detectedBy,detectedAt,guardId,outcome,finishedAt,
    participants:Object.freeze(incident.participants.map(guest=>guest.id))});
  }
  function finish(incident,outcome){
   if(!active.delete(incident.id))return;
   byGuest.delete(incident.guest);
   incident.outcome=outcome;
   incident.finishedAt=now;
   recent.push(snapshot(incident));
   if(recent.length>policy.maxHistory)recent.shift();
   if(outcome==='warning')totals.warnings++;
   else if(outcome==='expulsion')totals.expulsions++;
   else totals.cancelled++;
  }
  function context(guest,tile,{queueAttempt=false,litter}={}){
   collect(tile,guest);
   return {guest,tile,queueAttempt,other:sample.find(witness=>!byGuest.has(witness)&&
    (!guest.family||witness.groupId!==guest.groupId)),placeLitter:()=>litter?.(tile)};
  }
  function publish(definition,ctx,mechanics){
   if(definition.apply&&definition.apply(ctx)===false)return null;
   const {guest,tile}=ctx,other=definition.participant?.(ctx);
   const witnesses=sample.slice();
   const incident={
    id:++serial,type:definition.id,severity:definition.severity,label:definition.label,
    location:tile,guest,participants:other?[guest,other]:[guest],createdAt:now,
    reportAt:witnesses.some(witness=>witness!==other)&&random()<policy.reportChance?now+policy.reportDelayMinutes:Infinity
   };
   active.set(incident.id,incident);
   byGuest.set(guest,incident);
   guest.securityReadyAt=now+policy.cooldownMinutes;
   totals.created++;
   for(const witness of witnesses){
    if((witness.securityImpactUntil??0)>now)continue;
    witness.securityImpactUntil=now+policy.witnessCooldownMinutes;
    // Rating samples the same resulting mood through its ordinary visit evidence.
    Needs.applyEvent(witness,{moodBonus:-definition.severity*policy.witnessMoodPerSeverity},{
     kind:'securityIncident',subject:definition.label,detail:'Witnessed nearby'
    });
    witness.securityDiscomfortUntil=now+policy.comfortMinutes;
    witness.securityDiscomfort=policy.witnessDiscomfort;
   }
   detectMeasured(incident,tile,mechanics);
   return incident.id;
  }
  function detectMeasured(incident,tile,mechanics){const mark=mechanics?.mark();checkDetection(incident,tile);mechanics?.end('visitor.security-detection',mark);}
  function checkDetection(incident,tile){
   if(incident.detectedBy)return;
   const finding=tile===null?null:coverage.query(tile);
   if(finding?.detected){
    incident.detectedBy=Object.keys(finding.channels).find(id=>finding.channels[id].detection);
   }else if(now>=incident.reportAt)incident.detectedBy='visitor-report';
   if(incident.detectedBy){totals.detected++;incident.detectedAt=now;}
  }
  function valid(guest,tile){
   return parkOpen&&tile!==null&&active.size<policy.maxActive&&!byGuest.has(guest)&&(guest.securityReadyAt??0)<=now;
  }
  // Explicit events use the same eligibility, deterrence and outcome path as sampled misconduct.
  function report(type,guest,options){
   const definition=registry.get(type),tile=contactTile(guest);
   if(!definition||!valid(guest,tile))return null;
   const ctx=context(guest,tile,options);
   if(definition.eligible&&!definition.eligible(ctx))return null;
   if(random()>=coverage.multiplier(tile)){totals.deterrences++;return null;}
   return publish(definition,ctx);
  }
  function observe(guest,options,mechanics){
   const tile=contactTile(guest);
   index(guest,tile);
   if(tile===null||guest.visitTime<guest.securityCheckAt)return;
   guest.securityCheckAt=guest.visitTime+policy.checkMinutes;
   if(!valid(guest,tile)||random()>=Definitions.chance(guest,profiles.get(guest.behaviourTrait),policy))return;
   // Preserve the RNG-before-coverage evaluation order.
   const roll=random(),mark=mechanics?.mark(),multiplier=coverage.multiplier(tile);mechanics?.end('visitor.security-deterrence',mark);
   if(roll>=multiplier){totals.deterrences++;return;}
   const ctx=context(guest,tile,options);
   let chosen=null,weight=0;
   for(const definition of registry.values()){
    if(!definition.weight||(definition.eligible&&!definition.eligible(ctx)))continue;
    weight+=definition.weight;
    if(random()*weight<definition.weight)chosen=definition;
   }
   if(chosen)publish(chosen,ctx,mechanics);
  }
  let updateAt=0;
  function advance(minutes,open,mechanics){
   now+=minutes;
   parkOpen=open;
   if(!active.size||(open&&now<updateAt))return;
   updateAt=now+1;
   for(const incident of active.values()){
    if(!open||!live(incident.guest)||now-incident.createdAt>=policy.incidentMinutes){
     finish(incident,!open?'park-closed':!live(incident.guest)?'visitor-unavailable':'expired');
     continue;
    }
    detectMeasured(incident,contactTile(incident.guest),mechanics);
   }
  }
  function removeGuest(guest){
   unindex(guest);
   const incident=byGuest.get(guest);
   if(incident)finish(incident,'visitor-unavailable');
  }
  function held(guest){
   const incident=byGuest.get(guest);
   const job=incident?.job;
   return !!job&&live(guest)&&guest.stage==='wandering'&&guest.target===null&&
    guest.node===job.target.entry&&job.route.length-job.index<=2;
  }

  function createProvider(expel){
   function requests(){
    // Active incidents are capped; rotate equal priorities to retry unreachable calls.
    const eligible=[...active.values()].filter(incident=>incident.detectedBy&&!incident.guardId&&intercept(incident.guest)!==null);
    eligible.sort((a,b)=>b.severity-a.severity||(a.id<=cursor)-(b.id<=cursor)||a.id-b.id);
    return eligible;
   }
   function target(incident){
    cursor=incident.id;
    const entry=intercept(incident.guest);
    let progress=0;
    return {key:incident.id,entry,label:incident.label,
     safe:()=>active.has(incident.id)&&live(incident.guest)&&intercept(incident.guest)===entry,
     ready:()=>incident.guest.target===null||incident.guest.stage!=='wandering',
     assignmentChanged(job){
      incident.guardId=job?.worker?.id??null;
      incident.job=job;
     },
     advance(worker,minutes){
      progress+=minutes;
      return progress>=Definitions.intervention(incident.severity,worker.stars,policy);
     },
     complete(){
      if(!active.has(incident.id))return;
      const guest=incident.guest;
      const expelled=incident.severity>=policy.seriousSeverity||(guest.securityWarnings??0)>0;
      if(expelled)expel(guest);
      else guest.securityWarnings=(guest.securityWarnings??0)+1;
      Needs.remember(guest,{kind:expelled?'securityExpulsion':'securityWarning',subject:incident.label});
      finish(incident,expelled?'expulsion':'warning');
     }
    };
   }
   return {id:'security-response',label:'Security response',roleIds:['security'],priority:70,
    eligible:Coverage.onDuty,
    requested:{limit:policy.responsePerDispatch,routeBudget:policy.routeNodeBudget},
    requests,target,sync(_builds,net){network=net;}};
  }
  function statistics(){
   return Object.freeze({...totals,active:active.size,incidents:Object.freeze([...active.values()].map(snapshot)),recent:Object.freeze(recent.slice())});
  }
  return {coverage,registerIncident:registry.register,definitions:registry.list,init,observe,advance,removeGuest,held,report,createProvider,statistics,
   sync:net=>{network=net;},updateComfort(guest){
    if(guest.securityDiscomfort&&guest.securityDiscomfortUntil<=now){Needs.flushRoutine(guest);guest.securityDiscomfort=0;}
   }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSecurityIncidents;

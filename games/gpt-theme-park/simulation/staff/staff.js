'use strict';

const ParkStaff=(()=>{
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 const V=typeof ParkVisitors!=='undefined'?ParkVisitors:require('../visitors/visitors.js');
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 const ResearchPosts=typeof ParkResearchPosts!=='undefined'?ParkResearchPosts:require('./research-posts.js');
 const JobRegistry=typeof ParkStaffJobs!=='undefined'?ParkStaffJobs:require('./job-registry.js');
 const Retrofit=typeof ParkRetrofit!=='undefined'?ParkRetrofit:require('../progression/retrofit.js');
 const RideRepairs=typeof ParkRideRepairs!=='undefined'?ParkRideRepairs:require('./ride-repairs.js');
 const Payroll=typeof ParkPayroll!=='undefined'?ParkPayroll:require('./payroll.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('../visitors/needs.js');

 const TIRED=35,EARLY_RETURN_COOLDOWN=12;
 const walkingPace=worker=>Needs.walkingPace(worker,'staff');
 const PARK_MINUTES_PER_SECOND=2;
 const defaultRepairs=RideRepairs.create(M);
 // Shared descriptions for inspectors and the park-wide staff roster.
 function activity(w){
  if(w.payrollPaused)return w.job?.phase==='exit'?'Leaving job safely · payroll paused':'Payroll paused · insufficient funds';
  if(w.hidden)return 'Waiting for a location';
  if(w.job){
   const name=M.items[w.job.target.build.id].name;
   return ({approach:'Heading to ',waiting:'Waiting for clearance at ',enter:'Walking through access to ',
    work:w.job.provider.label+' ',exit:'Leaving '})[w.job.phase]+name;
  }
  if(w.rest)return ({approach:'Walking to lounge',enter:'Entering lounge',resting:'Resting in lounge',exit:'Returning to work'})[w.rest.phase]||'Rest break';
  return w.routes?'Patrolling':w.record.patrol?'Patrol disconnected':w.target===null&&w.node===null?'Waiting for paving':'Walking the paths';
 }
 function roster(workers,scope=null,role='all',restOnly=false){
  const pool=scope?workers.filter(w=>w.rest?.build===scope&&w.rest.phase==='resting'):workers;
  const resting=pool.filter(w=>w.rest?.phase==='resting').length;
  const idle=pool.filter(w=>w.rest?.phase!=='resting'&&(w.payrollPaused||w.hidden||!w.rest&&(w.target===null&&w.node===null))).length;
  return {total:pool.length,resting,idle,working:pool.length-resting-idle,
   roles:[...new Set(pool.map(w=>w.role))].sort(),
   rows:pool.filter(w=>(role==='all'||w.role===role)&&(!restOnly||w.rest?.phase==='resting'))};
 }
 function location(w){
  if(w.rest?.phase==='resting'){
   const b=w.rest.build,f=M.footprint(b.id,b.x,b.z,b.rot);
   if(f)return {x:(f.x+f.w/2)*M.TILE,z:(f.z+f.h/2)*M.TILE};
  }
  return !w.hidden&&Number.isFinite(w.x)&&Number.isFinite(w.z)?{x:w.x,z:w.z}:null;
 }
 function walkTo(worker,point,dt){
  if(!Movement.walk(worker,point,dt,0,'staff'))return false;
  // Service waypoints can also carry lane or provider metadata.
  Object.assign(worker,point);
  return true;
 }

 function create(state,random=Math.random,{jobProviders=[],repairPolicy,onRetrofitComplete=()=>{},retrofitSites=[]}={}){
  let net=V.graph([]),builds=[],lounges=new Map(),rideOperations,dispatchIn=0;
  const research=ResearchPosts.create(M);
  const repairs=repairPolicy?RideRepairs.create(M,repairPolicy):defaultRepairs;
  const retrofit=Retrofit.create(M,state,onRetrofitComplete,[Retrofit.rideSite,...retrofitSites]);
  const providers=JobRegistry.create(M.staffRoles,[repairs.provider,research.provider,retrofit.provider,...jobProviders]);
  const jobs=new Set();
  const providerJobs=new Map(providers.map(provider=>[provider.id,new Map()]));
  const workers=[],payroll=Payroll.create(state);
  const refreshPayroll=()=>payroll.setDaily(workers.reduce((sum,w)=>sum+M.staffDailyWage(w.record.id,w.stars),0));
  function make(record){
   const candidate=M.staffCandidates[record.id];
   const role=M.staffRoleFor(record.id);
   return {...candidate,id:'staff:'+record.id,record,roleId:role.id,role:role.name,uniform:role.uniform,scale:1,shirt:role.uniform.shirt,
    skin:candidate.skin,hair:role.uniform.hair??candidate.portrait.hair,mobility:'walking',x:0,z:0,y:0,heading:0,walk:0,
    stage:'staffIdle',node:null,target:null,previous:null,routes:null,goal:0,payrollPaused:!!state.payroll?.suspended,
    hunger:record.hunger??candidate.hunger,thirst:record.thirst??20,toilet:record.toilet??12,
    stamina:record.stamina??100,mood:record.mood??80,boredom:0};
  }
  for(const record of state.staff||[])workers.push(make(record));
  refreshPayroll();

  function frontagePath(front){
   const path=[front.middle,front.left,front.right].filter(Boolean).find(p=>M.inside(p.x,p.z)&&net.paths.has(M.tileKey(p)));
   return path?M.tileKey(path):null;
  }

  function placeAtEntrance(worker,preferred){
   const centre=preferred||builds.find(b=>M.items[b.id]?.recruitment&&M.ownerKey(b)===worker.record.home)||
    builds.find(b=>M.items[b.id]?.recruitment);
   const front=centre&&M.shopFront(centre);
   worker.node=null;worker.target=null;worker.previous=null;
   if(front){
    worker.x=front.x+front.dx*(front.edge-.4);
    worker.z=front.z+front.dz*(front.edge-.4);
    worker.heading=Math.atan2(front.dx,front.dz);
    worker.target=frontagePath(front);
   }else{
    const fallback=net.roots[0]??net.paths.values().next().value;
    if(fallback!==undefined){Object.assign(worker,Movement.center(fallback));worker.node=fallback;}
   }
   worker.hidden=!front&&worker.node===null;
  }

  function patrolRoutes(worker){
   const points=worker.record.patrol;
   const start=worker.target??worker.node;
   if(!points||start===null||!points.every(k=>net.paths.has(k)))return null;
   const first=RouteChoice.routeMap(net,points[0]);
   if((start!==points[0]&&first[start]<0)||first[points[1]]<0)return null;
   return [first,RouteChoice.routeMap(net,points[1])];
  }

  function sync(nextBuilds,nextNet,rides=rideOperations){
   builds=nextBuilds;net=nextNet;rideOperations=rides;dispatchIn=0;
   lounges=new Map();
   for(const b of builds){
    const def=M.items[b.id].staffRest;
    if(!def)continue;
    const front=M.shopFront(b),entry=frontagePath(front);
    lounges.set(b,{capacity:def.capacity,entry,route:entry===null?null:RouteChoice.routeMap(net,entry),
     door:{x:front.x+front.dx*(front.edge-.55),z:front.z+front.dz*(front.edge-.55)}});
   }
   for(const worker of workers){
    if(worker.rest&&!lounges.get(worker.rest.build)?.route){
     const entry=worker.rest.entry;
     worker.rest=null;
     if(net.paths.has(entry)){Object.assign(worker,Movement.center(entry));worker.node=entry;worker.target=null;}
     else placeAtEntrance(worker);
     worker.stage='staffIdle';
    }
    if(worker.node===null){
     if(worker.target===null||!net.paths.has(worker.target))placeAtEntrance(worker);
    }else if(!net.paths.has(worker.node))placeAtEntrance(worker);
    else if(worker.target!==null&&!net.paths.has(worker.target)){
     Object.assign(worker,Movement.center(worker.node));worker.target=null;
    }
    worker.routes=patrolRoutes(worker);
   }
   for(const provider of providers)provider.sync?.(builds,net,rideOperations);
   refreshJobs();
  }

  function hire(centre,id){
   const candidate=M.staffCandidates[id],role=M.staffRoleFor(id);
   if(!candidate||!role?.recruitable||!builds.includes(centre)||!M.items[centre.id]?.recruitment)return {ok:false,reason:'Select a Recruitment Centre'};
   if(M.isDown(centre))return {ok:false,reason:'Recruitment centre is closed'};
   if(M.constructing(centre))return {ok:false,reason:'Wait for construction to finish'};
   if(workers.some(w=>w.record.id===id))return {ok:false,reason:'Already hired'};
   if(state.cash<candidate.cost)return {ok:false,reason:'Not enough cash'};
   const record={id,roleId:role.id,home:M.ownerKey(centre)};
   const worker=make(record);
   placeAtEntrance(worker,centre);
   state.cash-=candidate.cost;
   (state.staff??=[]).push(record);workers.push(worker);refreshPayroll();
   return {ok:true,worker};
  }

  function setPatrol(worker,points){
   const [a,b]=points;
   if(a===b||!net.paths.has(a)||!net.paths.has(b))return false;
   const previous=worker.record.patrol;
   worker.record.patrol=[a,b];
   const routes=patrolRoutes(worker);
   if(!routes){worker.record.patrol=previous;if(!previous)delete worker.record.patrol;return false;}
   worker.routes=routes;worker.goal=0;
   return true;
  }

  function occupied(b){
   return workers.filter(w=>w.rest?.build===b);
  }
  function loungeInfo(b){
   const lounge=lounges.get(b);
   if(!lounge)return null;
   return {capacity:lounge.capacity,connected:lounge.entry!==null,
    occupants:occupied(b).filter(w=>w.rest.phase==='resting')};
  }
  function protects(b){
   return workers.some(w=>w.rest&&w.rest.phase!=='approach'&&
    (w.rest.build===b||M.publicPath(b.id)&&M.tileKey(b)===w.rest.entry))||
    [...jobs.values()].some(job=>job.worker&&(!job.provider.stationary||insideJob(job))&&(b===job.target.build||
     b.id==='queue'&&b.owner===M.ownerKey(job.target.build)||
     M.publicPath(b.id)&&M.tileKey(b)===job.target.entry));
  }
  const insideJob=job=>['enter','work','exit'].includes(job.phase);
  function protectsAccess(remaining){
   const active=[...jobs.values()].filter(job=>job.worker&&insideJob(job));
   if(!active.length)return false;
   const next=V.graph(remaining);
   return active.some(job=>!(next.distance[job.target.entry]>=0));
  }
  function nearestLounge(worker,node=worker.node){
   let closest=null,distance=Infinity;
   for(const [b,lounge] of lounges){
    if(!lounge.route||M.constructing(b)||M.isDown(b)||occupied(b).length>=lounge.capacity)continue;
    if(node!==lounge.entry&&!(lounge.route[node]>=0))continue;
    const d=Math.hypot(worker.x-lounge.door.x,worker.z-lounge.door.z);
    if(d<distance){closest=b;distance=d;}
   }
   return closest;
  }
  function seekLounge(worker){
   const closest=nearestLounge(worker);
   if(closest)worker.rest={build:closest,phase:'approach',entry:lounges.get(closest).entry};
  }
  function eject(worker){
   if(worker.rest?.phase!=='resting')return false;
   Needs.applyEvent(worker,{moodBonus:-(100-worker.stamina)*.08});
   worker.rest.phase='exit';
   worker.restCooldown=EARLY_RETURN_COOLDOWN;
   worker.stage='staffWalking';
   return true;
  }
  function visitLounge(worker,dt){
   const visit=worker.rest;
   if(!visit||visit.phase==='approach')return false;
   const lounge=lounges.get(visit.build);
   if(visit.phase==='resting'){
    worker.stage='staffResting';
    if(worker.stamina>=100){visit.phase='exit';worker.stage='staffWalking';}
   }else if(visit.phase==='enter'){
    worker.stage='staffWalking';
    if(walkTo(worker,lounge.door,dt)){visit.phase='resting';worker.stage='staffResting';}
   }else{
    worker.stage='staffWalking';
    if(walkTo(worker,Movement.center(visit.entry),dt)){
     worker.node=visit.entry;worker.previous=null;worker.rest=null;
    }
   }
   return true;
  }

  function choose(worker){
   if(worker.node===null)return;
   if(!worker.rest&&worker.stamina<=TIRED&&!(worker.restCooldown>0))seekLounge(worker);
   if(worker.rest?.phase==='approach'){
    const lounge=lounges.get(worker.rest.build);
    if(worker.node===lounge.entry){
     worker.rest.entry=lounge.entry;worker.rest.phase='enter';return;
    }
    const next=lounge.route[worker.node];
    if(next>=0){worker.target=next;return;}
    worker.rest=null;
   }
   if(worker.routes){
    const points=worker.record.patrol;
    if(worker.node===points[worker.goal])worker.goal=1-worker.goal;
    const next=worker.routes[worker.goal][worker.node];
    if(next>=0){worker.target=next;return;}
   }
   const adjacent=net.neighbors(worker.node);
   const options=adjacent.length>1?adjacent.filter(k=>k!==worker.previous):adjacent;
   worker.target=options[Math.floor(random()*options.length)]??null;
  }

  function unassign(job){
   if(!job.worker)return;
   job.worker.job=null;
   job.worker.staffInterior=false;
   job.worker=null;
  }
  function releaseJob(job,completed=false){
   if(job.worker){
    if(completed)job.target.complete?.(job.worker);
    else job.target.cancel?.(job.worker);
   }
   unassign(job);
   providerJobs.get(job.provider.id).delete(job.key);
   jobs.delete(job);
  }
  function refreshJobs(){
   const active=new Set();
   for(const provider of providers){
    const entries=providerJobs.get(provider.id);
    for(const site of provider.sites(builds,rideOperations)){
     const target=provider.target(site);
     if(!target)continue;
     if(!provider.stationary&&typeof target.advance!=='function')
      throw new TypeError('Finite staff job requires advance: '+provider.id);
     const key=target.key??target.build;
     let job=entries.get(key);
     if(job){
      if(!insideJob(job)){
       if(!target.route&&job.worker){job.target.cancel?.(job.worker);unassign(job);job.phase=null;}
       job.target=target;
      }
     }else{
      job={provider,key,target,worker:null,phase:null,index:0,completed:false};
      entries.set(key,job);
      jobs.add(job);
     }
     active.add(job);
    }
   }
   for(const job of jobs){
    if(active.has(job))continue;
    if(job.worker&&insideJob(job)){job.completed=false;beginExit(job);}
    else releaseJob(job);
   }
  }
  function approachSeconds(worker,target){
   const start=worker.target??worker.node;
   if(start===null||!target.route||target.entry<0)return Infinity;
   let node=start,steps=0;
   while(node!==target.entry){
    node=target.route[node];
    if(!(node>=0)||++steps>net.paths.size)return Infinity;
   }
   const p=Movement.center(start);
   return (steps*M.TILE+Math.hypot(p.x-worker.x,p.z-worker.z))/walkingPace(worker);
  }
  function dispatch(){
   refreshJobs();
   const available=workers.filter(w=>!w.hidden&&!w.job&&!w.rest);
   const exclusive=new Set([...jobs].filter(job=>job.worker&&job.provider.exclusiveBuilding).map(job=>job.target.build));
   for(const provider of providers)for(const job of providerJobs.get(provider.id).values()){
    if(job.worker||!job.target.route||(provider.exclusiveBuilding&&exclusive.has(job.target.build)))continue;
    let winner=null,best=Infinity;
    for(const worker of available){
     if(worker.job||!provider.roleIds.includes(worker.roleId)||
        (provider.eligible&&!provider.eligible(worker,job.target)))continue;
     if(job.provider.stationary&&needsBreak(worker,worker.target??worker.node))continue;
     const eta=approachSeconds(worker,job.target);
     if(eta<best){winner=worker;best=eta;}
    }
    if(!winner)continue;
    if(provider.exclusiveBuilding)exclusive.add(job.target.build);
    job.worker=winner;winner.job=job;job.phase='approach';job.index=0;
   }
  }
  function walkPublic(worker,dt){
   worker.stage=worker.target===null?'staffIdle':'staffWalking';
   if(worker.target!==null&&walkTo(worker,Movement.center(worker.target),dt)){
    worker.previous=worker.node;worker.node=worker.target;worker.target=null;
   }
  }
  function walkServicePath(worker,job,dt,direction){
   const {target}=job;
   const end=direction===1?target.waypoints.length:-2;
   while(job.index!==end){
    const point=job.index>=0?target.waypoints[job.index]:Movement.center(target.entry);
    const seconds=Math.hypot(point.x-worker.x,point.z-worker.z)/walkingPace(worker);
    if(!walkTo(worker,point,dt))return false;
    dt=Math.max(0,dt-seconds);
    if(job.provider.stationary&&job.index===target.interiorWaypoint)worker.staffInterior=direction===1;
    job.index+=direction;
   }
   return true;
  }
  function beginExit(job){
   if(job.phase==='exit')return;
   job.index=job.phase==='work'?job.target.waypoints.length-2:job.index-1;
   job.phase='exit';
  }
  function needsBreak(worker,node){
   return node!==null&&worker.stamina<=TIRED&&!(worker.restCooldown>0)&&nearestLounge(worker,node);
  }
  function stepJob(worker,dt){
   const job=worker.job,{target}=job;
   if(job.phase==='approach'){
    if(worker.target===null&&worker.node===target.entry)job.phase='waiting';
    else {
     if(worker.target===null){
      const next=target.route?.[worker.node];
      if(!(next>=0)){releaseJob(job);return;}
      worker.target=next;
     }
     walkPublic(worker,dt);return;
    }
   }
   if(job.phase==='waiting'){
    worker.stage='staffIdle';
    if(target.safe())job.phase='enter';
    return;
   }
   if(job.phase==='enter'){
    worker.stage='staffWalking';
    if(walkServicePath(worker,job,dt,1))job.phase='work';
    return;
   }
   if(job.phase==='work'){
    worker.stage=job.provider.workStage??'staffIdle';
    if(job.provider.stationary){
     if(!target.safe()||needsBreak(worker,target.entry))beginExit(job);
     return;
    }
    if(!target.safe())return;
    if(target.advance(worker,dt*PARK_MINUTES_PER_SECOND)){
     job.completed=true;
     beginExit(job);
    }
    return;
   }
   worker.stage='staffWalking';
   if(!walkServicePath(worker,job,dt,-1))return;
   worker.node=target.entry;worker.previous=null;worker.target=null;
   releaseJob(job,job.completed);
   if(job.provider.stationary&&needsBreak(worker,worker.node))seekLounge(worker);
  }
  function repairInfo(b){
   const job=providerJobs.get(repairs.provider.id).get(b),worker=job?.worker;
   return {worker,phase:job?.phase,connected:!!job?.target.route,progress:b.repairWork??0,
    minutes:Math.ceil((1-(b.repairWork??0))*repairs.minutes(b,worker)),severity:repairs.severity(b)};
  }
  const researchTeam=[0,0,0,0,0];
  function tick(dt){
   researchTeam.fill(0);
   if(!(dt>0))return;
   const funded=payroll.advance(dt*PARK_MINUTES_PER_SECOND);
   for(const worker of workers)worker.payrollPaused=!funded;
   if(!funded){
    // Preserve partial progress. Only safe egress is allowed while unfunded.
    for(const worker of workers){
     const job=worker.job;
     if(job){
      if(insideJob(job)){beginExit(job);stepJob(worker,dt);}
      else releaseJob(job);
     }
     if(!worker.job&&!worker.rest)worker.stage='staffIdle';
    }
    dispatchIn=0;return;
   }
   dispatchIn-=dt;
   if(dispatchIn<=0){dispatch();dispatchIn=.5;}
   for(const worker of workers){
    if(worker.hidden)continue;
    if(worker.restCooldown>0)worker.restCooldown=Math.max(0,worker.restCooldown-dt);
    if(worker.job){
     const job=worker.job,working=job.provider.id===research.provider.id&&job.phase==='work';
     stepJob(worker,dt);
     if(working&&job.phase==='work'&&job.target.safe())researchTeam[worker.stars-1]++;
    }
    else {
     if(worker.target===null&&(!worker.rest||worker.rest.phase==='approach'))choose(worker);
     if(!visitLounge(worker,dt))walkPublic(worker,dt);
    }
    Needs.tick(worker,dt);
    const {hunger,thirst,toilet,stamina,mood}=worker;
    Object.assign(worker.record,{hunger,thirst,toilet,stamina,mood});
   }
  }

  function researchWorkers(){
   return [...jobs.values()].filter(job=>job.provider.id===research.provider.id&&job.phase==='work'&&!job.worker.payrollPaused&&job.target.safe()).map(job=>job.worker);
  }

  function dismiss(worker){
   const index=workers.indexOf(worker),recordIndex=state.staff?.indexOf(worker?.record)??-1;
   if(index<0||recordIndex<0)return false;
   if(worker.job)releaseJob(worker.job);
   workers.splice(index,1);state.staff.splice(recordIndex,1);refreshPayroll();dispatchIn=0;
   return true;
  }
  function requestRetrofit(build,id){
   const result=retrofit.request(build,id,rideOperations);
   if(result.ok)dispatchIn=0;
   return result;
  }
  const retrofitInfo=build=>retrofit.info(build,rideOperations,providerJobs.get(Retrofit.id).get(build));
  return {workers,sync,hire,dismiss,setPatrol,tick,payrollInfo:payroll.info,requestRetrofit,retrofitInfo,retrofitBuildings:()=>retrofit.pending.values(),loungeInfo,eject,protects,protectsAccess,repairInfo,researchWorkers,researchTeam,researchInfo:build=>research.info(build,jobs)};
 }
 return {create,walkingPace,activity,roster,location,repairMinutes:defaultRepairs.minutes};
})();
if(typeof module!=='undefined')module.exports=ParkStaff;

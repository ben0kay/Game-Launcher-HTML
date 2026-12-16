'use strict';

const ParkStaff=(()=>{
 const Finance=typeof ParkFinance!=='undefined'?ParkFinance:require('../finance/ledger.js');
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 const V=typeof ParkVisitors!=='undefined'?ParkVisitors:require('../visitors/visitors.js');
 const RequestedJobs=typeof ParkStaffRequestedJobs!=='undefined'?ParkStaffRequestedJobs:require('./requested-jobs.js');
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const PersonRoute=typeof ParkVisitorRoute!=='undefined'?ParkVisitorRoute:require('../visitors/route-preview.js');
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 const ResearchPosts=typeof ParkResearchPosts!=='undefined'?ParkResearchPosts:require('./research-posts.js');
 const DispatchChoice=typeof ParkStaffDispatchChoice!=='undefined'?ParkStaffDispatchChoice:require('./dispatch-choice.js');
 const Assignments=typeof ParkStaffAssignments!=='undefined'?ParkStaffAssignments:require('./assignments.js');
 const AttendantPosts=typeof ParkRideAttendantPosts!=='undefined'?ParkRideAttendantPosts:require('./ride-attendant-posts.js');
 const LocalJobs=typeof ParkStaffLocalJobs!=='undefined'?ParkStaffLocalJobs:require('./local-jobs.js');
 const WasteService=typeof ParkStaffWasteService!=='undefined'?ParkStaffWasteService:require('./waste-service.js');
 const GroundCleaning=typeof ParkGroundCleaning!=='undefined'?ParkGroundCleaning:require('./ground-cleaning.js');
 const JobRegistry=typeof ParkStaffJobs!=='undefined'?ParkStaffJobs:require('./job-registry.js');
 const Retrofit=typeof ParkRetrofit!=='undefined'?ParkRetrofit:require('../progression/retrofit.js');
 const RideRepairs=typeof ParkRideRepairs!=='undefined'?ParkRideRepairs:require('./ride-repairs.js');
 const Payroll=typeof ParkPayroll!=='undefined'?ParkPayroll:require('./payroll.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('../visitors/needs.js');

 const Patrol=typeof ParkStaffPatrol!=='undefined'?ParkStaffPatrol:require('./patrol.js');
 const Life=typeof ParkStaffLife!=='undefined'?ParkStaffLife:require('./life.js');
 const Welfare=typeof ParkStaffWelfare!=='undefined'?ParkStaffWelfare:require('./welfare.js');
 const walkingPace=worker=>Needs.walkingPace(worker,'staff');
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const defaultRepairs=RideRepairs.create(M);
 // Shared descriptions for inspectors and the park-wide staff roster.
 function activity(w){
  if(w.pendingDismissal)return 'Leaving job safely · '+w.pendingDismissal;
  if(w.payrollPaused)return w.job?.phase==='exit'?'Leaving job safely · payroll paused':'Payroll paused · insufficient funds';
  if(w.hidden)return 'Waiting for a location';
  if(w.job){
   const name=w.job.target.label??M.items[w.job.target.build?.id]?.name??'work site';
   const status=w.job.target.status?.();
   if(status)return status+' · '+name;
   return ({approach:'Heading to ',waiting:'Waiting for clearance at ',enter:'Walking through access to ',
    work:w.job.provider.label+' ',exit:'Leaving '})[w.job.phase]+name+(w.welfareWarning?' · '+w.welfareWarning:'');
  }
  if(w.rest){const name=M.items[w.rest.build.id].name;return ({approach:'Heading to '+name+(w.rest.kind==='leisure'?' · Recreation':w.rest.kind==='training'?' · Training':' · Welfare break'),enter:'Entering '+name,resting:(w.rest.kind==='leisure'?'Taking a leisure break at ':'Resting in ')+name,serving:(w.rest.kind==='training'?'Training at ':'On a break at ')+name,exit:'Leaving '+name})[w.rest.phase];}
  if(w.wasteWarning)return w.wasteWarning;
  if(w.welfareWarning)return w.welfareWarning;
  return w.routes?'Patrolling':w.record.patrol?'Patrol disconnected':w.target===null&&w.node===null?'Waiting for paving':'Walking the paths';
 }
 const onBreak=w=>w.rest?.phase==='resting'||w.rest?.phase==='serving';
 function roster(workers,scope=null,role='all',restOnly=false){
  const pool=scope?workers.filter(w=>w.rest?.build===scope&&(M.items[scope.id]?.staffWelfare?.restUntil?w.rest.phase==='resting':true)):workers;
  const resting=pool.filter(onBreak).length;
  const idle=pool.filter(w=>!onBreak(w)&&(w.payrollPaused||w.hidden||!w.rest&&(w.target===null&&w.node===null))).length;
  return {total:pool.length,resting,idle,working:pool.length-resting-idle,
   roles:[...new Set(pool.map(w=>w.role))].sort(),
   rows:pool.filter(w=>(role==='all'||w.role===role)&&(!restOnly||onBreak(w)))};
 }
 function location(w){
  if(w.rest?.phase==='resting'||w.rest?.phase==='serving'){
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

 function create(state,random=Math.random,{jobProviders=[],repairPolicy,onRetrofitComplete=()=>{},retrofitSites=[],groundMess=null,wasteFacilities=null,localJobPolicy,lifeSettings,getDeveloperTuning=()=>null,securityCoverage,influence=securityCoverage?.influence,onRetention=()=>{},onJobPresentation=()=>{}}={}){
  let net=V.graph([]),builds=[],rideOperations,dispatchIn=0,pendingDismissals=0,engineeringAssets=[],lastEngineeringMinute=state.minutes;
  const research=ResearchPosts.create(M);
  const repairs=RideRepairs.create(M,repairPolicy,state);
  const welfareSite={
   get(_model,build){return welfare.retrofitSite(build);},
   access:site=>({ready:site.connected,entry:site.entry,route:site.route,waypoints:[site.door]}),
   safe:site=>site.connected&&site.claims.size===0
  };
  const retrofit=Retrofit.create(M,state,(build,design)=>{welfare.refreshUpgrade(build);onRetrofitComplete(build,design);},[Retrofit.rideSite,welfareSite,...retrofitSites]);
  const workers=[],payroll=Payroll.create(state),assignments=Assignments.create(M.items,workers);
  const attendants=AttendantPosts.create(M,assignments);
  const waste=wasteFacilities?WasteService.create(M,state,wasteFacilities):null;
  const wasteProviders=waste?[waste.bin,waste.requested,waste.hauling,waste.recovery]:[];
  const providers=JobRegistry.create(M.staffRoles,[repairs.provider,repairs.service,repairs.depot,research.provider,retrofit.provider,attendants.provider,...(groundMess?[GroundCleaning.create(groundMess)]:[]),...wasteProviders,...jobProviders]);
  const requestSchedule=RequestedJobs.scheduler(providers);
  const localJobs=LocalJobs.create(providers,localJobPolicy);
  const jobs=new Set();
  const providerJobs=new Map(providers.map(provider=>[provider.id,new Map()]));
  const localClaimed=(provider,key)=>providerJobs.get(provider.id).has(key);
  const refreshPayroll=()=>payroll.setDaily(workers.reduce((sum,w)=>sum+(w.pendingDismissal?0:M.staffDailyWage(w.record.id,w.stars)),0));
  const life=Life.create(state,{onQualification:refreshPayroll,settings:lifeSettings});
  for(const course of Life.builtinCourses)life.registerCourse(course);
  const lifeContext={policy:life.policy,activity:'idle',leisure:null};
  const resignations=[];
  function make(record){
   const candidate=M.staffCandidates[record.id];
   const role=M.staffRoleFor(record.id);
   const costume=role.costumeFor?.(record.id),uniform=costume?.uniform??role.uniform;
   return {...candidate,...costume,id:'staff:'+record.id,record,roleId:role.id,role:role.name,uniform,scale:1,shirt:uniform.shirt,
    skin:candidate.skin,hair:uniform.hair??candidate.portrait.hair,mobility:'walking',x:0,z:0,y:0,heading:0,walk:0,
    stage:'staffIdle',node:null,target:null,previous:null,routes:null,goal:0,payrollPaused:!!state.payroll?.suspended,
    hunger:record.hunger??candidate.hunger,thirst:record.thirst??20,toilet:record.toilet??12,
    stamina:record.stamina??100,mood:record.mood??80,boredom:record.boredom??0,stars:record.stars??candidate.stars,lifePreferences:Life.preferences(record.id),optionalWelfareIn:Life.optionalDelay(record.id),welfareCheck:0};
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
   worker.node=null;worker.target=null;worker.previous=null;worker.roaming=null;worker.y=0;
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

  const patrolPlans=new Map();let patrolRevision=0;
  const roaming=Patrol.createRoaming(random,Movement.center,RouteChoice.routeMap);
  roaming.sync(net);
  const patrolStart=w=>w.target??w.node??w.rest?.entry??w.job?.target?.entry??null;
  function previewPatrol(worker,points,previous=null){
   if(!workers.includes(worker)||worker.pendingDismissal||worker.roleId==='ride_attendant')return null;
   const plan=Patrol.compile(points,net,Movement.center,RouteChoice.routeMap,previous??patrolPlans.get(worker));
   return Patrol.reachable(plan,patrolStart(worker))?plan:null;
  }
  function storePatrol(worker,plan){
   const previous=patrolPlans.get(worker);
   if(previous!==plan){
    if(plan)patrolPlans.set(worker,plan);else patrolPlans.delete(worker);
    if(previous||plan)patrolRevision++;
   }
   worker.routes=plan?.routes??null;
   if(plan&&!(worker.goal>=0&&worker.goal<plan.keys.length))worker.goal=0;
  }
  function patrolRoutes(worker){
   if(worker.pendingDismissal||!worker.record.patrol){storePatrol(worker,null);return null;}
   const plan=Patrol.compile(worker.record.patrol,net,Movement.center,RouteChoice.routeMap,patrolPlans.get(worker));
   // Retain certified geometry during jobs/indoor visits; a disconnected employee
   // cannot traverse an unreachable leg and uses the ordinary movement fallback.
   storePatrol(worker,plan);
   return plan?.routes??null;
  }
  const patrolOverview=()=>({revision:patrolRevision,plans:patrolPlans});

  const welfare=Welfare.create(M,{frontagePath,walkTo,placeAtEntrance,life});
  function sync(nextBuilds,nextNet,rides=rideOperations,facilities){
   const topologyChanged=net.paths!==nextNet.paths;
   builds=nextBuilds;net=nextNet;rideOperations=rides;dispatchIn=0;
   const roamingChanged=roaming.sync(net);
   engineeringAssets=builds.filter(M.mechanicRepair);
   waste?.sync(builds,net);
   assignments.sync(builds);
   welfare.sync(builds,net,workers);
   for(const worker of workers){
    if(roamingChanged)worker.roaming=null;
    if(topologyChanged&&worker.job?.local&&!worker.job.target.controlled?.()&&!localRouteValid(worker.job))releaseJob(worker.job);
    // Visible posts retain their service path until egress, even if access changes.
    if(worker.job?.provider.safeDismissal&&!worker.job.local&&insideJob(worker.job)){worker.routes=patrolRoutes(worker);continue;}
    if(worker.node===null){
     if(worker.target===null||!net.paths.has(worker.target))placeAtEntrance(worker);
    }else if(!net.paths.has(worker.node))placeAtEntrance(worker);
    else if(worker.target!==null&&!net.paths.has(worker.target)){
     Object.assign(worker,Movement.center(worker.node));worker.target=null;
    }
    const load=waste?.known(worker);
    if(load&&!worker.wasteRestored&&net.paths.has(load.tile)&&net.distance[load.tile]>=0){
     Object.assign(worker,Movement.center(load.tile),{node:load.tile,target:null,hidden:false});
     worker.wasteRestored=true;
    }
    worker.routes=patrolRoutes(worker);
   }
   for(const provider of providers)provider.sync?.(builds,net,rideOperations,facilities);
   refreshJobs();
   if(influence)for(const worker of workers)influence.updateStaff(worker);
  }

  function restorePopulation(rows){
   const saved=new Map(rows.map(row=>[row[0],row]));
   const Population=typeof ParkPopulationSave!=='undefined'?ParkPopulationSave:require('../../persistence/population.js');
   for(const worker of workers){
    const row=saved.get(worker.record.id);if(!row||worker.wasteRestored||!net.paths.has(row[1][0]))continue;
    Population.pose(worker,row[1]);worker.hidden=false;worker.stage=worker.target===null?'staffIdle':'staffWalking';
    if(worker.record.patrol?.length>row[2])worker.goal=row[2];
    influence?.updateStaff(worker);
   }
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
   Finance.change(state,'hiring',-candidate.cost);
   (state.staff??=[]).push(record);workers.push(worker);refreshPayroll();influence?.updateStaff(worker);
   return {ok:true,worker};
  }

  // UI-independent API for recruitment selection and later inspector controls.
  function assignmentTargets(worker){
   if(!workers.includes(worker)||worker.pendingDismissal)return [];
   const provider=providers.find(p=>p.assignmentTargets&&p.roleIds.includes(worker.roleId));
   if(provider)return provider.assignmentTargets(worker).filter(build=>assignments.available(worker,provider.id,build));
   return attendants.targets(worker).filter(target=>worker.job?.target.build===target.build||Number.isFinite(approachSeconds(worker,target))).map(target=>target.build);
  }
  function assign(worker,build){
   if(!workers.includes(worker)||worker.pendingDismissal)return {ok:false,reason:'Employee unavailable'};
   const provider=providers.find(p=>p.assignmentTargets&&p.roleIds.includes(worker.roleId));
   if(provider){
    if(!assignmentTargets(worker).includes(build)||!assignments.set(worker,provider.id,build))
     return {ok:false,reason:'Select a reachable Trauma Centre with a free standby post'};
    if(worker.job?.provider.yieldToRequested&&worker.job.target.build!==build)releaseJob(worker.job);
    dispatchIn=0;return {ok:true};
   }
   if(!assignmentTargets(worker).includes(build))return {ok:false,reason:'Select a reachable vacant ride post'};
   if(!assignments.set(worker,attendants.provider.id,build))return {ok:false,reason:'Post already assigned'};
   if(worker.job&&worker.job.target.build!==build){
    if(insideJob(worker.job))beginExit(worker.job);else releaseJob(worker.job);
   }
   influence?.updateStaff(worker);dispatchIn=0;return {ok:true};
  }
  function clearAssignment(worker){
   if(!workers.includes(worker)||worker.pendingDismissal)return false;
   assignments.clear(worker);
   if(worker.job?.target.standby)releaseJob(worker.job);
   influence?.updateStaff(worker);dispatchIn=0;return true;
  }
  function setPatrol(worker,points){
   if(!Patrol.valid(points,k=>Number.isInteger(k)&&net.paths.has(k)))return false;
   const plan=previewPatrol(worker,points);
   if(!plan)return false;
   worker.record.patrol=plan.keys.slice();worker.goal=0;worker.roaming=null;storePatrol(worker,plan);
   influence?.updateStaff(worker);
   return true;
  }
  function clearPatrol(worker){
   if(!workers.includes(worker)||!worker.record.patrol)return false;
   delete worker.record.patrol;storePatrol(worker,null);worker.goal=0;worker.roaming=null;
   influence?.updateStaff(worker);return true;
  }

  function protects(b){
   return workers.some(w=>w.rest&&w.rest.phase!=='approach'&&
    (w.rest.build===b||M.publicPath(b.id)&&M.tileKey(b)===w.rest.entry))||
    [...jobs.values()].some(job=>job.worker&&!job.local&&(!job.provider.stationary||insideJob(job))&&(b===job.target.build||
     b.id==='queue'&&job.target.build&&job.provider.usesQueue!==false&&b.owner===M.ownerKey(job.target.build)||
     M.publicPath(b.id)&&M.tileKey(b)===job.target.entry));
  }
  const insideJob=job=>['enter','work','exit'].includes(job.phase);
  // A worker using the exit-side post protects the building and public exit,
  // not the independent guest queue. Legacy providers keep their protection.
  const protectsQueue=build=>[...jobs].some(job=>job.worker&&job.target.build===build&&
   job.provider.usesQueue!==false&&(!job.provider.stationary||insideJob(job)));
  function protectsAccess(remaining){
   const active=[...jobs].filter(job=>job.worker&&!job.local&&insideJob(job));
   const visits=workers.filter(w=>w.rest&&w.rest.phase!=='approach');
   if(!active.length&&!visits.length)return false;
   const next=V.graph(remaining);
   return active.some(job=>!(next.distance[job.target.entry]>=0))||
    visits.some(w=>!next.paths.has(w.rest.entry)||net.distance[w.rest.entry]>=0&&!(next.distance[w.rest.entry]>=0));
  }
  function choose(worker){
   if(worker.node===null)return;
   if(welfare.approach(worker)){worker.roaming=null;return;}
   if(worker.routes){
    const points=worker.record.patrol;
    if(worker.node===points[worker.goal])worker.goal=Patrol.nextGoal(worker.goal,points.length);
    const next=worker.routes[worker.goal][worker.node];
    if(next>=0){worker.roaming=null;worker.target=next;return;}
   }
   // Keep the destination until arrival or an authoritative interruption.
   if(worker.roaming?.goal===worker.node||!(worker.roaming?.next[worker.node]>=0))
    worker.roaming=roaming.plan(worker.node);
   worker.target=worker.roaming?.next[worker.node]??null;
  }

  function unassign(job,completed=false){
   if(!job.worker)return;
   if(!completed)onJobPresentation(job.worker,job.provider.id,'cancelled');
   job.worker.job=null;
   job.worker.staffInterior=false;
   job.worker=null;
   job.target.assignmentChanged?.(null);
  }
  function releaseJob(job,completed=false){
   if(job.worker){
    if(completed){
     job.target.complete?.(job.worker);
     Needs.applyEvent(job.worker,{moodBonus:life.policy.workMoodBonus});
     job.worker.lastWorkBoost=state.minutes;
     onJobPresentation(job.worker,job.provider.id,'completed');
    }
    else job.target.cancel?.(job.worker);
   }
   unassign(job,completed);
   providerJobs.get(job.provider.id).delete(job.key);
   jobs.delete(job);
  }
  function refreshJobs(){
   const active=new Set();
   for(const provider of providers){
    if(provider.localAt||provider.requested)continue;
    const entries=providerJobs.get(provider.id);
    for(const site of provider.sites(builds,rideOperations)){
     const target=provider.target(site);
     if(!target)continue;
     if(!provider.stationary&&typeof target.advance!=='function')
      throw new TypeError('Finite staff job requires advance: '+provider.id);
     const key=target.key??target.build;
     let job=entries.get(key);
     if(job){
      if(insideJob(job)&&!target.route&&job.target.prepare){job.completed=false;beginExit(job);}
     else if(!insideJob(job)){
       if(!target.route&&job.worker){job.target.cancel?.(job.worker);unassign(job);job.phase=null;}
       if(job.target!==target&&job.worker){job.target.assignmentChanged?.(null);target.assignmentChanged?.(job);}
       job.target=target;
      }
     }else{
      job={provider,key,target,worker:null,phase:null,index:0,completed:false,waitingSince:state.minutes};
      entries.set(key,job);
      jobs.add(job);
     }
     active.add(job);
    }
   }
   for(const job of jobs){
    if(job.local||active.has(job))continue;
    if(job.worker&&insideJob(job)){
     const completedService=job.completed&&job.target.prepare&&!M.hasBreakdown(job.target.build)&&builds.includes(job.target.build);
     if(!completedService)job.completed=false;
     beginExit(job);
    }else releaseJob(job);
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
  // This is the shared assignment availability boundary; future schedules belong here, not in jobs.
  const canTakeWork=w=>!w.hidden&&!w.job&&!w.rest&&!w.payrollPaused&&!w.pendingDismissal;
  function dispatchRequested(provider,available){
   const pool=provider.requested.interruptIdle?workers:available;
   const candidates=pool.filter(worker=>provider.roleIds.includes(worker.roleId)&&
    (canTakeWork(worker)||provider.requested.interruptIdle&&worker.job?.local&&worker.job.provider.yieldToRequested&&
     !worker.rest&&!worker.payrollPaused&&!worker.pendingDismissal)&&!waste?.known(worker));
   if(!candidates.length&&!provider.requested.subscribeWake)return false;
   let attempts=0,outstanding=false;
   for(const request of provider.requests(workers)){
    if(!candidates.length||attempts++>=provider.requested.limit)return true;
    const target=provider.target(request);
    if(!target||localClaimed(provider,target.key)||!target.safe())continue;
    const eligible=candidates.filter(worker=>(!worker.job||provider.requested.interruptIdle&&worker.job.provider.yieldToRequested&&target.canInterrupt?.(worker.job)!==false)&&
     (!provider.eligible||provider.eligible(worker,target)));
    if(!eligible.length){outstanding=true;continue;}
    const match=provider.requested.travelTime
     ?RequestedJobs.fastest(net,target,eligible,provider.requested.routeBudget,w=>walkingPace(w)*JobRegistry.approachPaceMultiplier(provider),Movement.center,M.TILE)
     :RequestedJobs.nearest(net,target.entry,eligible,provider.requested.routeBudget);
    if(match){
     if(match.worker.job)releaseJob(match.worker.job);
     claimLocal(match.worker,provider,{target,route:match.route});
     // A rejected claim must remain retryable.
     if(!localClaimed(provider,target.key))outstanding=true;
    }else outstanding=true;
   }
   return outstanding;
  }
  function dispatch(){
   const elapsed=Math.max(0,state.minutes-lastEngineeringMinute);
   lastEngineeringMinute=state.minutes;
   if(elapsed>0)for(const job of jobs){
    if(job.provider.engineeringPriority&&!job.worker&&job.target.route&&(!job.target.team||job.key.index===0))
     M.maintenance.measure(job.target.build,'waitingMinutes',elapsed,state);
   }
   refreshJobs();
   if(waste)dispatchWaste();
   const available=workers.filter(w=>canTakeWork(w)&&!waste?.known(w));
   const exclusive=new Set([...jobs].filter(job=>job.worker&&job.provider.exclusiveBuilding).map(job=>job.target.build));
   let engineeringDispatched=false;
   for(const provider of providers){
    if(provider.localAt)continue;
    if(provider.requested){requestSchedule.run(provider,()=>dispatchRequested(provider,available),true);continue;}
    const entries=providerJobs.get(provider.id);
    const free=job=>!job.worker&&!!job.target.route&&(!job.target.valid||job.target.valid())&&(!job.provider.exclusiveBuilding||!exclusive.has(job.target.build));
    const eligible=(worker,job)=>free(job)&&!worker.job&&job.provider.roleIds.includes(worker.roleId)&&
     (!job.provider.eligible||job.provider.eligible(worker,job.target));
    const claim=(worker,job)=>{
     if(job.provider.exclusiveBuilding)exclusive.add(job.target.build);
     job.worker=worker;worker.job=job;job.index=0;setJobPhase(job,'approach');
     onJobPresentation(worker,job.provider.id,'assigned');
    };
    if(provider.engineeringPriority){
     if(engineeringDispatched)continue;
     engineeringDispatched=true;
     const ranked=[[],[],[],[],[]],teamJobs=new Map();
     // After two park hours, lower-priority work joins the urgent tier.
     for(const job of jobs){
      if(!job.provider.engineeringPriority||!free(job))continue;
      const team=job.target.team;
      if(team){
       if(!teamJobs.has(team))teamJobs.set(team,[]);
       teamJobs.get(team).push(job);
       if(job.key.index!==0)continue;
      }
      const priority=job.provider.engineeringPriority(job.target);
      ranked[state.minutes-job.waitingSince>=120?Math.max(3,priority):priority].push(job);
     }
     const mechanics=available.filter(w=>w.roleId==='mechanic');
     for(let priority=4;priority>0;priority--){
      DispatchChoice.nearestPairs(mechanics,ranked[priority],eligible,approachSeconds,(worker,job)=>{
       const team=job.target.team;
       if(!team){claim(worker,job);return;}
       const slots=teamJobs.get(team).filter(slot=>slot!==job);
       if(slots.length!==team.info.mechanics-1)return;
       // All slots share a public route. Reserve the whole reachable crew atomically.
       const candidates=mechanics.filter(other=>other!==worker&&eligible(other,job))
        .map(other=>({worker:other,eta:approachSeconds(other,job.target)}))
        .filter(candidate=>Number.isFinite(candidate.eta)).sort((a,b)=>a.eta-b.eta);
       if(candidates.length<slots.length)return;
       claim(worker,job);
       slots.forEach((slot,index)=>claim(candidates[index].worker,slot));
      });
     }
     const baseJobs=providerJobs.get(repairs.depot.id);
     const remaining=ranked.flat().filter(free);
     let depotReturning=[...baseJobs.values()].some(job=>job.phase==='exit');
     if(remaining.length&&!depotReturning){
      const standby=[...baseJobs.values()].find(job=>job.worker&&remaining.some(work=>
       Number.isFinite(approachSeconds(job.worker,work.target))));
      if(standby){
       depotReturning=true;
       if(insideJob(standby))beginExit(standby);
       else releaseJob(standby);
      }
     }
     if(!depotReturning&&ranked[4].some(free)&&![...jobs].some(job=>job.provider.id===repairs.service.id&&job.phase==='exit')){
      const interrupt=[...jobs].find(job=>job.provider.id===repairs.service.id&&job.phase==='work'&&
       ranked[4].some(emergency=>free(emergency)&&Number.isFinite(approachSeconds(job.worker,emergency.target))));
      if(interrupt)beginExit(interrupt);
     }
     continue;
    }
    if(provider.dispatchMode==='nearest-job'){
     const candidates=[...entries.values()].filter(free);
     if(candidates.length)DispatchChoice.nearestJobs(available.filter(w=>provider.roleIds.includes(w.roleId)),candidates,eligible,approachSeconds,claim);
     continue;
    }
    for(const job of entries.values()){
     if(!free(job))continue;
     let winner=null,best=Infinity;
     for(const worker of available){
      if(!eligible(worker,job))continue;
      const eta=approachSeconds(worker,job.target);
      if(eta<best){winner=worker;best=eta;}
     }
     if(winner)claim(winner,job);
    }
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
    const point=job.index>=0?target.waypoints[job.index]:(target.exitPoint??Movement.center(target.entry));
    const seconds=Math.hypot(point.x-worker.x,point.z-worker.z)/walkingPace(worker);
    if(!walkTo(worker,point,dt)){
     // Elevated, explicitly authored service waypoints ease between heights;
     // ordinary flat paths and legacy hidden posts are unchanged.
     if(Number.isFinite(point.y)&&seconds>0)worker.y+=(point.y-(worker.y??0))*Math.min(1,dt/seconds);
     return false;
    }
    dt=Math.max(0,dt-seconds);
    if(job.provider.stationary&&job.index===target.interiorWaypoint)worker.staffInterior=direction===1;
    job.index+=direction;
   }
   return true;
  }
  function setJobPhase(job,phase){job.phase=phase;job.target.assignmentChanged?.(job);}
  function beginExit(job){
   if(job.phase==='exit')return;
   job.index=job.phase==='work'?job.target.waypoints.length-2:job.index-1;
   setJobPhase(job,'exit');
  }
  function localRouteValid(job){
   const {worker,target,route,index}=job;
   let node=worker.target??worker.node;
   if(!net.paths.has(node)||net.distance[node]<0||!net.paths.has(target.entry)||net.distance[target.entry]<0)return false;
   for(let i=index;i<route.length;i++){
    if(!net.neighbors(node).includes(route[i]))return false;
    node=route[i];
   }
   return node===target.entry;
  }
  function pathDistance(route,start,end){
   if(start===null||!route)return Infinity;
   let steps=0;
   while(start!==end){
    start=route[start];
    if(!(start>=0)||++steps>net.paths.size)return Infinity;
   }
   return steps;
  }
  function nearestJanitor(candidates,route,entry,eligible){
   let winner=null,best=Infinity;
   for(const worker of candidates){
    if(!eligible(worker))continue;
    const distance=pathDistance(route,worker.target??worker.node,entry);
    if(distance<best){winner=worker;best=distance;}
   }
   return winner;
  }
  function dispatchWaste(){
   const janitors=workers.filter(w=>w.roleId==='janitor'&&!w.hidden&&!w.pendingDismissal&&!w.rest&&!w.payrollPaused);
   if(!janitors.length)return;
   for(const worker of janitors){
    if(worker.job||!waste.known(worker))continue;
    const match=waste.delivery(worker);
    worker.wasteWaiting=!match;
    worker.wasteWarning=match?'':'Collected waste awaiting reachable delivery';
    if(match)claimLocal(worker,waste.hauling,match);
   }
   for(let attempt=0;attempt<2;attempt++){
    const site=waste.nextRequest();
    if(!site||localClaimed(waste.requested,site.build)||!site.access)continue;
    const worker=nearestJanitor(janitors,site.route,site.access.entry,w=>!waste.known(w)&&
     // Finish an active pickup/mop/bin emptying before diverting to a toilet.
     (!w.job||(w.job.phase!=='work'&&(w.job.provider.id==='ground-cleaning'||w.job.provider.id===waste.bin.id))));
    if(!worker)continue;
    const match=waste.toiletRequest(site,worker.target??worker.node);
    if(!match)continue;
    if(worker.job)releaseJob(worker.job);
    claimLocal(worker,waste.requested,match);
   }
   if(!janitors.some(w=>!w.job&&!waste.known(w)))return;
   const load=waste.nextRecovery();
   if(!load||localClaimed(waste.recovery,load.id))return;
   const field=waste.recoverField(load.tile);
   const worker=nearestJanitor(janitors,field,load.tile,w=>!w.job&&!waste.known(w));
   if(!worker)return;
   const match=waste.recover(load,worker.target??worker.node,field);
   if(match)claimLocal(worker,waste.recovery,match);
  }
  function discoverLocal(worker){
   if(!canTakeWork(worker)||waste?.known(worker))return;
   const match=localJobs.discover(worker,net,localClaimed);
   if(!match)return;
   claimLocal(worker,match.provider,match);
  }
  function claimLocal(worker,provider,{target,route}){
   const key=target.key;
   if(key===undefined||localClaimed(provider,key)||!net.paths.has(target.entry)||typeof target.safe!=='function'||
      typeof target.advance!=='function'||!target.safe())return;
   const job={local:true,provider,target,route,index:0,key,worker,phase:'approach',waitingSince:state.minutes};
   providerJobs.get(provider.id).set(key,job);jobs.add(job);worker.job=job;
   target.assignmentChanged?.(job);onJobPresentation(worker,provider.id,'assigned');
  }
  function stepLocalJob(worker,dt){
   const job=worker.job,{target,route}=job;
   if(!target.safe()){releaseJob(job);worker.welfareCheck=0;return;}
   const controlled=target.controlled?.();
   if(controlled){
    worker.stage=controlled==='moving'?'staffWalking':'staffIdle';
    return;
   }
   if(worker.target!==null||worker.node!==target.entry){
    if(worker.target===null){
     const next=route[job.index++];
     if(next===undefined){releaseJob(job);return;}
     worker.target=next;
    }
    // Scale only approach movement distance, not elapsed work time or staff needs.
    walkPublic(worker,dt*JobRegistry.approachPaceMultiplier(job.provider));
    if(worker.target===null)target.arrivedNode?.(worker.node);
    return;
   }
   if(target.ready&&!target.ready()){setJobPhase(job,'waiting');worker.stage='staffIdle';return;}
   if(job.phase!=='work')setJobPhase(job,'work');
   worker.stage=job.provider.workStage??'staffIdle';
   if(!target.advance(worker,Calendar.toParkMinutes(dt)))return;
   releaseJob(job,true);
   worker.welfareCheck=0;
   localJobs.rescan(worker);
   if(waste?.known(worker))dispatchIn=0;
  }
  function stepJob(worker,dt){
   if(worker.job.local){stepLocalJob(worker,dt);return;}
   const job=worker.job,{target}=job;
   if(job.phase!=='exit'&&target.valid&&!target.valid()){
    if(insideJob(job))beginExit(job);
    else {releaseJob(job);return;}
   }
   // Stationary posts must not admit staff into a newly closed site between
   // dispatch refreshes. Finite repair/retrofit jobs retain their wait rules.
   if(job.provider.stationary&&job.phase!=='exit'&&
     (!target.safe()||(job.provider.eligible&&!job.provider.eligible(worker,target)))){
    if(insideJob(job))beginExit(job);
    else {releaseJob(job);dispatchIn=0;return;}
   }
   if(job.phase==='approach'){
    if(worker.target===null&&worker.node===target.entry)setJobPhase(job,'waiting');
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
    if((!target.prepare||target.prepare(worker))&&target.safe())setJobPhase(job,'enter');
    return;
   }
   if(job.phase==='enter'){
    worker.stage='staffWalking';
    if(walkServicePath(worker,job,dt,1))setJobPhase(job,'work');
    return;
   }
   if(job.phase==='work'){
    worker.stage=job.provider.workStage??'staffIdle';
    if(job.provider.stationary){
     if(!target.safe())beginExit(job);
     return;
    }
    if(!target.safe())return;
    if(target.advance(worker,Calendar.toParkMinutes(dt))){
     job.completed=true;
     beginExit(job);
    }
    return;
   }
   worker.stage='staffWalking';
   if(!walkServicePath(worker,job,dt,-1))return;
   worker.node=target.entry;worker.previous=null;worker.target=null;
   if(job.provider.safeDismissal&&(target.team||!job.provider.engineeringPriority&&job.provider.id!==repairs.depot.id)&&!net.paths.has(worker.node))placeAtEntrance(worker);
   releaseJob(job,job.completed);
   worker.welfareCheck=0;dispatchIn=0;
  }
  function engineeringInfo(){
   const mechanics=workers.filter(worker=>worker.roleId==='mechanic'&&!worker.pendingDismissal);
   const work=[],reported=new Set();
   for(const job of jobs){
    const {provider,worker,target,phase}=job;
    if(!provider.engineeringPriority)continue;
    const b=target.build;
    if(target.team){
     if(reported.has(target.team))continue;
     reported.add(target.team);
    }
    const progress=provider.id===repairs.provider.id?(b.repairWork??0):
     provider.id===repairs.service.id?repairs.serviceProgress(b):b.upgradeWork?.elapsed/b.upgradeWork?.duration||0;
    const status=worker?({approach:'On the way',waiting:'Waiting for guests to clear',enter:'Entering',work:'In progress',exit:'Leaving'})[phase]:
     target.route?'Awaiting mechanic':'Access unavailable';
    const team=target.team?repairs.crewInfo(b):null;
    work.push({build:b,worker,label:team?.label??provider.label,progress,status:team?
     (!team.connected?'Access unavailable':team.present===team.mechanics?'Repairing · '+team.present+'/'+team.mechanics+' present':team.assigned?'Assembling · '+team.present+'/'+team.mechanics+' present · '+team.assigned+' assigned':'Waiting for '+team.mechanics+' mechanics'):status,priority:provider.engineeringPriority(target)});

   }
   // Pending quotes have no dispatched job. Include them only in the on-demand dashboard read.
   for(const record of rideOperations?.values()??[]){const b=record.build;if(M.maintenance.awaitingApproval(b)){const info=M.maintenance.breakdownInfo(b);work.push({build:b,worker:null,label:info.label,progress:b.repairWork??0,status:(info.approval==='declined'?'Deferred':'Approval required')+' · $'+info.quote.toLocaleString('en-US'),priority:4});}}
   work.sort((a,b)=>b.priority-a.priority);
   const standby=worker=>worker.job?.provider.id===repairs.depot.id;
   return {mechanics,work,available:mechanics.filter(worker=>canTakeWork(worker)||standby(worker)).length,
    standby,condition:engineeringAssets.length?engineeringAssets.reduce((sum,b)=>sum+M.condition(b),0)/engineeringAssets.length:null};
  }
  function setMaintenancePolicy(id){
   if(!M.maintenance.setPolicy(state,id))return false;
   dispatchIn=0;return true;
  }
  function serviceInfo(b){
   const job=providerJobs.get(repairs.service.id).get(b);
   return job?{worker:job.worker,phase:job.phase,connected:!!job.target.route,progress:repairs.serviceProgress(b),completed:job.completed}:null;
  }
  function repairInfo(b){
   const job=providerJobs.get(repairs.provider.id).get(b),worker=job?.worker;
   const info=repairs.crewInfo(b);
   return {...info,worker,phase:job?.phase,connected:info.mechanics>1?info.connected:!!job?.target.route,progress:b.repairWork??0,
    minutes:info.mechanics>1?info.minutes:Math.ceil((1-(b.repairWork??0))*repairs.minutes(b,worker)),
    severity:repairs.severity(b),severityId:info.severity};
  }
  function finishDismissals(){
   if(!pendingDismissals)return;
   for(let i=workers.length-1;i>=0;i--){const worker=workers[i];if(worker.pendingDismissal&&!worker.job&&!worker.rest){workers.splice(i,1);pendingDismissals--;}}
  }
  const researchTeam=[0,0,0,0,0];
  function tick(dt,mechanics){
   researchTeam.fill(0);
   if(!(dt>0))return;
   const parkMinutes=Calendar.toParkMinutes(dt);
   const funded=payroll.advance(parkMinutes);
   for(const worker of workers)worker.payrollPaused=!funded;
   if(!funded){
    // Preserve partial progress. Only safe egress is allowed while unfunded.
    for(const worker of workers){
     worker.roaming=null;
     const job=worker.job;
     if(job){
      if(!job.local&&insideJob(job)){beginExit(job);stepJob(worker,dt);}
      else releaseJob(job);
     }
     welfare.step(worker,dt,false);
     if(!worker.job&&!worker.rest)worker.stage='staffIdle';
     influence?.updateStaff(worker);
    }
    lastEngineeringMinute=state.minutes;finishDismissals();dispatchIn=0;return;
   }
   const staffTuning=getDeveloperTuning();
   localJobs.tick(parkMinutes);
   roaming.beginTick();
   for(const worker of workers){
    if(worker.hidden||worker.pendingDismissal)continue;
    if(worker.optionalWelfareIn>0)worker.optionalWelfareIn-=dt;
    if(worker.leisureCooldown>0)worker.leisureCooldown=Math.max(0,worker.leisureCooldown-dt);
    if(worker.restCooldown>0)worker.restCooldown=Math.max(0,worker.restCooldown-dt);
    worker.welfareCheck=(worker.welfareCheck??0)-dt;
    const job=worker.job;
    if(worker.welfareCheck<=0&&worker.rest&&worker.rest.kind!=='essential'&&worker.rest.phase!=='exit'){
     worker.welfareCheck=Welfare.checkSeconds;
     const node=worker.rest.phase==='approach'?worker.target??worker.node:worker.rest.entry;
     if(welfare.essentialAvailable(worker,node))welfare.cancel(worker);
    }
    if(worker.rest||worker.welfareCheck>0||job?.phase==='exit'||waste?.known(worker)&&!worker.wasteWaiting||
       job&&job.provider===waste?.hauling||
       job?.phase==='work'&&job.provider.welfarePolicy==='finish-work')continue;
    worker.welfareCheck=Welfare.checkSeconds+Life.optionalDelay(worker.record.id);
    if(job&&insideJob(job)&&!job.target.safe())continue;
    const atPost=job?.provider.stationary&&job.phase==='work';
    const node=job&&insideJob(job)?job.target.entry:worker.target??worker.node;
    const optional=worker.optionalWelfareIn<=0&&(!job||atPost);
    if(optional)worker.optionalWelfareIn=Welfare.checkSeconds+Life.optionalDelay(worker.record.id);
    if(!welfare.evaluate(worker,node,!!job&&job.provider.welfarePolicy!=='finish-work'&&!atPost,optional)||!job)continue;
    if(!job.local&&insideJob(job))beginExit(job);
    else releaseJob(job);
   }
   dispatchIn-=dt;
   if(dispatchIn<=0){const mark=mechanics?.mark();dispatch();mechanics?.end('staff.dispatch',mark);dispatchIn=.5;}
   else if(requestSchedule.awake){
    const mark=mechanics?.mark();
    for(const provider of providers)if(provider.requested)requestSchedule.run(provider,()=>dispatchRequested(provider,workers),false);
    mechanics?.end('staff.dispatch',mark);
   }
   for(const worker of workers){
    if(worker.pendingDismissal){if(worker.job)stepJob(worker,dt);else welfare.step(worker,dt,false);continue;}
    if(worker.hidden){influence?.updateStaff(worker);continue;}
    if(!worker.job)discoverLocal(worker);
    if(worker.job||worker.rest)worker.roaming=null;
    if(worker.job){
     const job=worker.job,working=job.provider.id===research.provider.id&&job.phase==='work';
     stepJob(worker,dt);
     if(working&&job.phase==='work'&&job.target.safe())researchTeam[worker.stars-1]++;
    }
    else {
     if(worker.target===null&&(!worker.rest||worker.rest.phase==='approach'))choose(worker);
     if(!welfare.step(worker,dt,true,parkMinutes))walkPublic(worker,dt);
    }
    influence?.updateStaff(worker);
    const visit=worker.rest;
    const occupied=visit?.phase==='resting'||visit?.phase==='serving';
    lifeContext.leisure=occupied&&(visit.kind==='leisure'||visit.phase==='resting')?visit.site.leisure:null;
    lifeContext.activity=occupied&&visit.kind==='training'?'training':worker.job?.phase==='work'?'working':
     worker.stage==='staffWalking'?'walking':'idle';
    Needs.tickStaff(worker,dt,lifeContext,staffTuning);
    const retentionEvent=life.observe(worker,parkMinutes);
    if(retentionEvent==='warning')onRetention(worker,'warning');
    else if(retentionEvent==='resign')resignations.push(worker);
    const {hunger,thirst,toilet,stamina,mood,boredom}=worker;
    Object.assign(worker.record,{hunger,thirst,toilet,stamina,mood,boredom});
   }
   // Request exits after the worker traversal: requestExit may splice the roster.
   for(const worker of resignations)if(requestExit(worker,'resigned'))onRetention(worker,'resigned');
   resignations.length=0;
   finishDismissals();
  }

  function researchWorkers(){
   return [...jobs.values()].filter(job=>job.provider.id===research.provider.id&&job.phase==='work'&&!job.worker.payrollPaused&&job.target.safe()).map(job=>job.worker);
  }

  function requestExit(worker,reason='dismissed'){
   const recordIndex=state.staff?.indexOf(worker?.record)??-1;
   if(!workers.includes(worker)||recordIndex<0||worker.pendingDismissal||typeof reason!=='string'||!reason.trim())return false;
   assignments.clear(worker);
   waste?.releaseOwner(worker);
   life.cancel(worker);
   if(worker.job){
    if(!worker.job.local&&insideJob(worker.job))beginExit(worker.job);
    else releaseJob(worker.job);
   }
   welfare.cancel(worker);
   worker.pendingDismissal=reason;worker.roaming=null;storePatrol(worker,null);influence?.removeStaff(worker);
   pendingDismissals++;
   state.staff.splice(recordIndex,1);refreshPayroll();dispatchIn=0;
   finishDismissals();
   return true;
  }
  const dismiss=worker=>requestExit(worker);
  function trainingIssue(worker,id){
   const course=life.course(id);
   if(!workers.includes(worker)||worker.pendingDismissal)return 'Select an employed worker';
   if(worker.record.training)return 'Already enrolled';
   if(worker.stars>=5)return 'Maximum qualification reached';
   if(!life.eligible(worker,course))return 'Course does not match this role';
   if(worker.payrollPaused||payroll.info().suspended)return 'Payroll paused';
   if(!Number.isFinite(state.cash)||state.cash<course.cost)return 'Insufficient funds';
   if(!welfare.trainingAvailable(worker,id))return 'No reachable open training seat';
   return '';
  }
  function trainingInfo(worker){
   const record=worker?.record.training,course=record&&life.course(record.id);
   if(!record||!course)return null;
   const minutes=Math.min(course.minutes,record.minutes);
   const visit=worker.rest;
   const status=worker.payrollPaused?'Payroll paused':visit?.kind==='training'&&visit.phase==='serving'?'In training':
    visit?.kind==='training'&&['approach','enter'].includes(visit.phase)?'Heading to training':
    visit&&visit.kind!=='training'?'Taking a welfare break':'Waiting to resume';
   return {id:course.id,name:course.name,minutes,total:course.minutes,remaining:Math.max(0,course.minutes-minutes),percent:Math.floor(minutes/course.minutes*100),status};
  }
  function enrolTraining(worker,id){
   if(trainingIssue(worker,id)||!life.enrol(worker,id))return false;
   worker.optionalWelfareIn=0;worker.welfareCheck=0;
   return true;
  }
  function cancelTraining(worker){
   if(!workers.includes(worker)||!life.cancel(worker))return false;
   if(worker.rest?.kind==='training')welfare.cancel(worker);
   influence?.updateStaff(worker);
   return true;
  }
  function eject(worker){
   const result=welfare.eject(worker);
   if(result)influence?.updateStaff(worker);
   return result;
  }
  function requestRetrofit(build,id){
   const result=retrofit.request(build,id,rideOperations);
   if(result.ok)dispatchIn=0;
   return result;
  }
  const retrofitInfo=build=>retrofit.info(build,rideOperations,providerJobs.get(Retrofit.id).get(build));
  function operationsInfo(){
   const rows=[],seen=new Set();
   for(const job of jobs){
    if(job.completed)continue;
    const {provider,target,worker,phase,key}=job,build=target.build??(key&&typeof key==='object'&&typeof key.id==='string'?key:null);
    const id=provider.id+':'+(build?M.ownerKey(build):String(key));
    const category=provider.id===Retrofit.id?'retrofits':provider.engineeringPriority?'maintenance':provider.roleIds.includes('janitor')?'cleaning':provider.stationary?'posts':'other';
    if(target.team&&seen.has(id))continue;
    const status=worker?({approach:'On the way',waiting:'Waiting for clearance',enter:'Entering',work:'In progress',exit:'Leaving'})[phase]??'Assigned':target.route?'Waiting for staff':'Access unavailable';
    rows.push({id,category,build,worker,entry:target.entry,label:provider.label,name:target.label??M.items[build?.id]?.name??'Public path',status,waitingSince:job.waitingSince,stationary:!!provider.stationary});seen.add(id);
   }
   // Paid retrofits can remain pending while disconnected or blocked by a breakdown.
   for(const build of retrofit.pending){
    const id=Retrofit.id+':'+M.ownerKey(build);if(seen.has(id))continue;
    const info=retrofitInfo(build);if(info)rows.push({id,category:'retrofits',build,label:'Retrofitting',status:info.status,entry:info.entry});
   }
   // A broken building without a currently registered site is still a real repair need.
   for(const build of engineeringAssets){
    const id=repairs.provider.id+':'+M.ownerKey(build);
    if(!M.constructing(build)&&M.hasBreakdown(build)&&!seen.has(id))rows.push({id,category:'maintenance',build,label:repairs.provider.label,status:'Access unavailable'});
   }
   return {jobs:rows,welfare:welfare.overview()};
  }
  const statusPolicy=Object.freeze({needs:welfare.statusThresholds,boredom:life.policy.boredomThreshold,mood:life.policy.retention.recover});
  return {workers,resources:()=>({patrolPlans:patrolPlans.size,routes:roaming.resources()}),statusPolicy,operationsInfo,sync,restorePopulation,hire,dismiss,requestExit,destinationRoute:worker=>({label:activity(worker),points:PersonRoute.readStaff(worker,net,Movement.center)}),destinationBuilding:PersonRoute.staffDestination,inboundWorkers:build=>build?workers.filter(worker=>PersonRoute.staffDestination(worker)===build):[],registerCourse:life.registerCourse,trainingCourses:life.courses,trainingInfo,trainingIssue,enrolTraining,cancelTraining,retentionInfo:life.retentionInfo,retentionStatus:worker=>life.retentionStatus(worker),setPatrol,clearPatrol,previewPatrol,patrolOverview,assign,clearAssignment,assignmentTargets,assignedAttendant:build=>assignments.assigned(attendants.provider.id,build),tick,payrollInfo:payroll.info,requestRetrofit,retrofitInfo,retrofitBuildings:()=>retrofit.pending.values(),loungeInfo:welfare.info,welfareInfo:welfare.info,eject,protects,protectsQueue,protectsAccess,repairInfo,serviceInfo,wasteReceiverInfo:build=>waste?.info(build),toiletCleaningPhase:build=>waste&&providerJobs.get(waste.requested.id).get(build)?.phase,engineeringInfo,setMaintenancePolicy,depotInfo:repairs.depotInfo,researchWorkers,researchTeam,researchInfo:build=>research.info(build,jobs)};
 }
 function moodFactors(worker,minutes){
  if(worker.rest?.site.def.leisure&&(worker.rest.phase==='resting'||worker.rest.kind==='leisure'&&onBreak(worker)))return 'Recreation is relieving boredom';
  if(worker.boredomMoodLoss>0)return 'High boredom is lowering happiness';
  if(Number.isFinite(worker.lastWorkBoost)&&minutes-worker.lastWorkBoost<15)return 'Recent work completion boosted happiness';
  return '';
 }
 return {create,walkingPace,activity,roster,location,moodFactors,repairMinutes:defaultRepairs.minutes};
})();
if(typeof module!=='undefined')module.exports=ParkStaff;

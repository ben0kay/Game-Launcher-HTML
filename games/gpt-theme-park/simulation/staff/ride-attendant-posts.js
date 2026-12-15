'use strict';

// Optional stationary posts and ride-local service modifiers. Never gate admission.
const ParkRideAttendantPosts=(()=>{
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 // One bounded qualification policy shared by all opted-in rides. Future
 // service effects can extend the frozen modifier records, not the queue engine.
 const modifiers=Object.freeze([1,1.05,1.10,1.15,1.20].map((queueToleranceMultiplier,i)=>Object.freeze({queueToleranceMultiplier,unloadingSpeedMultiplier:(i+6)/5})));
 const walkUpModifiers=Object.freeze(modifiers.map(m=>Object.freeze({...m,queueToleranceMultiplier:1})));
 const neutral=Object.freeze({queueToleranceMultiplier:1,unloadingSpeedMultiplier:1});
 const qualification=worker=>Number.isInteger(worker?.stars)&&worker.stars>=1&&worker.stars<=5?worker.stars:0;
 const modifierFor=(stars,walkUp=false)=>(walkUp?walkUpModifiers:modifiers)[stars-1]??neutral;
 function create(M,assignments=null){
  let sites=new Map();
  const available=site=>sites.get(site.build)===site&&!!site.route&&!!site.ride?.ready&&!site.ride.evacuating&&
   M.operationalAvailable(site.build);
  // Keep one mutable observation per post. Job lifecycle notifications update it;
  // a constant-time read also validates live shutdown flags and qualification
  // (including changes between staff ticks). No roster scan or new allocation.
  function coverage(site){
   const state={worker:null,assignedWorker:null,stars:0,occupied:false,status:'unstaffed',modifiers:neutral,queueToleranceMultiplier:1,unloadingSpeedMultiplier:1};
   function read(){
    const job=site.job,worker=job?.worker??null,stars=qualification(worker);
    const assignedWorker=assignments?.assigned('ride-attendant-post',site.build)??null;
    const open=available(site);
    const occupied=!!(open&&worker&&stars&&worker.roleId==='ride_attendant'&&job.phase==='work'&&
      !worker.rest&&!worker.payrollPaused&&!worker.pendingDismissal&&!worker.hidden&&(!assignedWorker||assignedWorker===worker));
    const status=!worker?(assignedWorker?(assignedWorker.payrollPaused?'payroll-paused':assignedWorker.rest?'on-break':open?'assigned':'unavailable'):(open?'unstaffed':'unavailable')):worker.pendingDismissal?'leaving':
      worker.payrollPaused?'payroll-paused':worker.rest?'on-break':job.phase==='exit'?'leaving':
      !open||!stars||worker.roleId!=='ride_attendant'||worker.hidden?'unavailable':occupied?'on-post':'en-route';
    const effects=occupied?modifierFor(stars,site.ride?.def?.walkUp):neutral;
    if(state.worker!==worker||state.assignedWorker!==assignedWorker||state.stars!==stars||state.occupied!==occupied||state.status!==status||state.modifiers!==effects){
     state.worker=worker;state.assignedWorker=assignedWorker;state.stars=stars;state.occupied=occupied;state.status=status;
     state.modifiers=effects;state.queueToleranceMultiplier=effects.queueToleranceMultiplier;state.unloadingSpeedMultiplier=effects.unloadingSpeedMultiplier;
    }
    return state;
   }
   return {read};
  }
  function worldPoint(build,local){
   const f=M.footprint(build.id,build.x,build.z,build.rot??0);
   let x=local.x,z=local.z;
   for(let i=0;i<(build.rot??0);i++)[x,z]=[-z,x];
   return {x:(f.x+f.w/2)*M.TILE+x,y:local.y,z:(f.z+f.h/2)*M.TILE+z};
  }
  function sync(builds,net,rides){
   const next=new Map(),routes=new Map();
   for(const build of builds){
    const post=M.items[build.id]?.attendantPost;
    if(!post)continue;
    const port=M.buildingPorts(build).find(p=>p.role===post.access);
    const entry=port&&M.inside(port.x,port.z)?M.tileKey(port):null;
    const ride=rides?.get(M.ownerKey(build));
    const prior=sites.get(build),revision=M.ownerKey(build)+':'+(build.rot??0);
    let route=null;
    // Facility-only updates wrap the network but retain its immutable distance
    // array. Keep the existing exit route until the public graph changes.
    if(entry!==null&&net.paths.has(entry)&&net.distance[entry]>=0){
     if(!routes.has(entry))routes.set(entry,prior?.entry===entry&&prior.graph===net.distance&&prior.route?
      prior.route:RouteChoice.routeMap(net,entry));
     route=routes.get(entry);
    }
    let site;
    if(prior&&prior.revision===revision&&prior.entry===entry){site=prior;}
    else{
     site={build,revision,entry,job:null};
     site.coverage=coverage(site);
     const standing={...worldPoint(build,post),heading:post.facing-(build.rot??0)*Math.PI/2};
     site.target={key:'attendant:'+revision,build,entry,route:null,
      waypoints:[...post.approach.map(p=>worldPoint(build,p)),standing],
      exitPoint:entry===null?null:{...Movement.center(entry),y:0},
      safe:()=>available(site),assignmentChanged:job=>{site.job=job;site.coverage.read();}};
    }
    if(site.ride&&site.ride!==ride&&site.ride.attendantState===site.coverage)delete site.ride.attendantState;
    site.ride=ride;site.graph=net.distance;site.route=route;site.target.route=route;next.set(build,site);
   }
   for(const [build,prior] of sites)if(next.get(build)!==prior&&prior.ride?.attendantState===prior.coverage)delete prior.ride.attendantState;
   sites=next;
   for(const site of sites.values()){if(site.ride)site.ride.attendantState=site.coverage;site.coverage.read();}
  }
  const provider={id:'ride-attendant-post',roleIds:['ride_attendant'],label:'Attending',stationary:true,
   workStage:'staffIdle',safeDismissal:true,usesQueue:false,dispatchMode:'nearest-job',sync,
   eligible:(worker,target)=>qualification(worker)>0&&(!assignments||assignments.allows(worker,'ride-attendant-post',target.build)),
   *sites(){for(const site of sites.values())if(available(site))yield site.target;},
   target:post=>post};
  function targets(worker){
   if(worker.roleId!=='ride_attendant'||!qualification(worker))return [];
   return [...sites.values()].filter(site=>available(site)&&(!site.job?.worker||site.job.worker===worker)&&
    (!assignments?.assigned('ride-attendant-post',site.build)||assignments.assigned('ride-attendant-post',site.build)===worker)).map(site=>site.target);
  }
  return {provider,worldPoint,targets};
 }
 return {create,modifierFor};
})();
if(typeof module!=='undefined')module.exports=ParkRideAttendantPosts;

'use strict';

const ParkStaff=(()=>{
 const M=typeof ParkModel!=='undefined'?ParkModel:require('./model.js');
 const V=typeof ParkVisitors!=='undefined'?ParkVisitors:require('./visitors.js');
 const R=typeof ParkRides!=='undefined'?ParkRides:require('./rides.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('./needs.js');

 const TIRED=35,EARLY_RETURN_COOLDOWN=12;
 const walkingPace=Needs.walkingPace;
 // Shared descriptions for inspectors and the park-wide staff roster.
 function activity(w){
  if(w.hidden)return 'Waiting for a location';
  if(w.rest)return ({approach:'Walking to lounge',enter:'Entering lounge',resting:'Resting in lounge',exit:'Returning to work'})[w.rest.phase]||'Rest break';
  return w.routes?'Patrolling':w.record.patrol?'Patrol disconnected':w.target===null&&w.node===null?'Waiting for paving':'Walking the paths';
 }
 function roster(workers,scope=null,role='all',restOnly=false){
  const pool=scope?workers.filter(w=>w.rest?.build===scope&&w.rest.phase==='resting'):workers;
  const resting=pool.filter(w=>w.rest?.phase==='resting').length;
  const idle=pool.filter(w=>w.hidden||!w.rest&&(w.target===null&&w.node===null)).length;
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
 function walkTo(worker,p,dt){
  const dx=p.x-worker.x,dz=p.z-worker.z,distance=Math.hypot(dx,dz),step=walkingPace(worker)*dt;
  if(distance>0){worker.heading=Math.atan2(dx,dz);worker.walk+=Math.min(distance,step)*5;}
  if(distance<=step){Object.assign(worker,p);return true}
  worker.x+=dx/distance*step;worker.z+=dz/distance*step;
  return false;
 }

 function create(state,random=Math.random){
  let net=V.graph([]),builds=[],lounges=new Map();
  const workers=[];
  function make(record){
   const candidate=M.staffCandidates[record.id];
   return {...candidate,id:'staff:'+record.id,record,role:'Mechanic',scale:1,shirt:'#f5f2e9',
    skin:candidate.skin,hair:'#392d2a',mobility:'walking',x:0,z:0,y:0,heading:0,walk:0,
    stage:'staffIdle',node:null,target:null,previous:null,routes:null,goal:0,
    hunger:record.hunger??candidate.hunger,thirst:record.thirst??20,toilet:record.toilet??12,
    stamina:record.stamina??100,mood:record.mood??80,boredom:0};
  }
  for(const record of state.staff||[])workers.push(make(record));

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
    if(fallback!==undefined){Object.assign(worker,V.center(fallback));worker.node=fallback;}
   }
   worker.hidden=!front&&worker.node===null;
  }

  function patrolRoutes(worker){
   const points=worker.record.patrol;
   const start=worker.target??worker.node;
   if(!points||start===null||!points.every(k=>net.paths.has(k)))return null;
   const first=R.routeMap(net,points[0]);
   if((start!==points[0]&&first[start]<0)||first[points[1]]<0)return null;
   return [first,R.routeMap(net,points[1])];
  }

  function sync(nextBuilds,nextNet){
   builds=nextBuilds;net=nextNet;
   lounges=new Map();
   for(const b of builds){
    const def=M.items[b.id].staffRest;
    if(!def)continue;
    const front=M.shopFront(b),entry=frontagePath(front);
    lounges.set(b,{capacity:def.capacity,entry,route:entry===null?null:R.routeMap(net,entry),
     door:{x:front.x+front.dx*(front.edge-.55),z:front.z+front.dz*(front.edge-.55)}});
   }
   for(const worker of workers){
    if(worker.rest&&!lounges.get(worker.rest.build)?.route){
     const entry=worker.rest.entry;
     worker.rest=null;
     if(net.paths.has(entry)){Object.assign(worker,V.center(entry));worker.node=entry;worker.target=null;}
     else placeAtEntrance(worker);
     worker.stage='staffIdle';
    }
    if(worker.node===null){
     if(worker.target===null||!net.paths.has(worker.target))placeAtEntrance(worker);
    }else if(!net.paths.has(worker.node))placeAtEntrance(worker);
    else if(worker.target!==null&&!net.paths.has(worker.target)){
     Object.assign(worker,V.center(worker.node));worker.target=null;
    }
    worker.routes=patrolRoutes(worker);
   }
  }

  function hire(centre,id){
   const candidate=M.staffCandidates[id];
   if(!candidate||!builds.includes(centre)||!M.items[centre.id]?.recruitment)return {ok:false,reason:'Select a Recruitment Centre'};
   if(M.isDown(centre))return {ok:false,reason:'Recruitment centre is closed'};
   if(M.constructing(centre))return {ok:false,reason:'Wait for construction to finish'};
   if(workers.some(w=>w.record.id===id))return {ok:false,reason:'Already hired'};
   if(state.cash<candidate.cost)return {ok:false,reason:'Not enough cash'};
   const record={id,home:M.ownerKey(centre)};
   const worker=make(record);
   placeAtEntrance(worker,centre);
   state.cash-=candidate.cost;
   (state.staff??=[]).push(record);workers.push(worker);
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
    (w.rest.build===b||M.publicPath(b.id)&&M.tileKey(b)===w.rest.entry));
  }
  function seekLounge(worker){
   let closest=null,distance=Infinity;
   for(const [b,lounge] of lounges){
    if(!lounge.route||M.constructing(b)||M.isDown(b)||occupied(b).length>=lounge.capacity)continue;
    if(worker.node!==lounge.entry&&lounge.route[worker.node]<0)continue;
    const d=Math.hypot(worker.x-lounge.door.x,worker.z-lounge.door.z);
    if(d<distance){closest=b;distance=d;}
   }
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
    if(walkTo(worker,V.center(visit.entry),dt)){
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

  function tick(dt){
   for(const worker of workers){
    if(worker.hidden)continue;
    if(worker.restCooldown>0)worker.restCooldown=Math.max(0,worker.restCooldown-dt);
    if(worker.target===null&&(!worker.rest||worker.rest.phase==='approach'))choose(worker);
    if(!visitLounge(worker,dt)){
     worker.stage=worker.target===null?'staffIdle':'staffWalking';
     if(worker.target!==null&&walkTo(worker,V.center(worker.target),dt)){
      worker.previous=worker.node;worker.node=worker.target;worker.target=null;
     }
    }
    Needs.tick(worker,dt);
    const {hunger,thirst,toilet,stamina,mood}=worker;
    Object.assign(worker.record,{hunger,thirst,toilet,stamina,mood});
   }
  }

  return {workers,sync,hire,setPatrol,tick,loungeInfo,eject,protects};
 }
 return {create,walkingPace,activity,roster,location};
})();
if(typeof module!=='undefined')module.exports=ParkStaff;

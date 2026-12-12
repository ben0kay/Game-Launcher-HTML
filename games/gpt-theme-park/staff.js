'use strict';

const ParkStaff=(()=>{
 const M=typeof ParkModel!=='undefined'?ParkModel:require('./model.js');
 const V=typeof ParkVisitors!=='undefined'?ParkVisitors:require('./visitors.js');
 const R=typeof ParkRides!=='undefined'?ParkRides:require('./rides.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('./needs.js');

 function create(state,random=Math.random){
  let net=V.graph([]),builds=[];
  const workers=[];
  function make(record){
   const candidate=M.staffCandidates[record.id];
   return {...candidate,id:'staff:'+record.id,record,role:'Mechanic',scale:1,shirt:'#f5f2e9',
    skin:candidate.skin,hair:'#392d2a',mobility:'walking',x:0,z:0,y:0,heading:0,walk:0,
    stage:'staffIdle',node:null,target:null,previous:null,routes:null,goal:0,
    hunger:record.hunger??candidate.hunger,thirst:record.thirst??20,toilet:record.toilet??12,
    energy:100,mood:record.mood??80,boredom:0};
  }
  for(const record of state.staff||[])workers.push(make(record));

  function placeAtEntrance(worker,preferred){
   const centre=preferred||builds.find(b=>b.id==='recruitment'&&M.ownerKey(b)===worker.record.home)||
    builds.find(b=>b.id==='recruitment');
   const front=centre&&M.shopFront(centre);
   worker.node=null;worker.target=null;worker.previous=null;
   if(front){
    worker.x=front.x+front.dx*(front.edge-.4);
    worker.z=front.z+front.dz*(front.edge-.4);
    worker.heading=Math.atan2(front.dx,front.dz);
    const path=[front.left,front.right].find(p=>M.inside(p.x,p.z)&&net.paths.has(M.tileKey(p)));
    if(path)worker.target=M.tileKey(path);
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
   for(const worker of workers){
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
   if(!candidate||!builds.includes(centre)||centre.id!=='recruitment')return {ok:false,reason:'Select a Recruitment Centre'};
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

  function choose(worker){
   if(worker.node===null)return;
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
    if(worker.target===null)choose(worker);
    worker.stage=worker.target===null?'staffIdle':'staffWalking';
    if(worker.target!==null){
     const p=V.center(worker.target),dx=p.x-worker.x,dz=p.z-worker.z;
     const distance=Math.hypot(dx,dz),step=worker.pace*dt;
     if(distance>0){worker.heading=Math.atan2(dx,dz);worker.walk+=Math.min(distance,step)*5;}
     if(distance<=step){
      Object.assign(worker,p);worker.previous=worker.node;worker.node=worker.target;worker.target=null;
     }else{
      worker.x+=dx/distance*step;worker.z+=dz/distance*step;
     }
    }
    Needs.tick(worker,dt);
    const {hunger,thirst,toilet,mood}=worker;
    Object.assign(worker.record,{hunger,thirst,toilet,mood});
   }
  }

  return {workers,sync,hire,setPatrol,tick};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStaff;

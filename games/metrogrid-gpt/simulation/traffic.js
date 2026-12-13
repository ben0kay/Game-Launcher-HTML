'use strict';
const MetroTraffic=(function simulationFactory(config,routing,paths,rules){
 const opt=config.traffic,colors=["#e5e5da","#b34c48","#4d82af","#d9af48","#8a9199","#478f83"];
 class Traffic{
  constructor(network,rng=Math.random){this.network=network;this.rng=rng;this.router=new routing.Router(network,rng);this.enabled=false;this.cars=[];this.time=0;this.acc=0;this.spawnIn=0;this.nextId=1;this.completed=0;this.spawned=0;this.removed=0;this.reservations=new Map();this.pathCache=new WeakMap();}
  toggle(on){this.enabled=!!on;this.acc=0;if(!on){this.cars.length=0;this.reservations.clear();}else this.spawnIn=0;}
  phase(j){const phases=j.signalPhases;if(!phases.length)return {greenMovementIds:[],approachId:null,state:"red"};const cycle=phases.reduce((n,p)=>n+p.greenSeconds+p.amberSeconds+p.allRedSeconds,0);let t=this.time%cycle;
   for(const p of phases){if(t<p.greenSeconds)return {greenMovementIds:p.movementIds,approachId:p.approachId,state:"green"};t-=p.greenSeconds;if(t<p.amberSeconds)return {greenMovementIds:[],approachId:p.approachId,state:"amber"};t-=p.amberSeconds;if(t<p.allRedSeconds)return {greenMovementIds:[],approachId:null,state:"red"};t-=p.allRedSeconds;}return {greenMovementIds:[],approachId:null,state:"red"};}
  release(car){if(car.connector&&this.reservations.get(car.nodeId)===car.id)this.reservations.delete(car.nodeId);}
  discard(car){this.release(car);car.done=true;this.removed++;}
  applyChange(change){
   if(!change||change.rulesOnly)return;
   const ids=new Set([...change.removedEdgeIds,...change.updatedEdgeIds]),nodes=new Set(change.affectedNodeIds);
   for(const car of this.cars)if(car.route.slice(car.i).some(l=>ids.has(l.edgeId)||nodes.has(l.fromId)||nodes.has(l.toId)))this.discard(car);
   this.cars=this.cars.filter(c=>!c.done);
  }
  lanePath(lane){const a=this.network.nodes.get(lane.fromId),b=this.network.nodes.get(lane.toId),j1=this.network.junctions.get(lane.fromId),j2=this.network.junctions.get(lane.toId);const key=[a?.edges.size,b?.edges.size,j1?.radius||0,j2?.radius||0].join('|');const old=this.pathCache.get(lane);if(old?.key===key)return old.path;const path=paths.lanePath(this.network,lane);this.pathCache.set(lane,{key,path});return path;}
  pose(car,out={}){return paths.sample(car.path,car.distance,out);}
  entryClear(laneId,occupants,except){
   const min=opt.carLength+opt.followingGap;
   return !(occupants.get(laneId)||[]).some(c=>c!==except&&!c.connector&&!c.done&&c.distance<min)&&!this.cars.some(c=>!c.done&&c!==except&&c.connector&&c.route[c.i+1]?.id===laneId);
  }
  spawn(occupants){
   if(this.cars.length>=opt.maxCars)return;
   for(const portal of this.network.entrances.values()){
    if(!portal.allowsArrival||!portal.allowsDeparture)continue;
    const route=this.router.trip(portal);if(!route?.length||!this.entryClear(route[0].id,occupants))continue;
    const path=this.lanePath(route[0]);if(!path)continue;
    const car={id:this.nextId++,route,i:0,path,distance:0,speed:0,connector:false,nodeId:null,wait:0,waitingAt:null,color:colors[Math.floor(this.rng()*colors.length)%colors.length],done:false};
    this.cars.push(car);this.spawned++;break;
   }
  }
  canEnter(car,occupants){
   const lane=car.route[car.i],next=car.route[car.i+1],nodeId=lane.toId;
   if(!next||this.reservations.has(nodeId)||!this.entryClear(next.id,occupants,car))return false;
   const j=this.network.junctions.get(nodeId);
   if(!j)return this.router.next(lane,true).some(l=>l.id===next.id);
   const move=j.movements.find(m=>m.fromLaneId===lane.id&&m.toLaneId===next.id);if(!move)return false;
   const approach=j.approaches.find(a=>a.id===move.fromApproachId),arrived=car.waitingAt??this.time;
   let priorityClear=true;
   for(const a of j.approaches){
    if(a.id===approach.id)continue;
    for(const l of a.incoming)for(const other of occupants.get(l.id)||[]){
     if(other.done)continue;const near=other.path.length-other.distance;
     if(approach.yieldRequired&&a.control==="priority"&&near<Math.max(9,other.speed*2)){priorityClear=false;break;}
     if(approach.yieldRequired&&a.yieldRequired&&other.waitingAt!=null&&(other.waitingAt<arrived||other.waitingAt===arrived&&other.id<car.id)){priorityClear=false;break;}
    }
   }
   return rules.admission(j,move.id,{stopped:car.wait>=opt.stopSeconds,priorityClear,conflictsClear:true,exitClear:true,greenMovementIds:this.phase(j).greenMovementIds}).allowed;
  }
  step(dt){
   this.time+=dt;const occupants=new Map();
   for(const c of this.cars)if(!c.connector&&!c.done){const id=c.route[c.i].id;let list=occupants.get(id);if(!list)occupants.set(id,list=[]);list.push(c);}
   for(const list of occupants.values())list.sort((a,b)=>b.distance-a.distance);
   this.spawnIn-=dt;if(this.spawnIn<=0){this.spawnIn=opt.spawnSeconds;this.spawn(occupants);}
   const gap=opt.carLength+opt.followingGap;
   // Front-to-back lane following; connectors reserve their entire node.
   for(const list of occupants.values())for(let i=0;i<list.length;i++){
    const car=list[i];if(car.done)continue;
    const lane=car.route[car.i],edge=this.network.edges.get(lane.edgeId);
    if(edge!==lane.edge){this.discard(car);continue;}
    const next=car.route[car.i+1],remaining=car.path.length-car.distance;
    let available=remaining;
    if(i>0&&!list[i-1].done){const leader=list[i-1],front=leader.connector?car.path.length+leader.distance:leader.distance;available=Math.max(0,Math.min(available,front-car.distance-gap));}
    const speed=(edge.speedLimitKph??config.type(edge.typeId).speedKph)/3.6;
    const nextPath=next&&this.lanePath(next);let rolling=0;
    if(nextPath&&this.network.nodes.get(lane.toId)?.edges.size===2&&!this.reservations.has(lane.toId)&&available>=remaining-1e-5&&this.entryClear(next.id,occupants,car)){
     const a=paths.sample(car.path,car.path.length),b=paths.sample(nextPath,0),dot=a.ux*b.ux+a.uz*b.uz,offset=Math.abs((b.x-a.x)*a.uz-(b.z-a.z)*a.ux);
     if(dot>.995&&offset<.3)rolling=Math.min(speed,(next.edge.speedLimitKph??config.type(next.edge.typeId).speedKph)/3.6);
    }
    const target=Math.min(speed,Math.sqrt(rolling*rolling+2*opt.braking*available));
    car.speed=Math.min(target,car.speed+opt.acceleration*dt);
    car.distance+=Math.min(available,car.speed*dt);
    if(car.path.length-car.distance>.04){car.wait=0;car.waitingAt=null;continue;}
    car.distance=car.path.length;if(!rolling)car.speed=0;car.wait+=dt;if(car.waitingAt==null)car.waitingAt=this.time;
    if(!next){car.done=true;this.completed++;continue;}
    if(!this.canEnter(car,occupants)){car.speed=0;continue;}
    const connector=nextPath&&paths.connector(car.path,nextPath);
    if(!connector){this.discard(car);continue;}
    car.connector=true;car.nodeId=lane.toId;this.reservations.set(car.nodeId,car.id);car.nextPath=nextPath;car.path=connector;car.distance=0;car.connectorLimit=rolling||opt.turnSpeed;car.speed=Math.min(car.speed,car.connectorLimit);
   }
   for(const car of this.cars)if(!car.done&&car.connector){
    const l=car.route[car.i],n=car.route[car.i+1];
    const speed=Math.min(car.connectorLimit,(l.edge.speedLimitKph??config.type(l.edge.typeId).speedKph)/3.6,(n.edge.speedLimitKph??config.type(n.edge.typeId).speedKph)/3.6);
    car.speed=Math.min(speed,car.speed+opt.acceleration*dt);car.distance=Math.min(car.path.length,car.distance+car.speed*dt);
    if(car.distance>=car.path.length-1e-5){this.release(car);car.i++;car.path=car.nextPath;car.nextPath=null;car.distance=0;car.connector=false;car.nodeId=null;car.wait=0;car.waitingAt=null;}
   }
   if(this.cars.some(c=>c.done))this.cars=this.cars.filter(c=>!c.done);
  }
  advance(dt){if(!this.enabled)return false;this.acc=Math.min(this.acc+Math.max(0,dt),.15);let steps=0;while(this.acc>=opt.stepSeconds&&steps<5){this.step(opt.stepSeconds);this.acc-=opt.stepSeconds;steps++;}return steps>0;}
 }
 return {Traffic};
})(MetroConfig,MetroTrafficRouting,MetroTrafficPaths,MetroJunctionRules);

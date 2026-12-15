'use strict';
// Lightweight frontage logistics. Shared compiled road segments, lane waypoints and parking stalls; no road pathfinding.
const ParkTransport=(function createForMap(M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js')){
 const F=M.FRONTAGE;
 const Demand=typeof ParkArrivalDemand!=='undefined'?ParkArrivalDemand:require('./arrival-demand.js');
 const Calendar=typeof ParkCalendar!=='undefined'?ParkCalendar:require('../time-climate/calendar.js');
 const point=(x,z)=>({x,z}),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const colors=['#d9685c','#518bb7','#e7bc65','#69988b','#d4dce5','#a18bc4'];
 function route(points){const result=[points[0]];for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],c=points[i+1],r=Math.min(2.1,dist(a,b)*.38,dist(b,c)*.38);if(r<.01)continue;const p=point(b.x+(a.x-b.x)*r/dist(a,b),b.z+(a.z-b.z)*r/dist(a,b)),q=point(b.x+(c.x-b.x)*r/dist(b,c),b.z+(c.z-b.z)*r/dist(b,c));result.push(p);for(let j=1;j<=5;j++){const t=j/5,u=1-t;result.push(point(u*u*p.x+2*u*t*b.x+t*t*q.x,u*u*p.z+2*u*t*b.z+t*t*q.z))}}result.push(points.at(-1));return result}
 const {roadZ,bayZ,roadFar,bayFar,taperLeft,taperRight,bayLeft,bayRight,gateX,gateZ,parkingX}=F;
 const regularSlots=M.PARKING_SLOTS.filter(s=>!s.accessible).sort((a,b)=>Math.abs(a.x-parkingX)+a.z*.18-Math.abs(b.x-parkingX)-b.z*.18);
 const physicalLimit=regularSlots.length+1;
 const carLane=roadZ+F.roadWidth/4,coachLane=roadZ-F.roadWidth/4,drivewayEntry=(roadFar+F.parkingNear)/2;
 function carIn(s){return [point(M.LAND.minX-8,carLane),point(s.drive-7,carLane),point(s.drive,drivewayEntry),point(s.drive,s.aisle),point(s.x,s.aisle),point(s.x,s.z)]}
 // Opposite lanes follow the same optional east bend as the static road.
 const east=F.eastRoadX,laneOffset=F.roadWidth/4;
 const carExit=east===undefined?[point(M.LAND.maxX+8,carLane)]:[point(east+laneOffset,carLane),point(east+laneOffset,F.roadNorthZ-8)];
 const coachApproach=east===undefined?[point(M.LAND.maxX+12,coachLane)]:[point(east-laneOffset,F.roadNorthZ-12),point(east-laneOffset,coachLane)];
 function carOut(s){return [point(s.x,s.z),point(s.x,s.aisle),point(s.drive,s.aisle),point(s.drive,drivewayEntry),point(s.drive+7,carLane),...carExit]}
 function coachIn(x){return [...coachApproach,point(taperRight+4,coachLane),point(bayRight-3,bayZ),point(x,bayZ)]}
 function coachOut(x){return [point(x,bayZ),point(bayLeft+3,bayZ),point(taperLeft-4,coachLane),point(M.LAND.minX-12,coachLane)]}
 function walkCar(s){return [point(s.x,s.z+(s.aisle>s.z?2.8:-2.8)),point(s.x,s.aisle),point(parkingX,s.aisle),point(gateX,drivewayEntry-1),point(gateX,bayFar),point(gateX,gateZ+1)]}
 function walkCoach(x){return [point(x,F.bayNear),point(x,F.bayNear-.8),point(gateX,F.bayNear-.8)]}
 const Parking=typeof ParkParkingOperations!=='undefined'?ParkParkingOperations:require('./parking-operations.js');
 const parkingPlan=Parking.compile(M,{carIn,carOut,walkCar,regularSlots});
 function create({random=Math.random,limit=8,coachEvery=Calendar.toSimulationSeconds(52),arrivalDemand=null,park=null}={}){
  const demand=arrivalDemand?Demand.create({random,...arrivalDemand}):null;
  const expandable=!!(demand&&park&&M.infrastructure&&limit===physicalLimit);
  const parking=parkingPlan.create(expandable?()=>M.infrastructure.completedAssets(park):undefined);
  const vehicleLimit=()=>expandable?parking.capacity+1:limit;
  let vehicles=[],serial=0,clock=0,lastCoach=-coachEvery+Calendar.toSimulationSeconds(18),carCount=0,coachCount=0,passengers=0;
  const pick=a=>a[Math.min(a.length-1,Math.floor(random()*a.length))];
  function start(v,points,state){v.route=route(points);v.index=1;v.state=state;v.x=points[0].x;v.z=points[0].z;v.heading=Math.atan2(v.route[1].x-v.x,v.route[1].z-v.z)}
  function advance(v,dt){let left=dt*(v.type==='coach'?12:15);while(left>0&&v.index<v.route.length){const q=v.route[v.index],dx=q.x-v.x,dz=q.z-v.z,d=Math.hypot(dx,dz);if(d>.0001){v.heading=Math.atan2(dx,dz);const step=Math.min(d,left);v.x+=dx/d*step;v.z+=dz/d*step;left-=step}if(d<.0001||Math.hypot(q.x-v.x,q.z-v.z)<.001){v.x=q.x;v.z=q.z;v.index++}else break}return v.index>=v.route.length}
  // Legacy finite-room callers retain their original serialized dispatch; ordinary demand is parallel.
  const legacyBusy=()=>!demand&&vehicles.some(v=>v.type==='car'&&(v.state==='inbound'||v.state==='outbound'));
  function dispatchCoach(free,starter=false){
   if(vehicles.length>=vehicleLimit()||free<7||vehicles.some(v=>v.type==='coach'))return false;
   const count=Math.min(free,10+Math.floor(random()*5)),stop=F.coachStops[F.activeCoachStop];
   const v={id:++serial,type:'coach',color:1,count,stop,unloaded:false,wait:0,walk:walkCoach(stop)};
   if(starter)v.starter=true;
   start(v,coachIn(stop),'inbound');vehicles.push(v);lastCoach=clock;coachCount++;return true;
  }
  function dispatchCar(free){
   if(vehicles.length>=vehicleLimit()||free<2||legacyBusy()||clock<2||vehicles.filter(v=>v.type==='car').length>=vehicleLimit()-1)return false;
   const entry=parking.reserve(random,!expandable);if(!entry)return false;
   const count=Math.min(free,2+Math.floor(random()*4)),v={id:++serial,type:'car',color:Math.floor(random()*colors.length),count,slot:entry.slot,parking:entry,unloaded:false,wait:0,walk:entry.walk};
   start(v,entry.inbound,'inbound');vehicles.push(v);carCount++;return true;
  }
  function tick(dt,{room=demand?Infinity:0,admissionRoom=Infinity,gate=false,unload=()=>0,groupPresent=()=>false}={}){
   clock+=dt;const reserved=()=>vehicles.reduce((n,v)=>n+(v.unloaded?0:v.count),0);
   // Ordinary demand permits concurrent car movements; parking slots remain exclusive. Coaches use a separate stop.
   for(const v of vehicles){
    if(v.state==='inbound'||v.state==='outbound'){
     if(!advance(v,dt))continue;
     if(v.state==='outbound'){parking.release(v.parking);v.state='gone';continue}
     v.state='stopped';v.wait=0;
    }
    if(v.state==='stopped'){
     v.wait+=dt;if(v.wait<1.1)continue;
     if(!gate){if(v.wait>12){v.unloaded=true;v.state='parked';if(demand){v.wait=0;demand.cancelled(v.starter)}}continue}
     if(admissionRoom<v.count)continue;
     const n=unload(v);if(n!==v.count)continue;v.unloaded=true;room-=n;admissionRoom-=n;passengers+=n;parking.unloaded(v.parking,n);v.state='parked';v.wait=0;demand?.unloaded(v.starter);
    }
    if(v.state==='parked'){
     v.wait+=dt;
     if(v.type==='coach'&&v.wait>=2.5){start(v,coachOut(v.stop),'outbound');continue}
     if(v.type==='car'&&v.wait>=4&&!groupPresent(v.id)&&!legacyBusy()){start(v,v.parking.outbound,'outbound')}
    }
   }
   vehicles=vehicles.filter(v=>v.state!=='gone');
   // Explicit finite-room mode remains for legacy/test callers only.
   const free=Math.min(room,admissionRoom)-reserved();
   if(demand){
    const request=demand.advance(dt,gate);
    if(request&Demand.STARTER){if(dispatchCoach(free,true))demand.dispatched(Demand.STARTER);else demand.rejected(Demand.STARTER);return}
    if(request&Demand.COACH){if(dispatchCoach(free))demand.dispatched(Demand.COACH);else demand.rejected(Demand.COACH)}
    if(request&Demand.CAR){if(dispatchCar(Math.min(room,admissionRoom)-reserved()))demand.dispatched(Demand.CAR);else demand.rejected(Demand.CAR)}
   }else{
    if(!gate||vehicles.length>=limit||free<2)return;
    if(clock-lastCoach>=coachEvery&&dispatchCoach(free))return;
    dispatchCar(free);
   }
  }
  return {tick,parkingStats:id=>parking.stats(id,vehicles),get parkingCapacity(){return parking.capacity},recordAdmission:group=>demand?.admitted(group),get vehicles(){return vehicles},stats:()=>({cars:carCount,coaches:coachCount,passengers,parked:vehicles.filter(v=>v.state==='parked'&&v.type==='car').length,...(demand?{demand:demand.stats()}: {})})}
 }
 return {createForMap,create,colors,physicalLimit,carIn,carOut,coachIn,coachOut,walkCar,walkCoach,route};
})();
if(typeof module!=='undefined')module.exports=ParkTransport;

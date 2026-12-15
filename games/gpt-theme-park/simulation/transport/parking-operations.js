'use strict';
// Map-scoped immutable parking routes; session-scoped exclusive reservations.
const ParkParkingOperations=(()=>{
 const point=(x,z,y)=>y===undefined?{x,z}:{x,z,y};
 const withY=(p,y)=>point(p.x,p.z,y);
 function compile(M,{carIn,carOut,walkCar,regularSlots}){
  const F=M.FRONTAGE,map=M.MAP,offset=F.roadWidth/4,lane=F.roadZ+offset,east=F.eastRoadX;
  const starter=regularSlots.map(slot=>({id:'starter:'+slot.row+':'+slot.x,siteId:'starter-parking',slot,inbound:carIn(slot),outbound:carOut(slot),walk:walkCar(slot)}));
  const lots=new Map([['starter-parking',starter]]);
  const bridges=new Map((map?.pedestrianBridges??[]).map(b=>[b.parkingSiteId,b]));
  const outerZ=F.bayNear-1;
  for(const site of map?.transportSites??[]){
   if(site.type!=='parking'||!bridges.has(site.id))continue;
   const bridge=bridges.get(site.id),road=F.roadSegments.find(r=>r.id===site.roadId);
   if(!road||!['x','z'].includes(road.axis)||road.axis==='z'&&east===undefined)continue;
   const world=(u,v)=>road.axis==='x'?point(site.along+u,site.edge+v):point(site.edge+v,site.along-u);
   const end=east===undefined?[point(M.LAND.maxX+8,lane)]:[point(east+offset,lane),point(east+offset,F.roadNorthZ-8)];
   const start=point(M.LAND.minX-8,lane),bend=point(east+offset,lane);
   const walkway=[withY(bridge.outerLanding,0),withY(world(0,bridge.deckHalf-road.width/2),bridge.clearance+bridge.deckThickness),withY(world(0,-bridge.deckHalf-road.width/2),bridge.clearance+bridge.deckThickness),withY(bridge.innerLanding,0)];
   const promenade=[point(bridge.innerLanding.x,outerZ),point(F.gateX,outerZ)];
   const slots=site.stalls.filter(s=>!s.local.accessible).map(s=>{
    const l=s.local,drive=world(l.drive,0),aisle=world(l.drive,l.aisle),stall=point(s.x,s.z);
    const before=world(l.drive-7,-offset),after=world(l.drive+7,-offset);
    return {id:s.id,siteId:site.id,slot:s,
     inbound:[start,...(road.axis==='z'?[bend]:[]),before,drive,aisle,s.aisle,stall],
     outbound:[stall,s.aisle,aisle,drive,after,...(road.axis==='z'?[end.at(-1)]:end)],
     walk:[world(l.x,l.z+(l.aisle>l.z?2.8:-2.8)),s.aisle,world(0,l.aisle),...walkway,...promenade,point(F.gateX,F.gateZ+1)]};
   });
   if(slots.length)lots.set(site.id,slots);
  }
  function create(getCompleted=()=>null){
   let previous=undefined,active=[],free=new Set(),enabled=new Set(),byId=new Map();
   const claims=new Map(),totals=new Map();
   function sync(){
    const completed=getCompleted();if(completed===previous)return;previous=completed;
    const built=new Set((completed??[]).map(s=>s.id));enabled=new Set(['starter-parking']);
    for(const id of lots.keys())if(id!=='starter-parking'&&built.has(id)&&built.has(bridges.get(id)?.id))enabled.add(id);
    active=[...enabled].flatMap(id=>lots.get(id));byId=new Map(active.map(s=>[s.id,s]));
    free=new Set(active.filter(s=>!claims.has(s.id)).map(s=>s.id));
   }
   function reserve(random,legacy=false){
    sync();if(!free.size)return null;
    const choices=legacy?active.filter(s=>free.has(s.id)).slice(0,12).map(s=>s.id):[...free];
    const id=choices[Math.min(choices.length-1,Math.floor(random()*choices.length))],entry=byId.get(id);
    free.delete(id);claims.set(id,entry);return entry;
   }
   function release(entry){if(entry&&claims.delete(entry.id)&&byId.has(entry.id))free.add(entry.id);}
   function unloaded(entry,count){if(entry)totals.set(entry.siteId,(totals.get(entry.siteId)??0)+count);}
   function stats(id,vehicles){
    sync();const entries=lots.get(id);if(!entries)return null;
    let occupied=0,parked=0,incoming=0,departing=0;
    for(const v of vehicles)if(v.parking?.siteId===id){occupied++;if(v.state==='parked')parked++;else if(v.state==='outbound')departing++;else incoming++;}
    const capacity=enabled.has(id)?entries.length:0;
    return {capacity,occupied,parked,incoming,departing,available:Math.max(0,capacity-occupied),passengers:totals.get(id)??0,operational:enabled.has(id)};
   }
   sync();return {reserve,release,unloaded,stats,get capacity(){sync();return active.length}};
  }
  return {create,lots};
 }
 return {compile};
})();
if(typeof module!=='undefined')module.exports=ParkParkingOperations;

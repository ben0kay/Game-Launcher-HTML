'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/gpt-theme-park'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
// Isolated actual visitor loop with deterministic facility/transport collaborators.
// This covers ordering, RNG, timer/need arithmetic, removal and transport membership;
// full park/provider integration is exercised separately by the existing visitor tests.
function modules(){
 const ctx=vm.createContext({
  ParkModel:{FRONTAGE:{roadZ:3},TILE:2,KEY_COUNT:3,gateKeys:[0],publicPath:()=>true,tileKey:b=>b.x,adjacentKeys:k=>k===0?[1]:k===1?[0,2]:[1],items:{}},
  ParkMovement:{center:k=>({x:k*2,z:0}),walk(g,d,dt){if(!d)return false;g.walk+=dt;const dx=d.x-g.x,dz=d.z-g.z,dist=Math.hypot(dx,dz);if(dist<=g.pace*dt){g.x=d.x;g.z=d.z;return true}g.x+=dx/dist*g.pace*dt;g.z+=dz/dist*g.pace*dt;return false}},
  ParkRouteChoice:{build:()=>({distance:[0,1,2],next:[-1,0,1],reachable:[0,1,2]}),choose:(route,k)=>route[k]},
  ParkVisitorRoute:{},ParkWalkingWaypoints:{create:()=>({destination:g=>({x:g.target*2,z:0}),arrived(){},preciseNodes:()=>[]})},
  ParkSceneryInfluence:{create:()=>({rebuild(){},at:()=>.6})},ParkQueuePatience:{},ParkVisitorThoughts:{thoughts:{}},
  ParkRides:{create:()=>({})},ParkShops:{create:()=>({})},ParkCarnival:{create:()=>({})},
  ParkFacilities:{createDemand:()=>({advance(){}}),create:()=>({amenities:{},sync(){},all:()=>[]})},
  ParkVisitorMemories:{record(){}},
  ParkVisitorActivities:{profileFor:g=>g.stage==='wandering'?'walking':null,install:()=>({setRideOpen(){},previewDecision(){}})},
  ParkTransport:{create(){let ticks=0,groups=[],events=[];return {tick(dt,{gate,room,unload,groupPresent}){ticks++;if(ticks===4&&gate&&room>=3){events.push(groupPresent(1));if(unload({id:1,type:'car',count:3,walk:[{x:0,z:0}]}))groups.push(1);events.push(groupPresent(1))}if(ticks===8&&gate&&room>=3){if(unload({id:2,type:'car',count:3,walk:[{x:0,z:0}]}))groups.push(2)}for(const id of groups)events.push(groupPresent(id))},stats:()=>({ticks,groups:groups.slice(),present:events.slice(-4)})}}},
 });
 for(const p of ['simulation/visitors/behaviour-settings.js','simulation/visitors/activity-planner.js','simulation/visitors/needs.js','simulation/visitors/visitors.js'])vm.runInContext(read(p),ctx);
 return vm.runInContext('({V:ParkVisitors,N:ParkNeeds,B:ParkVisitorBalance})',ctx);
}
function capture(vehicleArrivals,profile=false,detailed=false){
 const {V}=modules();let seed=98214,calls=0,removed=[],crossings=[],open=true,hash=2166136261;
 const random=()=>{calls++;return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296};
 const sim=V.create({random,cap:36,vehicleArrivals,parkOpen:()=>open,onVisitorRemoved:g=>removed.push(g.id),onGateCrossing:v=>crossings.push(v)});
 sim.updateNetwork([{x:0},{x:1},{x:2}]);sim.spawnGuests(12);
 const counters={};const profiler=profile?{mark:()=>0,end(){},count(k,v){counters[k]=(counters[k]??0)+v}}:null;
 function mix(value){const s=JSON.stringify(value);for(let i=0;i<s.length;i++)hash=Math.imul(hash^s.charCodeAt(i),16777619)}
 for(let i=0;i<1800;i++){
  if(i===1100)open=false;if(i===1450)open=true;
  if(i===300)for(const g of sim.guests){g.hunger=96;g.thirst=96;g.stamina=4;g.mood=35}
  sim.tick([.016,.033,.1,.2,.4][i%5],profiler,i%80<40,detailed);
  if(i%11===0)mix([sim.stats(),sim.guests.map(g=>[g.id,g.stage,g.node,g.target,g.x,g.z,g.heading,g.walk,g.hunger,g.thirst,g.toilet,g.stamina,g.mood,g.boredom,g.elapsed,g.money,g.thought,g.visitTime,g.criticalNeed,g.criticalFor,g.departureReason,g.groupId,g.cooldown,g.fullRideCooldown,g.shopCooldown,g.rideDecisionCooldown,g.recreationCooldown,g.carnivalCooldown]),sim.transport?.stats(),calls,seed]);
 }
 if(profile){assert(counters.visitorSteps>1800);assert(counters.visitorUpdates>0);assert(detailed?counters.visitorSampledPeople>0:counters.visitorSampledPeople===0);assert(counters.visitorSampledPeople<counters.visitorUpdates)}
 return {hash:hash>>>0,calls,removed:removed.length,crossings:crossings.length,arrivals:sim.stats().arrivals,departures:sim.stats().departures};
}
function needsCapture(){
 const {N,B}=modules();let hash=2166136261;
 for(const profile of Object.keys(B.needProfiles))for(const initial of [0,20,55,96,100])for(const scenery of [0,.45,1]){
  const g={stage:'wandering',hunger:initial,thirst:initial,toilet:initial,stamina:100-initial,mood:60,boredom:initial,elapsed:initial/2,patience:28,needPace:.65,personality:{appetite:1.1,staminaUse:1.2,recovery:.8},sceneryAppreciation:.35};
  for(let i=0;i<45;i++){if(i===17)g.personality.appetite=.83;if(i===21)N.relieve(g,'hunger',25);N.tick(g,[.016,.033,.1,.2][i%4],profile,scenery);const s=JSON.stringify(g);for(let k=0;k<s.length;k++)hash=Math.imul(hash^s.charCodeAt(k),16777619)}
 }
 return hash>>>0;
}
// Fingerprints captured from pre-FOUND-04 code at 5eab29b.
const expected=[{"hash":894671911,"calls":9640,"removed":73,"crossings":166,"arrivals":93,"departures":73},{"hash":3197898797,"calls":2106,"removed":18,"crossings":36,"arrivals":18,"departures":18},857669201];
assert.deepEqual([capture(false),capture(true),needsCapture()],expected);
assert.deepEqual(capture(true,true),expected[1],'coarse profiling does not alter visitor behavior');
assert.deepEqual(capture(true,true,true),expected[1],'detailed profiling does not alter visitor behavior');
console.log('FOUND-04 seeded isolated visitor, transport membership and shared needs parity passed.');

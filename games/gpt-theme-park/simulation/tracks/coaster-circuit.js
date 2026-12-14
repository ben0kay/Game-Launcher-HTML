'use strict';
// COASTER-05A: compile paid, closed pillar circuits, never from a cursor
// preview. World-coordinate samples already include station rotation.
// Shape validity is NOT an admission/clearance certificate.
const ParkCustomCoasterCircuit=(()=>{
 const Core=typeof ParkTrackCore!=='undefined'?ParkTrackCore:require('./track-core.js');
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 const tangent=p=>[Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),Math.cos(p.yaw)*Math.cos(p.pitch)];
 const same=(a,b)=>a&&b&&gap(a,b)<1e-7;
 function compile(profile,ends,records){
  const train=profile?.train,motion=profile?.trainMotion;
  if(!train||!motion||!ends?.entry||!ends?.exit||!records?.length)return null;
  const {entry,exit}=ends,lane=gap(entry,exit),tail=(train.cars-1)*train.carSpacing;
  if(!Number.isFinite(lane)||lane<tail+2*train.halfLength||Math.abs(entry.y-exit.y)>1e-7||
     !same(records[0].a,exit)||!same(records.at(-1).end,entry))return null;
  const direction=[(exit.x-entry.x)/lane,0,(exit.z-entry.z)/lane];
  if([entry,exit].some(p=>Math.abs(p.pitch)>1e-7||Math.abs(p.bank??0)>1e-7||tangent(p).some((v,i)=>Math.abs(v-direction[i])>1e-7)))return null;
  const points=[],steps=Math.max(2,Math.ceil(lane));
  // Station path goes from returning socket to outgoing socket, just as
  // the fixed rail art does. Keep the first and last sample unique.
  for(let i=0;i<=steps;i++){
   const t=i/steps;
   points.push({x:entry.x+(exit.x-entry.x)*t,y:entry.y,z:entry.z+(exit.z-entry.z)*t,bank:0,tangentHint:direction});
  }
  for(let i=0;i<records.length;i++){
   const r=records[i],samples=r.section?.samples;
   if(r.issue||r.groundClear===false||!samples||samples.length<2||!same(r.a,samples[0])||!same(r.end,samples.at(-1))||
      i>0&&!same(records[i-1].end,r.a))return null;
   // Give joins the exact authored tangent. The remaining frames use
   // Track Core's existing bank interpolation over authoritative samples.
   for(let j=1;j<samples.length;j++){
    if(i===records.length-1&&j===samples.length-1)continue;
    points.push(j===samples.length-1?{...samples[j],tangentHint:tangent(r.end)}:samples[j]);
   }
  }
  let length=0;
  for(let i=0;i<points.length;i++)length+=gap(points[i],points[(i+1)%points.length]);
  // Center the entire parked train, not just its leading car, in the lane.
  const stop=(lane+tail)/2;
  const zone={before:stop+train.halfLength,after:lane-stop+tail+train.halfLength,speed:motion.stationSpeed};
  if(zone.before+zone.after>=length)return null;
  const speeds={...motion,steps:Math.min(8192,Math.max(512,Math.ceil(length*4)))};
  try{
   const c=Core.createCircuit({points,station:stop,cars:train.cars,carSpacing:train.carSpacing,speeds,stationZone:zone});
   return Object.freeze({length:c.length,duration:c.nominalDuration,cars:c.cars,carSpacing:c.carSpacing,station:stop,stationLength:lane,
    // localPose is already world-space for this compiler. Do not apply
    // the fixed-preset station rotation/translation a second time.
    pose:(car,phase=0)=>Number.isInteger(car)&&car>=0&&car<c.cars&&Number.isFinite(phase)?c.localPose(car,phase):null,
    distance:c.progress});
  }catch(error){if(error instanceof RangeError||error instanceof TypeError)return null;throw error}
 }
 function create(construction){
  const cache=new WeakMap();
  function get(build){
   const route=build?.coasterRoute;
   if(!route?.closed)return null;
   const profile=construction.profile(build);
   const prior=cache.get(build);
   if(prior?.route===route&&prior.profile===profile)return prior.circuit;
   const circuit=compile(profile,construction.sockets(build),construction.geometry(build));
   cache.set(build,{route,profile,circuit});return circuit;
  }
  return {get};
 }
 return {compile,create};
})();
if(typeof module!=='undefined')module.exports=ParkCustomCoasterCircuit;

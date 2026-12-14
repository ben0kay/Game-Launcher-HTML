'use strict';
// COASTER-05A: compile paid, closed pillar circuits, never from a cursor
// preview. World-coordinate samples already include station rotation.
// Shape validity is NOT an admission/clearance certificate.
const ParkCustomCoasterCircuit=(()=>{
 const Core=typeof ParkTrackCore!=='undefined'?ParkTrackCore:require('./track-core.js');
 const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 const tangent=p=>[Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),Math.cos(p.yaw)*Math.cos(p.pitch)];
 const same=(a,b)=>a&&b&&gap(a,b)<1e-7;
 // Audit the actual interpolated pose path once, at synchronization. A
 // bound on normalized tangent/side interpolation encloses motion between
 // checks. Split at both cars' sample boundaries before checking separation.
 const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
 const difference=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 const position=p=>[p.x,p.y,p.z];
 const wrap=(n,length)=>((n%length)+length)%length;
 function certify(c,profile,lane,ends,sections,records){
  const body=profile.trainClearance;
  if(!body||!lane)return {code:'train-contract',reason:'Train and station geometry need a registered clearance contract'};
  const {halfWidth:w,halfLength:l,above,below}=body;
  const adjacentOverlap=body.adjacentOverlap??0;
  function locate(a,b,index){
   const source=sections[index];
   const lo=c.distances[index],length=c.distances[index+1]-lo;
   const t=d=>(source.step+Math.max(0,Math.min(1,(d-lo)/length)))/source.steps;
   return {sectionId:source.id,pillarIds:source.pillarIds,interval:[t(a),t(b)]};
  }
  const segment=sections.map((_,i)=>{
   const a=c.samples[i];
   const b=c.samples[(i+1)%c.samples.length],length=c.distances[i+1]-c.distances[i];
   const df=difference(a.tangent,b.tangent),ds=difference(a.side,b.side);
   // Unit-vector interpolation has norm >= sqrt(1-delta²/4).
   // Orthogonalizing the side introduces the additional tangent terms.
   const nf=Math.sqrt(1-df*df/4),ns=Math.sqrt(1-ds*ds/4);
   const skew=Math.min(1,(df+ds)*.5/(nf*ns));
   if(!Number.isFinite(skew)||skew>=.7)return Infinity;
   const f=df/nf,s=(2*ds/ns+(1+skew)*f)/Math.sqrt(1-skew*skew);
   return 1+(l*f+w*s+Math.max(above,below)*(s+f))/length;
  });
  const abrupt=segment.findIndex(rate=>!Number.isFinite(rate));
  if(abrupt>=0)return {code:'train-tangent',reason:'Track turns too abruptly for a train',
   ...locate(c.distances[abrupt],c.distances[abrupt+1],abrupt)};
  const range=(pose,axis,pad)=>{
   const r=dot(position(pose),axis),h=dot(pose.up,axis);
   const extent=w*Math.abs(dot(pose.side,axis))+l*Math.abs(dot(pose.forward,axis))+pad;
   return [r+Math.min(-below*h,above*h)-extent,r+Math.max(-below*h,above*h)+extent];
  };
  const x=[1,0,0],y=[0,1,0],z=[0,0,1],origin=position(ends.entry);
  const stationLength=gap(ends.entry,ends.exit);
  const forward=position(ends.exit).map((v,i)=>(v-origin[i])/stationLength);
  const side=[-forward[2],0,forward[0]],start=dot(origin,forward),center=dot(origin,side);
  const finish=dot(position(ends.exit),forward);
  const supports=new Map(),cell=(x,z)=>x+':'+z;
  if(body.checkSupports!==false)for(const {section,end} of records)for(const base of section.supports??[]){
   const volume={...base,maxY:base.maxY-body.supportGap,pillarId:end.id};
   for(let Z=Math.floor(base.minZ/2);Z<=Math.floor(base.maxZ/2);Z++)for(let X=Math.floor(base.minX/2);X<=Math.floor(base.maxX/2);X++){
    const key=cell(X,Z);if(!supports.has(key))supports.set(key,[]);supports.get(key).push(volume);
   }
  }
  const disjoint=(r,min,max)=>r[0]>max||r[1]<min;
  function trackIssue(p,pad){
   const height=range(p,y,pad);
   if(height[0]<0)return {code:'train-ground',reason:'Train dips below ground'};
   const axial=range(p,forward,pad);
   const lateral=range(p,side,pad);
   if(body.checkStation!==false&&!disjoint(axial,start,finish)&&!disjoint(lateral,center-lane.left,center+lane.right)&&!disjoint(height,0,lane.roof)){
    if(lateral[0]<center-lane.halfWidth||lateral[1]>center+lane.halfWidth||
       height[0]<lane.floor||height[1]>lane.ceiling)return {code:'train-station',reason:'Train does not clear the station platforms or portal'};
   }
   if(body.checkSupports===false)return null;
   const across=range(p,x,pad),depth=range(p,z,pad);
   for(let Z=Math.floor(depth[0]/2);Z<=Math.floor(depth[1]/2);Z++)for(let X=Math.floor(across[0]/2);X<=Math.floor(across[1]/2);X++){
    for(const v of supports.get(cell(X,Z))??[])if(!disjoint(height,v.minY,v.maxY)&&
     !disjoint(across,v.minX,v.maxX)&&!disjoint(depth,v.minZ,v.maxZ))return {code:'train-support',reason:'Train does not clear a support pillar',supportPillarId:v.pillarId};
   }
   return null;
  }
  const find=d=>{
   d=wrap(d,c.length);
   let lo=0,hi=segment.length;
   while(lo+1<hi){const mid=(lo+hi)>>1;if(c.distances[mid]<=d)lo=mid;else hi=mid}
   return lo;
  };
  function check(a,b,index,otherIndex,depth){
   const mid=(a+b)/2,p=c.sample(mid),pad=(b-a)*segment[index]/2+.005;
   let issue=trackIssue(p,pad);
   if(!issue&&body.checkAdjacentCars!==false&&c.cars>1&&(!c.open||mid>=c.carSpacing)){
    const q=c.sample(mid-c.carSpacing),qp=(b-a)*segment[otherIndex]/2+.005;
    if(![p.forward,q.forward,p.side,q.side,p.up,q.up].some(axis=>{
     const r=range(p,axis,pad),s=range(q,axis,qp);
     // Allow limited projected overlap only between adjacent cars.
      return r[0]+adjacentOverlap>s[1]||s[0]+adjacentOverlap>r[1];
    })){
     const rear=wrap(mid-c.carSpacing,c.length),half=(b-a)/2;
     issue={code:'train-car-overlap',reason:'Train cars are too close on a curve',other:locate(rear-half,rear+half,otherIndex)};
    }
   }
   if(!issue)return null;
   if(!depth)return {...issue,...locate(a,b,index)};
   return check(a,mid,index,otherIndex,depth-1)||check(mid,b,index,otherIndex,depth-1);
  }
  const rearBreaks=c.distances.slice(0,-1).map(d=>c.open?d+c.carSpacing:wrap(d+c.carSpacing,c.length));
  const breaks=[...c.distances,...rearBreaks.filter(d=>d<c.length)].sort((a,b)=>a-b);
  for(let i=1;i<breaks.length;i++){
   const a=breaks[i-1],b=breaks[i],mid=(a+b)/2;
   if(b-a<1e-8)continue;
   const issue=check(a,b,find(mid),find(mid-c.carSpacing),6);
   if(issue)return issue;
  }
  return null;
 }
 // Connected cars share a single dispatch and a single certified circuit.
 // Build the requested physical layout before clearance and station checks.
 function compose(profile,cars,passengersPerCar){
  const template=profile.slots?.filter(slot=>slot.car===0);
  if(!template?.length||!Number.isSafeInteger(cars)||cars<1||cars>16||
   !Number.isSafeInteger(passengersPerCar)||passengersPerCar<1||passengersPerCar>template.length)return null;
  const physicalSlots=[],slots=[];
  for(let car=0;car<cars;car++){
   for(let seatIndex=0;seatIndex<template.length;seatIndex++){
    const slot=Object.freeze({...template[seatIndex],car,seatIndex});
    physicalSlots.push(slot);
    if(seatIndex<passengersPerCar)slots.push(slot);
   }
  }
  return {train:Object.freeze({...profile.train,cars}),physicalSlots:Object.freeze(physicalSlots),slots:Object.freeze(slots)};
 }
 function compile(profile,ends,records,stationLane,composition,{open=false,clearanceOnly=false}={}){
  const configured=composition&&profile?.train?compose(profile,composition.cars,composition.passengersPerCar):null;
  if(composition&&!configured)return null;
  const train=configured?.train??profile?.train,motion=profile?.trainMotion;
  if(!train||!motion||!ends?.entry||!ends?.exit||!records?.length)return null;
  const {entry,exit}=ends,lane=gap(entry,exit),tail=(train.cars-1)*train.carSpacing;
  if(!Number.isFinite(lane)||lane<tail+2*train.halfLength||Math.abs(entry.y-exit.y)>1e-7||
     !same(records[0].a,exit)||!open&&!same(records.at(-1).end,entry))return null;
  const direction=[(exit.x-entry.x)/lane,0,(exit.z-entry.z)/lane];
  if([entry,exit].some(p=>Math.abs(p.pitch)>1e-7||Math.abs(p.bank??0)>1e-7||tangent(p).some((v,i)=>Math.abs(v-direction[i])>1e-7)))return null;
  const points=[],sections=[],steps=Math.max(2,Math.ceil(lane));
  // Station path goes from returning socket to outgoing socket, just as
  // the fixed rail art does. Keep the first and last sample unique.
  for(let i=0;i<=steps;i++){
   const t=i/steps;
   if(i<steps)sections.push({id:null,pillarIds:[],step:i,steps});
   points.push({x:entry.x+(exit.x-entry.x)*t,y:entry.y,z:entry.z+(exit.z-entry.z)*t,bank:0,tangentHint:direction});
  }
  for(let i=0;i<records.length;i++){
   const r=records[i],samples=r.section?.samples;
   if(r.issue||r.groundClear===false||!samples||samples.length<2||!same(r.a,samples[0])||!same(r.end,samples.at(-1))||
      i>0&&!same(records[i-1].end,r.a))return null;
   // Give joins the exact authored tangent. The remaining frames use
   // Track Core's existing bank interpolation over authoritative samples.
   const pillarIds=[r.a.id,r.end.id].filter(Boolean);
   for(let j=1;j<samples.length;j++){
    sections.push({id:r.section.id,pillarIds,step:j-1,steps:samples.length-1});
    if(!open&&i===records.length-1&&j===samples.length-1)continue;
    points.push(j===samples.length-1?{...samples[j],tangentHint:tangent(r.end)}:samples[j]);
   }
  }
  if(clearanceOnly){
   try{
    const c=Core.circuitPath(points,{open,cars:train.cars,carSpacing:train.carSpacing});
    const diagnostic=certify(c,profile,stationLane,ends,sections,records);
    return {diagnostic};
   }catch(error){if(error instanceof RangeError||error instanceof TypeError)return null;throw error}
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
   const diagnostic=certify(c,profile,stationLane,ends,sections,records);
   return Object.freeze({clearanceIssue:diagnostic?.reason??'',diagnostic,slots:configured?.slots??profile.slots,physicalSlots:configured?.physicalSlots??profile.slots,length:c.length,duration:c.nominalDuration,cars:c.cars,carSpacing:c.carSpacing,station:stop,stationLength:lane,
    // localPose is already world-space for this compiler. Do not apply
    // the fixed-preset station rotation/translation a second time.
    pose:(car,phase=0)=>Number.isInteger(car)&&car>=0&&car<c.cars&&Number.isFinite(phase)?c.localPose(car,phase):null,
    distance:c.progress});
  }catch(error){if(error instanceof RangeError||error instanceof TypeError)return null;throw error}
 }
 function create(construction){
  const cache=new WeakMap();
  function get(build,composition){
   const route=build?.coasterRoute;
   if(!route?.closed)return null;
   const profile=construction.profile(build),ends=construction.sockets(build);
   const cars=composition?.cars,passengers=composition?.passengersPerCar;
   if(composition&&(!Number.isInteger(cars)||cars<1||cars>16||
    !Number.isInteger(passengers)||passengers<1||passengers>profile.slots.length))return null;
   let prior=cache.get(build);
   if(prior?.route!==route||prior.profile!==profile||prior.ends!==ends){
    prior={route,profile,ends,circuits:new Map()};
    cache.set(build,prior);
   }
   const key=composition?cars+':'+passengers:'default';
   if(!prior.circuits.has(key))prior.circuits.set(key,
    compile(profile,ends,construction.geometry(build),construction.stationLane(build),composition));
   return prior.circuits.get(key);
  }
  return {get};
 }
 return {compile,create};
})();
if(typeof module!=='undefined')module.exports=ParkCustomCoasterCircuit;

'use strict';

const ParkFacilities=(()=>{
 const M=typeof ParkModel!=='undefined'?ParkModel:require('./model.js');
 const R=typeof ParkRides!=='undefined'?ParkRides:require('./rides.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('./needs.js');
 const Carnival=typeof ParkCarnival!=='undefined'?ParkCarnival:require('./carnival.js');
 const center=key=>{const p=M.tilePosition(key);return {x:p.x*2+1,z:p.z*2+1}};
 const admits=g=>g.mobility!=='wheelchair';
 const rotation=[[0,1],[-1,0],[0,-1],[1,0]];
 function seatPose(build,slot){
  const [dx,dz]=rotation[build.rot??0];
  return {x:build.x*2+1+slot.x*dz+slot.z*dx,z:build.z*2+1-slot.x*dx+slot.z*dz,
   y:slot.y,heading:Math.atan2(dx,dz)};
 }
 const demandLabels={hunger:'Food',thirst:'Drinks',toilet:'Toilets',stamina:'Rest'};
 const reasons=['No facility','No reachable entrance','Facilities closed or building','No suitable facility','Too expensive','Full','Left before service'];
 function createDemand(){
  const hour=30; // 30 simulation seconds equal one park hour.
  const hours=24,buckets=Array.from({length:hours},()=>({stamp:-1,counts:new Uint32Array(4*reasons.length)}));
  const needs=Object.keys(demandLabels),lastMiss=new WeakMap();
  let elapsed=0;
  const shouldCheck=(guest,need)=>elapsed-(lastMiss.get(guest)?.[needs.indexOf(need)]??-Infinity)>=hour;
  function miss(guest,need,reason){
   const index=needs.indexOf(need);
   if(index<0||!shouldCheck(guest,need))return;
   let last=lastMiss.get(guest);
   if(!last){last=[-Infinity,-Infinity,-Infinity,-Infinity];lastMiss.set(guest,last)}
   last[index]=elapsed;
   const stamp=Math.floor(elapsed/hour),bucket=buckets[stamp%hours];
   if(bucket.stamp!==stamp){bucket.stamp=stamp;bucket.counts.fill(0)}
   bucket.counts[index*reasons.length+reason]++;
  }
  function summary(){
   const totals=new Uint32Array(4*reasons.length),stamp=Math.floor(elapsed/hour);
   for(const bucket of buckets){
    if(bucket.stamp<0||stamp-bucket.stamp>=hours)continue;
    bucket.counts.forEach((count,index)=>{totals[index]+=count});
   }
   return needs.map((need,index)=>{
    const counts=totals.subarray(index*reasons.length,(index+1)*reasons.length);
    const missed=counts.reduce((total,count)=>total+count,0);
    const leading=counts.indexOf(Math.max(...counts));
    const level=missed>=15?'High':missed>=5?'Moderate':'Low';
    return {need,label:demandLabels[need],missed,level,reason:missed?reasons[leading]:'',occupied:0,capacity:0,waiting:0};
   });
  }
  return {miss,shouldCheck,summary,advance:dt=>{elapsed+=dt}};
 }
 function createAmenities(miss){
  let sites=new Map(),net;
  const reservations=new Map();
  function release(guest){
   const claim=reservations.get(guest);
   if(!claim)return;
   const {site,slot,entered}=claim;
   reservations.delete(guest);site.claims.delete(slot);
   if(entered)Object.assign(guest,center(site.entry),{node:site.entry,target:null,y:0,previous:-1});
   if(guest.stage==='resting'||guest.stage==='headingRest'||guest.stage==='restApproach')guest.stage='wandering';
   guest.restId=null;guest.restRetry=guest.visitTime+10;
  }
  function sync(builds,network){
   net=network;
   const next=new Map(),routes=new Map();
   for(const build of builds){
    const def=M.items[build.id]?.amenity;
    if(!def)continue;
    const id=M.ownerKey(build),[dx,dz]=rotation[build.rot??0],old=sites.get(id);
    const points=[{x:build.x+dx,z:build.z+dz},build];
    const access=points.filter(p=>M.inside(p.x,p.z)).map(M.tileKey).find(key=>net.distance[key]>=0);
    const ready=access!==undefined,site=old?.build===build&&old.entry===access?old:{id,build,def,claims:new Map()};
    if(ready&&!routes.has(access))routes.set(access,R.routeMap(net,access));
    Object.assign(site,{entry:access,ready,route:routes.get(access)});
    next.set(id,site);
   }
   for(const [guest,claim] of reservations)if(next.get(claim.site.id)!==claim.site)release(guest);
   sites=next;
  }
  const open=site=>site.ready&&!M.isDown(site.build)&&!M.constructing(site.build);
  function advance(guest){
   const claim=reservations.get(guest);
   if(!claim)return false;
   const {site}=claim;
   if(!open(site)||guest.departureReason){release(guest);return false;}
   if(guest.node===site.entry){
    guest.stage='restApproach';guest.target=null;claim.entered=true;
   }else guest.target=site.route[guest.node];
   return true;
  }
  function seek(guest){
   if(guest.stamina>58||!admits(guest)||guest.visitTime<(guest.restRetry??0))return false;
   if(!sites.size){miss(guest,'stamina',0);return false;}
   guest.restRetry=guest.visitTime+5;
   let best=null,steps=Infinity,reason=1;
   for(const site of sites.values()){
    if(!site.ready||(guest.node!==site.entry&&!(site.route[guest.node]>=0)))continue;
    reason=Math.max(reason,2);
    if(!open(site))continue;
    reason=5;
    if(site.claims.size>=site.def.slots.length)continue;
    // Route maps expose next hops, so compare nearby eligible seats geometrically.
    const p=center(site.entry),length=Math.abs(p.x-guest.x)+Math.abs(p.z-guest.z);
    if(length<steps){steps=length;best=site;}
   }
   if(!best){miss(guest,'stamina',reason);return false;}
   const slot=best.def.slots.findIndex((_,i)=>!best.claims.has(i));
   best.claims.set(slot,guest);
   reservations.set(guest,{site:best,slot,sitting:false,until:guest.visitTime+36});
   guest.stage='headingRest';guest.restId=best.id;guest.thought='resting';
   return advance(guest);
  }
  function tick(dt){
   for(const [guest,claim] of reservations){
    const {site,slot}=claim;
    if(!open(site)||guest.departureReason||guest.visitTime>=claim.until){release(guest);continue;}
    if(guest.stage!=='restApproach')continue;
    const pose=seatPose(site.build,site.def.slots[slot]),dx=pose.x-guest.x,dz=pose.z-guest.z;
    const distance=Math.hypot(dx,dz),step=Needs.walkingPace(guest)*dt;
    if(distance<=step){
     Object.assign(guest,pose,{stage:'resting',walk:0,thought:'resting'});
     claim.until=guest.visitTime+site.def.seconds/Math.max(.65,guest.personality?.recovery??1);
    }else{
     guest.x+=dx/distance*step;guest.z+=dz/distance*step;
     guest.heading=Math.atan2(dx,dz);guest.walk+=step*5;
    }
   }
  }
  function protects(_build,alternateNet){
   return !!alternateNet&&[...reservations.values()].some(({site,entered})=>entered&&alternateNet.distance[site.entry]<0);
  }
  return {sync,seek,advance,tick,release,protects,open,get sites(){return sites}};
 }
 function create(rides,shops,carnival,demand=createDemand()){
  const amenities=createAmenities(demand.miss);
  function describe(build,fields){return {id:M.ownerKey(build),assetId:build.id,build,...fields};}
  const providers=[
   {find:id=>rides.rides.get(id),describe:r=>describe(r.build,{kind:'ride',price:rides.price(r),capacity:r.def.slots.length,
    duration:r.duration,entry:r.entryKey,exit:r.exitKey,route:r.route,slots:r.def.slots,effects:{enjoyment:true},reserved:r.queue.length,
    occupied:r.riders.length,available:r.ready&&rides.open(r),busy:r.queue.length>=r.queueCapacity,
    eligible:g=>g.money>=rides.price(r)&&(admits(g)||r.def.slots.some(s=>s.accessible))})},
   {find:id=>shops.shops.get(id),describe:s=>describe(s.build,{kind:'shop',price:shops.price(s),capacity:shops.capacity(s),
    duration:shops.duration(s),entry:s.access?.entry,exit:s.access?.entry,route:s.route,effects:s.def.effects,
    occupied:s.def.indoor?s.indoorGuests.length:s.line.length,reserved:s.def.indoor?s.line.length:0,available:!!s.access&&!M.isDown(s.build)&&!M.constructing(s.build),
    busy:s.def.indoor?s.indoorGuests.length>=shops.capacity(s)&&s.line.length>=shops.queueCapacity(s):s.line.length>=shops.capacity(s),eligible:g=>shops.canEnter(g,s)})},
   {find:id=>carnival.games.get(id),describe:c=>describe(c.build,{kind:'carnival',price:Carnival.price(c),capacity:c.def.capacity,
    duration:c.def.seconds,entry:c.entry,exit:c.entry,route:c.route,effects:{enjoyment:true},reserved:c.waiting.length,
    occupied:c.players.length,available:carnival.available(c),busy:c.waiting.length>=Carnival.limit(c),eligible:g=>g.money>=Carnival.price(c)})},
   {find:id=>amenities.sites.get(id),describe:a=>describe(a.build,{kind:'amenity',price:0,capacity:a.def.slots.length,
    duration:a.def.seconds,entry:a.entry,exit:a.entry,route:a.route,slots:a.def.slots,effects:a.def.effects,
    occupied:[...a.claims.values()].filter(g=>g.stage==='resting').length,reserved:[...a.claims.values()].filter(g=>g.stage!=='resting').length,
    available:amenities.open(a),busy:a.claims.size>=a.def.slots.length,eligible:admits})}
  ];
  function get(id){
   for(const provider of providers){
    const record=provider.find(id);
    if(!record)continue;
    const facility=provider.describe(record);
    facility.state=!facility.available?'unavailable':facility.busy?'busy':'available';
    return facility;
   }
   return null;
  }
  function sync(builds,net){rides.sync(builds,net);shops.sync(builds,net);carnival.sync(builds,net);amenities.sync(builds,net);}
  function protects(build,net){return shops.protects(build,net)||carnival.protects(build,net)||amenities.protects(build,net);}
  function demandSummary(){
   const rows=demand.summary(),byNeed=new Map(rows.map(row=>[row.need,row]));
   for(const id of [...shops.shops.keys(),...amenities.sites.keys()]){
    const facility=get(id);
    for(const need of Object.keys(facility.effects)){
     const row=byNeed.get(need);
     if(!row)continue;
     row.occupied+=facility.occupied;
     // Include occupied places while a closed facility finishes serving guests.
     row.capacity+=facility.available?facility.capacity:facility.occupied;
     if(facility.kind==='shop')row.waiting+=facility.reserved;
    }
   }
   return rows;
  }
  return {get,sync,protects,amenities,demandSummary};
 }
 return {create,seatPose,createDemand};
})();
if(typeof module!=='undefined')module.exports=ParkFacilities;

'use strict';

const ParkAmenities=(()=>{
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const Urgency=typeof ParkVisitorUrgency!=='undefined'?ParkVisitorUrgency:require('../visitors/urgency.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('../visitors/needs.js');
 const Movement=typeof ParkMovement!=='undefined'?ParkMovement:require('../movement.js');
 const {center}=Movement;
 const admits=g=>g.mobility!=='wheelchair';
 const rotation=[[0,1],[-1,0],[0,-1],[1,0]];
 function seatPose(build,slot){
  const variation=M.sceneryAppearance(build);
  const a=(build.rot??0)*Math.PI/2+(variation?.yaw??0)*Math.PI/180;
  const [dx,dz]=variation?[-Math.sin(a),Math.cos(a)]:rotation[build.rot??0];
  return {x:build.x*2+1+slot.x*dz+slot.z*dx,z:build.z*2+1-slot.x*dx+slot.z*dz,
   y:slot.y*(variation?.height??1),heading:Math.atan2(dx,dz)};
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
    const id=M.ownerKey(build),variation=M.sceneryAppearance(build),old=sites.get(id);
    const turn=((build.rot??0)+Math.round((variation?.yaw??0)/90))%4,[dx,dz]=rotation[turn];
    const points=[{x:build.x+dx,z:build.z+dz},build];
    if(variation)for(const [x,z] of rotation)if(x!==dx||z!==dz)points.push({x:build.x+x,z:build.z+z});
    const access=points.filter(p=>M.inside(p.x,p.z)).map(M.tileKey).find(key=>net.distance[key]>=0);
    const ready=access!==undefined,site=old?.build===build&&old.entry===access?old:{id,build,def,claims:new Map()};
    if(ready&&!routes.has(access))routes.set(access,RouteChoice.routeMap(net,access));
    Object.assign(site,{entry:access,ready,route:routes.get(access)});
    next.set(id,site);
   }
   for(const [guest,claim] of reservations)if(next.get(claim.site.id)!==claim.site)release(guest);
   sites=next;
  }
  const open=site=>M.operationalAvailable(site.build,!!site.ready);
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
  function restOffer(guest,early=false){
   if((early?!Urgency.earlyEligible(guest,'stamina',42):guest.stamina>58)||!admits(guest)||guest.visitTime<(guest.restRetry??0))return null;
   let best=null,steps=Infinity,reason=sites.size?1:0;
   for(const site of sites.values()){
    if(!site.ready||(guest.node!==site.entry&&!(site.route[guest.node]>=0)))continue;
    reason=Math.max(reason,2);
    if(!open(site))continue;
    reason=5;
    if(site.claims.size>=site.def.slots.length)continue;
    const p=center(site.entry),length=Math.abs(p.x-guest.x)+Math.abs(p.z-guest.z);
    if(length<steps){steps=length;best=site;}
   }
   return {best,reason};
  }
  function seek(guest){
   const offer=restOffer(guest);if(!offer)return false;
   if(sites.size)guest.restRetry=guest.visitTime+5;
   if(!offer.best){miss(guest,'stamina',offer.reason);return false;}
   return reserve(guest,offer.best);
  }
  function reserve(guest,best,early=false){
   if(reservations.has(guest)||!admits(guest)||(early?!Urgency.earlyEligible(guest,'stamina',42):guest.stamina>58)||!open(best)||
    (guest.node!==best.entry&&!(best.route[guest.node]>=0))||best.claims.size>=best.def.slots.length)return false;
   const slot=best.def.slots.findIndex((_,i)=>!best.claims.has(i));
   best.claims.set(slot,guest);
   reservations.set(guest,{site:best,slot,sitting:false,until:guest.visitTime+36});
   guest.stage='headingRest';guest.restId=best.id;guest.thought='resting';
   return advance(guest);
  }
  function tick(dt){
   for(const [guest,claim] of reservations){
    const {site,slot}=claim;
    if(!open(site)||guest.departureReason||guest.visitTime>=claim.until){
     if(open(site)&&!guest.departureReason&&guest.stage==='resting'&&guest.visitTime>=claim.until)Needs.remember(guest,{kind:'rest',subject:M.items[site.build.id]?.name});
     release(guest);continue;
    }
    if(guest.stage!=='restApproach')continue;
    const pose=seatPose(site.build,site.def.slots[slot]);
    if(Movement.walk(guest,pose,dt,0,'visitor',false)){
     Object.assign(guest,pose,{stage:'resting',walk:0,thought:'resting'});
     claim.until=guest.visitTime+site.def.seconds/Math.max(.65,guest.personality?.recovery??1);
    }
   }
  }
  function cancel(guest,site){
   if(reservations.get(guest)?.site!==site)return false;
   release(guest);return true;
  }
  function protects(_build,alternateNet){
   return !!alternateNet&&[...reservations.values()].some(({site,entered})=>entered&&alternateNet.distance[site.entry]<0);
  }
  return {sync,seek,restOffer,reserve,advance,tick,release,cancel,protects,open,get sites(){return sites}};
 }
 return {create:createAmenities,seatPose,admits};
})();
if(typeof module!=='undefined')module.exports=ParkAmenities;

'use strict';

const ParkAmenities=(()=>{
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 const RouteChoice=typeof ParkRouteChoice!=='undefined'?ParkRouteChoice:require('../visitors/route-choice.js');
 const Urgency=typeof ParkVisitorUrgency!=='undefined'?ParkVisitorUrgency:require('../visitors/urgency.js');
 const Balance=typeof ParkVisitorBalance!=='undefined'?ParkVisitorBalance:require('../visitors/behaviour-settings.js');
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
   y:slot.y*(variation?.height??1),heading:Math.atan2(dx,dz)+(slot.heading??0)};
 }
 function createAmenities(miss){
  let sites=new Map(),net,diningAccess=new Map();
  const diningRadius=Balance.takeawayDining.radius,diningScratch=1+2*diningRadius*(diningRadius+1);
  const diningNodes=new Int32Array(diningScratch),diningDepth=new Uint8Array(diningScratch),diningSeen=new Set();
  const reservations=new Map();
  function release(guest){
   const claim=reservations.get(guest);
   if(!claim)return;
   const {site,slot,entered}=claim;
   reservations.delete(guest);site.claims.delete(slot);
   if(claim.meal){
    const meal=claim.meal;
    if(meal.phase==='seated')meal.seatedEnd=Math.min(guest.visitTime,meal.ready);
    if(meal.phase==='seeking'||meal.phase==='seated')meal.phase='walking';
    delete guest.diningMeal;
   }
   if(entered)Object.assign(guest,center(site.entry),{node:site.entry,target:null,y:0,previous:-1});
   if(guest.stage==='resting'||guest.stage==='headingRest'||guest.stage==='restApproach')guest.stage='wandering';
   guest.restId=null;guest.restRetry=guest.visitTime+10;
  }
  function sync(builds,network){
   net=network;
   const next=new Map(),routes=new Map(),accessIndex=new Map();
   for(const build of builds){
    const def=M.items[build.id]?.amenity;
    if(!def)continue;
    const id=M.ownerKey(build),variation=M.sceneryAppearance(build),old=sites.get(id);
    const turn=((build.rot??0)+Math.round((variation?.yaw??0)/90))%4,[dx,dz]=rotation[turn];
    const points=[{x:build.x+dx,z:build.z+dz},build];
    if(variation||def.allSides)for(const [x,z] of rotation)if(x!==dx||z!==dz)points.push({x:build.x+x,z:build.z+z});
    const access=points.filter(p=>M.inside(p.x,p.z)).map(M.tileKey).find(key=>net.distance[key]>=0);
    const ready=access!==undefined,site=old?.build===build&&old.entry===access?old:{id,build,def,claims:new Map()};
    if(ready&&!routes.has(access))routes.set(access,RouteChoice.routeMap(net,access,site.route));
    Object.assign(site,{entry:access,ready,route:routes.get(access)});
    next.set(id,site);
    if(ready&&def.diningPreference>0){if(!accessIndex.has(access))accessIndex.set(access,[]);accessIndex.get(access).push(site);}
   }
   for(const [guest,claim] of reservations)if(next.get(claim.site.id)!==claim.site)release(guest);
   sites=next;diningAccess=accessIndex;
  }
  const open=site=>M.operationalAvailable(site.build,!!site.ready);
  function canContinue(guest){
   const claim=reservations.get(guest);
   return !!claim&&open(claim.site)&&!guest.departureReason;
  }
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
  function reserve(guest,best,early=false,meal=null){
   if(reservations.has(guest)||!admits(guest)||(!meal&&(early?!Urgency.earlyEligible(guest,'stamina',42):guest.stamina>58))||!open(best)||
    (guest.node!==best.entry&&!(best.route[guest.node]>=0))||best.claims.size>=best.def.slots.length)return false;
   const slot=best.def.slots.findIndex((_,i)=>!best.claims.has(i));
   best.claims.set(slot,guest);
   reservations.set(guest,{site:best,slot,sitting:false,until:guest.visitTime+36,meal});
   if(meal){guest.diningMeal=meal;meal.phase='seeking';}
   guest.stage='headingRest';guest.restId=best.id;guest.thought='resting';
   return advance(guest);
  }
  // One cardinal search from a public tile per opted-in purchase. Reuse the
  // facility network and reservation owner; no per-frame dining search.
  function reserveDining(guest,meal){
   if(!meal||meal.phase!=='pending'||reservations.has(guest)||!admits(guest)||!net?.paths.has(guest.node)||net.distance[guest.node]<0||!diningAccess.size)return false;
   diningSeen.clear();diningSeen.add(guest.node);diningNodes[0]=guest.node;diningDepth[0]=0;
   let size=1,best=null,bestScore=Infinity;
   for(let i=0;i<size;i++){
    const node=diningNodes[i],depth=diningDepth[i];
    const candidates=diningAccess.get(node);
    if(candidates)for(const site of candidates){
     if(!open(site)||site.claims.size>=site.def.slots.length)continue;
     const score=(depth+1)/site.def.diningPreference;
     if(score<bestScore){best=site;bestScore=score;}
    }
    if(depth>=diningRadius)continue;
    for(const next of net.neighbors(node)){
     if(net.distance[next]<0||diningSeen.has(next)||size>=diningScratch)continue;
     diningSeen.add(next);diningNodes[size]=next;diningDepth[size++]=depth+1;
    }
   }
   return !!best&&reserve(guest,best,false,meal);
  }
  function tick(dt){
   for(const [guest,claim] of reservations){
    const {site,slot}=claim;
    const done=claim.meal&&guest.stage==='resting'?claim.meal.deadline!==undefined:guest.visitTime>=claim.until;
    if(!open(site)||guest.departureReason||done){
     if(!claim.meal&&open(site)&&!guest.departureReason&&guest.stage==='resting'&&done)Needs.remember(guest,{kind:'rest',subject:M.items[site.build.id]?.name});
     release(guest);continue;
    }
    if(guest.stage!=='restApproach')continue;
    const pose=seatPose(site.build,site.def.slots[slot]);
    if(Movement.walk(guest,pose,dt,0,'visitor',false)){
     Object.assign(guest,pose,{stage:'resting',walk:0,thought:'resting'});
     if(claim.meal){
      const meal=claim.meal;meal.phase='seated';meal.started=guest.visitTime;meal.seatedStart=guest.visitTime;meal.ready=guest.visitTime+meal.duration;
      guest.thought=meal.thought??'resting';claim.until=meal.ready;
     }else claim.until=guest.visitTime+site.def.seconds/Math.max(.65,guest.personality?.recovery??1);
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
  return {sync,seek,restOffer,reserve,reserveDining,advance,canContinue,tick,release,cancel,protects,open,get sites(){return sites}};
 }
 return {create:createAmenities,seatPose,admits};
})();
if(typeof module!=='undefined')module.exports=ParkAmenities;

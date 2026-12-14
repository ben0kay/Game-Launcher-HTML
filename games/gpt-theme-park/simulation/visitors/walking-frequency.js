'use strict';

// Keeps elapsed walking on the current authoritative segment. Presentation
// samples belong to the visitor session, independently of needs and saves.
const ParkWalkingFrequency=(()=>{
 const options=Object.freeze([0,30,20,15]);
 const frequency=value=>options.includes(value)?value:0;
 const skipped=-1,moving=0,arrived=1;
 function create({advance,pace}){
  const states=new WeakMap();
  let hz=0,period=0,time=0,epoch=0,scheduleEpoch=0,presentation=true,profiling=false;
  const metrics={updates:0,deferred:0,flushes:0,eligible:0,seconds:0};
  function begin(dt,requested,profile=false){
   profiling=profile;
   if(hz!==requested){hz=requested;period=hz?1/hz:0;epoch++;scheduleEpoch++;}
   time+=dt;
   if(profiling){metrics.updates=metrics.deferred=metrics.flushes=metrics.eligible=0;metrics.seconds=dt;}
  }
  function configure(enabled,reset=false){
   if(presentation!==enabled||reset)epoch++;
   presentation=enabled;
  }
  function invalidate(g){
   const s=states.get(g);
   if(s){s.distance=0;s.point=null;s.sampleEpoch=-1;}
  }
  function walk(g,point,dt,eligible,paths){
   // Redirects within public walking settle deferred distance on the former
   // segment only while its path and authoritative origin are still valid.
   let s=states.get(g);
   const positionMatches=s?.x===g.x&&s.z===g.z&&s.node===g.node;
   const same=s?.point&&positionMatches&&s.point.x===point.x&&s.point.z===point.z;
   if(!same&&s?.distance&&positionMatches&&paths?.has(s.target)&&
      (g.stage==='wandering'||g.stage==='leaving'||(g.target!==null&&!g.external))){
    advance(g,s.point,s.distance);s.distance=0;s.sampleEpoch=-1;
    if(profiling){metrics.flushes++;metrics.updates++;}
   }
   if(!eligible||!hz){
    if(!s)return advance(g,point,pace(g)*dt)?arrived:moving;
    const carried=same?s.distance:0;
    if(carried&&profiling)metrics.flushes++;
    invalidate(g);
    return advance(g,point,carried+pace(g)*dt)?arrived:moving;
   }
   if(profiling)metrics.eligible++;
   if(!s){s={distance:0,x:g.x,z:g.z,point:null,sampleEpoch:-1};states.set(g,s);}
   if(!same){
    s.distance=0;s.point=point;s.x=g.x;s.z=g.z;s.node=g.node;s.target=g.target;
    s.remaining=Math.hypot(point.x-g.x,point.z-g.z);
    if(s.endX!==g.x||s.endZ!==g.z)s.sampleEpoch=-1;
   }
   if(s.scheduleEpoch!==scheduleEpoch){
    // Stable phases on a global simulation clock. No catch-up loop.
    const offset=((Math.imul(g.id,0x9e3779b1)>>>0)%64+1)*period/64;
    s.due=(Math.floor((time-dt-offset)/period)+1)*period+offset;
    s.scheduleEpoch=scheduleEpoch;
   }
   const distance=s.distance+pace(g)*dt;
   const boundary=distance+1e-9>=s.remaining;
   if(!boundary&&time+1e-9<s.due){s.distance=distance;if(profiling)metrics.deferred++;return skipped;}
   if(profiling&&boundary&&time+1e-9<s.due)metrics.flushes++;
   const x=g.x,z=g.z,heading=g.heading,walk=g.walk;
   const done=advance(g,point,distance);
   if(presentation&&(g.x!==x||g.z!==z)){
    s.startX=x;s.startZ=z;s.startWalk=walk;
    // A turn changes heading in place, without blending spatially across corners.
    const angle=g.heading-heading;
    s.startHeading=heading;s.turn=angle>Math.PI?angle-2*Math.PI:angle<-Math.PI?angle+2*Math.PI:angle;
    s.endX=g.x;s.endZ=g.z;s.endHeading=g.heading;s.endWalk=g.walk;
    s.sampleTime=time;s.sampleEpoch=epoch;
   }
   s.x=g.x;s.z=g.z;s.distance=0;s.remaining=Math.max(0,s.remaining-distance);
   if(time+1e-9>=s.due)s.due+=period*Math.max(1,1+Math.floor((time-s.due+1e-9)/period));
   return done?arrived:moving;
  }
  function pose(g){
   if(!hz||!presentation)return g;
   const s=states.get(g);
   if(!s||s.sampleEpoch!==epoch||g.stage!=='wandering'||g.x!==s.endX||g.z!==s.endZ||
      g.heading!==s.endHeading||g.walk!==s.endWalk)return g;
   const alpha=Math.min(1,(time-s.sampleTime)/period);
   if(alpha>=1)return g;
   if(s.renderTime===time&&s.renderEpoch===epoch)return s.view;
   // Stable plain records keep packing/culling access monomorphic across crowds.
   // Identity, appearance and template ownership remain on the real guest.
   const view=s.view??(s.view={id:g.id,x:0,y:0,z:0,heading:0,walk:0,scale:1,
    stage:'wandering',mobility:'walking',shopSeat:null,rideBasis:null,accessibleSeat:false});
   view.y=g.y;view.scale=g.scale;view.mobility=g.mobility;
   view.shopSeat=g.shopSeat;view.rideBasis=g.rideBasis;view.accessibleSeat=g.accessibleSeat;
   view.x=s.startX+(s.endX-s.startX)*alpha;
   view.z=s.startZ+(s.endZ-s.startZ)*alpha;
   view.heading=s.startHeading+s.turn*alpha;
   view.walk=s.startWalk+(s.endWalk-s.startWalk)*alpha;
   s.renderTime=time;s.renderEpoch=epoch;
   return view;
  }
  return {begin,configure,resetPresentation:()=>epoch++,invalidate,walk,pose,metrics};
 }
 return {create,frequency,options,skipped,arrived};
})();
if(typeof module!=='undefined')module.exports=ParkWalkingFrequency;

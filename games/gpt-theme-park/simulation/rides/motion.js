'use strict';

// World transforms shared by animation, seated guests and the guest camera.
const ParkRideMotion=(()=>{
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 const T=typeof ParkTrack!=='undefined'?ParkTrack:require('../tracks/track.js');
 const C=typeof ParkCoaster!=='undefined'?ParkCoaster:require('../../assets/tracks/coaster.js');
 const runningTime=ride=>ride?.phase==='running'?ride.time:0;
 const runningProgress=(ride,duration)=>ride?.phase==='running'?ride.time/duration:0;
 function trackPose(r){return T.pose(r.track,runningProgress(r,r.duration))}
 // Indexed wheels use the same local pose for renderer and riders. Gondolas stay upright.
 function wheelPose(b,angle=0,car=null){
  const w=M.items[b.id].ride.wheel,f=M.footprint(b.id,b.x,b.z,b.rot),yaw=b.rot*Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw),a=angle+(car===null?0:car*2*Math.PI/w.cars),u=car===null?0:w.radius*Math.sin(a),v=car===null?0:-w.radius*Math.cos(a);
  const side=car===null?[c*Math.cos(angle),Math.sin(angle),s*Math.cos(angle)]:[c,0,s],up=car===null?[-c*Math.sin(angle),Math.cos(angle),-s*Math.sin(angle)]:[0,1,0];
  return {x:(f.x+f.w/2)*2+u*c,y:w.hub+v,z:(f.z+f.h/2)*2+u*s,side,up,forward:[-s,0,c]};
 }
 // Radial-wave pose: same transform for cached meshes, riders and previews.
 // Full turns and a smooth start/end envelope return every arm to its loading pose.
 function radialWavePose(b,def,time=0,arm=null,pod=false){
  const w=def.radialWave,f=M.footprint(b.id,b.x,b.z,b.rot),t=Math.max(0,Math.min(1,time/def.duration));
  const eased=t===1?0:t*t*(3-2*t),yaw=b.rot*Math.PI/2;
  const centerX=(f.x+f.w/2)*M.TILE,centerZ=(f.z+f.h/2)*M.TILE;
  if(arm===null){
   const a=yaw+2*Math.PI*w.headTurns*eased,c=Math.cos(a),s=Math.sin(a);
   return {x:centerX,y:w.hub,z:centerZ,side:[c,0,s],up:[0,1,0],forward:[-s,0,c]};
  }
  const phase=arm*2*Math.PI/w.arms,a=yaw+2*Math.PI*w.turns*eased+phase,c=Math.cos(a),s=Math.sin(a);
  const ramp=Math.min(1,t*8,(1-t)*8),envelope=ramp*ramp*(3-2*ramp);
  const pitch=w.maxPitch*envelope*(.5+.5*Math.sin(2*Math.PI*w.waves*t+phase));
  const cp=Math.cos(pitch),sp=Math.sin(pitch),radius=w.root+(pod?w.length*cp:0);
  return {x:centerX-s*radius,y:w.hub+(pod?w.length*sp:0),z:centerZ+c*radius,
   side:[c,0,s],up:pod?[0,1,0]:[s*sp,cp,-c*sp],forward:pod?[-s,0,c]:[-s*cp,sp,c*cp]};
 }
 function spinnerPose(build,ride){
  const f=M.footprint(build.id,build.x,build.z,build.rot);
  return {x:(f.x+f.w/2)*2,z:(f.z+f.h/2)*2,yaw:build.rot*Math.PI/2+(ride?.angle??0)};
 }
 function seated(p,slot,heading=Math.atan2(p.forward[0],p.forward[2])){
  return {x:p.x+p.forward[0]*slot.forward+p.side[0]*slot.lateral+p.up[0]*slot.y,
   y:p.y+p.forward[1]*slot.forward+p.side[1]*slot.lateral+p.up[1]*slot.y,
   z:p.z+p.forward[2]*slot.forward+p.side[2]*slot.lateral+p.up[2]*slot.y,
   heading,rideBasis:{right:p.side,up:p.up,forward:p.forward}};
 }
 function uprightSeat(p,slot,heading=Math.atan2(p.forward[0],p.forward[2])){
  return {x:p.x+slot.x*p.side[0]+slot.z*p.forward[0],y:p.y+slot.y,
   z:p.z+slot.x*p.side[2]+slot.z*p.forward[2],heading,
   rideBasis:{right:p.side,up:p.up,forward:p.forward}};
 }
 const motions={
  spinner:{
   pose:spinnerPose,
   seat(b,r,slot){
    const p=this.pose(b,r),c=Math.cos(p.yaw),s=Math.sin(p.yaw);
    return {x:p.x+slot.x*c-slot.z*s,z:p.z+slot.x*s+slot.z*c,y:slot.y,heading:(slot.heading??0)-p.yaw};
   }
  },
  wheel:{
   pose:(b,r,part,index)=>wheelPose(b,r?.angle??0,part==='cabin'?index:null),
   seat(b,r,slot){return uprightSeat(this.pose(b,r,'cabin',slot.car),slot,-b.rot*Math.PI/2)}
  },
  'radial-wave':{
   pose:(b,r,part,index)=>radialWavePose(b,M.items[b.id].ride,runningTime(r),part==='head'?null:index,part==='pod'),
   seat(b,r,slot){return uprightSeat(this.pose(b,r,'pod',slot.arm),slot)}
  },
  'custom-track':{
   pose:(_b,r)=>r?.track?trackPose(r):null,
   seat(b,r,slot){return seated(this.pose(b,r,'boat'),slot)}
  },
  coaster:{
   pose:(b,r,_part,index)=>C.pose(b,index,runningProgress(r,r?.def?.duration??M.items[b.id].ride.duration)),
   seat(b,r,slot){return seated(this.pose(b,r,'car',slot.car),slot)}
  }
 };
 function resolve(build){return motions[M.items[build.id].ride.motion]}
 function partPose(build,ride,part,index){return resolve(build).pose(build,ride,part,index)}
 function seat(ride,index){
  const build=ride.build,motion=ride.motion??resolve(build),slot=ride.def.slots[index];
  return motion.seat(build,ride,slot);
 }
 for(const item of Object.values(M.items)){
  if(item.ride&&!Object.hasOwn(motions,item.ride.motion))throw new Error('Unknown ride motion for '+item.id);
 }
 return {resolve,partPose,seat,trackPose,wheelPose,radialWavePose};
})();

if(typeof module!=='undefined')module.exports=ParkRideMotion;

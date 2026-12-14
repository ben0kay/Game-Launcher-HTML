'use strict';

// World transforms shared by animation, seated guests and the guest camera.
const ParkRideMotion=(()=>{
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../../model.js');
 const T=typeof ParkTrack!=='undefined'?ParkTrack:require('../tracks/track.js');
 const C=typeof ParkCoaster!=='undefined'?ParkCoaster:require('../../assets/tracks/coaster.js');
 const Custom=typeof ParkCustomCoasterCircuit!=='undefined'?ParkCustomCoasterCircuit:require('../tracks/coaster-circuit.js');
 const customCircuits=Custom.create(M.coaster),customPoses=new WeakMap();
 // The lifecycle supplies the compiled circuit only after readiness checks.
 // One pose per car/phase is shared by art, seats and POV.
 function checkCustomCoaster(build,route,composition){
  const track=M.coaster;
  return Custom.compile(track.profile(build),track.sockets(build),track.geometry(build,route),
   track.stationLane(build),composition,{open:!route.closed,clearanceOnly:true});
 }
 function customPose(r,car){
  if(!r?.circuit||!Number.isInteger(car)||car<0||car>=r.circuit.cars)return null;
  const phase=runningProgress(r,r.circuit.duration);
  let cached=customPoses.get(r);
  if(!cached||cached.circuit!==r.circuit){cached={circuit:r.circuit,phase,poses:new Array(r.circuit.cars)};customPoses.set(r,cached)}
  if(cached.phase!==phase){cached.phase=phase;cached.poses.fill(undefined)}
  return cached.poses[car]??(cached.poses[car]=r.circuit.pose(car,phase));
 }
 const runningTime=ride=>ride?.phase==='running'?ride.time:0;
 const runningProgress=(ride,duration)=>ride?.phase==='running'?ride.time/duration:0;
 function trackPose(r,carrier){
  if(!carrier)return T.pose(r.track,runningProgress(r,r.duration));
  if(carrier.poseTime!==carrier.time||carrier.poseTrack!==r.track||!carrier.pose){
   carrier.poseTime=carrier.time;
   carrier.poseTrack=r.track;
   carrier.pose=T.pose(r.track,carrier.time/r.duration);
  }
  return carrier.pose;
 }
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
 // Shared carriage height: eased ascent, summit hold, accelerating fall,
 // velocity-matched braking, then settle at the original loading height.
 function dropHeight(def,time){
  const d=def.verticalDrop,t=Math.max(0,Math.min(def.duration,time));
  const ease=u=>u*u*(3-2*u),bottom=d.load+d.brakeHeight,travel=d.peak-bottom;
  if(t<=d.ascent)return d.load+(d.peak-d.load)*ease(t/d.ascent);
  let elapsed=t-d.ascent-d.hold;
  if(elapsed<=0)return d.peak;
  const velocity=2*travel/(d.fall+d.brake);
  if(elapsed<=d.fall)return d.peak-.5*velocity*elapsed*elapsed/d.fall;
  elapsed-=d.fall;
  if(elapsed<=d.brake)return bottom+.5*velocity*(d.brake-elapsed)**2/d.brake;
  elapsed-=d.brake;
  return d.load+d.brakeHeight*(1-ease(Math.min(1,elapsed/d.settle)));
 }
 function dropPose(b,r){
  const f=M.footprint(b.id,b.x,b.z,b.rot),a=b.rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
  return {x:(f.x+f.w/2)*M.TILE,y:dropHeight(M.items[b.id].ride,runningTime(r)),z:(f.z+f.h/2)*M.TILE,side:[c,0,s],up:[0,1,0],forward:[-s,0,c]};
 }
 // Fixed seating uses the same world transform as existing local spinner seats,
 // without a moving angle. Compile immutable poses only when placement changes.
 function stationaryPose(build){return spinnerPose(build,null)}
 function stationarySeat(p,slot){
  const c=Math.cos(p.yaw),s=Math.sin(p.yaw);
  return {x:p.x+slot.x*c-slot.z*s,z:p.z+slot.x*s+slot.z*c,y:slot.y,heading:(slot.heading??0)-p.yaw};
 }
 function stationarySeats(build,def,previous,riders=[]){
  if(previous&&previous.def===def&&previous.x===build.x&&previous.z===build.z&&previous.rot===build.rot)return previous;
  const p=stationaryPose(build),ordinary=[],accessible=[];
  const poses=Object.freeze(def.slots.map((slot,i)=>{
   (slot.accessible?accessible:ordinary).push(i);
   return Object.freeze(stationarySeat(p,slot));
  }));
  const occupied=new Uint8Array(poses.length);
  let nextOrdinary=0,nextAccessible=0;
  for(const guest of riders)occupied[guest.seat]=1;
  function peek(indices,cursor){while(cursor<indices.length&&occupied[indices[cursor]])cursor++;return cursor;}
  return {def,x:build.x,z:build.z,rot:build.rot,poses,hasAccessible:accessible.length>0,hasOrdinary:ordinary.length>0,
   free(wheelchair){
    if(!wheelchair){
     nextOrdinary=peek(ordinary,nextOrdinary);
     return ordinary[nextOrdinary]??-1;
    }
    nextAccessible=peek(accessible,nextAccessible);
    return accessible[nextAccessible]??-1;
   },
   occupy(index){occupied[index]=1;},
   reset(){occupied.fill(0);nextOrdinary=0;nextAccessible=0;}
  };
 }
 // A lift-and-tilt spinner: whole turns, smooth start/end and one shared
 // rigid frame for the ring, seats and rider camera. Lift precedes tilt as
 // needed to keep the low edge above the loading platform.
 const tiltPoseCache=new WeakMap();
 function tiltSpinnerPose(b,r){
  const def=M.items[b.id].ride,d=def.tiltSpinner,f=M.footprint(b.id,b.x,b.z,b.rot);
  const t=Math.max(0,Math.min(1,runningTime(r)/def.duration));
  const old=r&&tiltPoseCache.get(r);
  if(old&&old.t===t&&old.x===b.x&&old.z===b.z&&old.rot===b.rot)return old.pose;
  const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
  const envelope=smooth((t-d.tiltStart)/d.tiltRamp)*smooth((1-d.tiltStart-t)/d.tiltRamp);
  const tilt=d.maxTilt*envelope,spin=t===1?0:2*Math.PI*d.turns*smooth(t);
  const yaw=b.rot*Math.PI/2,c=Math.cos(yaw),s=Math.sin(yaw),ct=Math.cos(tilt),st=Math.sin(tilt),ca=Math.cos(spin),sa=Math.sin(spin);
  const pose={x:(f.x+f.w/2)*M.TILE,y:d.load+d.lift*Math.sin(tilt),z:(f.z+f.h/2)*M.TILE,
   side:[c*ca-s*ct*sa,st*sa,s*ca+c*ct*sa],
   up:[s*st,ct,-c*st],
   forward:[-c*sa-s*ct*ca,st*ca,-s*sa+c*ct*ca]};
  if(r)tiltPoseCache.set(r,{t,x:b.x,z:b.z,rot:b.rot,pose});
  return pose;
 }
 const motions={ 
  'tilt-spinner':{
   pose:tiltSpinnerPose,
   seat(b,r,slot){
    const p=tiltSpinnerPose(b,r),c=Math.cos(slot.yaw),s=Math.sin(slot.yaw);
    const right=p.side.map((v,i)=>v*c+p.forward[i]*s),forward=p.side.map((v,i)=>-v*s+p.forward[i]*c);
    return {x:p.x+p.side[0]*slot.x+p.up[0]*slot.y+p.forward[0]*slot.z,
     y:p.y+p.side[1]*slot.x+p.up[1]*slot.y+p.forward[1]*slot.z,
     z:p.z+p.side[2]*slot.x+p.up[2]*slot.y+p.forward[2]*slot.z,
     heading:Math.atan2(forward[0],forward[2]),rideBasis:{right,up:p.up,forward}};
   }
  },
  stationary:{
   stationary:true,
   pose:stationaryPose,
   seat(b,r,slot){return stationarySeat(stationaryPose(b),slot);}
  },
  'vertical-drop':{
   pose:dropPose,
   seat(b,r,slot){
    const p=this.pose(b,r),a=b.rot*Math.PI/2+slot.yaw,c=Math.cos(a),s=Math.sin(a);
    const out=uprightSeat(p,slot,-a);
    out.rideBasis={right:[c,0,s],up:[0,1,0],forward:[-s,0,c]};
    return out;
   }
  },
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
   pose:(_b,r,_part,carrier)=>r?.track?trackPose(r,carrier):null,
   seat(b,r,slot,carrier){return seated(this.pose(b,r,'boat',carrier),slot)}
  },
  'pillar-coaster':{
   pose:(_b,r,_part,index)=>customPose(r,index),
   seat(b,r,slot){const p=this.pose(b,r,'car',slot.car);return p?seated(p,slot):null}
  },
  coaster:{
   pose:(b,r,_part,index)=>{
    const item=M.items[b.id],key=item.construction?.trackPreset??'skyloop';
    const registry=typeof ParkTrackPresets!=='undefined'?ParkTrackPresets:typeof require==='function'?require('../../assets/tracks/presets.js'):null;
    const preset=registry?registry.get(key):key==='skyloop'?C:null;
    if(!preset)throw new Error('Missing ride preset '+key);
    return preset.pose(b,index,runningProgress(r,r?.def?.duration??item.ride.duration));
   },
   seat(b,r,slot){return seated(this.pose(b,r,'car',slot.car),slot)}
  }
 };
 function resolve(build){return motions[M.items[build.id].ride.motion]}
 function partPose(build,ride,part,index){return resolve(build).pose(build,ride,part,index)}
 function seat(ride,index,carrier){
  const build=ride.build,motion=ride.motion??resolve(build),slot=(ride.slots??ride.circuit?.slots??ride.def.slots)[index];
  const vehicle=Number.isInteger(carrier)?ride.fleet?.carriers[carrier]:carrier;
  return ride.stationarySeats?.poses[index]??motion.seat(build,ride,slot,vehicle);
 }
 for(const item of Object.values(M.items)){
  if(item.ride&&item.ride.operational!==false&&!Object.hasOwn(motions,item.ride.motion))throw new Error('Unknown ride motion for '+item.id);
  if(item.ride?.motion==='tilt-spinner'){
   const {tiltSpinner:d,duration,slots}=item.ride;
   if(!d||![d.load,d.lift,d.radius,d.maxTilt,d.turns,d.tiltStart,d.tiltRamp,duration].every(Number.isFinite)||
     d.load<=0||d.radius<=0||d.lift<d.radius||d.maxTilt<=0||d.maxTilt>=Math.PI/2||
     !Number.isInteger(d.turns)||d.turns<1||d.tiltStart<0||d.tiltRamp<=0||d.tiltStart+d.tiltRamp>.5||duration<=0||
     !Array.isArray(slots)||!slots.length||slots.some(s=>![s.x,s.y,s.z,s.yaw].every(Number.isFinite)||Math.hypot(s.x,s.z)>=d.radius||s.y<0))
    throw new Error('Invalid tilt spinner motion for '+item.id);
  }
  if(item.ride?.motion==='vertical-drop'){
   const {verticalDrop:d,duration,slots}=item.ride;
   if(!d||![d.load,d.peak,d.ascent,d.hold,d.fall,d.brake,d.settle,d.brakeHeight,duration].every(Number.isFinite)||
      d.load<0||d.brakeHeight<=0||d.peak<=d.load+d.brakeHeight||d.ascent<=0||d.hold<0||d.fall<=0||d.brake<=0||d.settle<=0||
      d.ascent+d.hold+d.fall+d.brake+d.settle>duration||
      !Array.isArray(slots)||!slots.length||slots.some(s=>![s.x,s.y,s.z,s.yaw].every(Number.isFinite)))
    throw new Error('Invalid vertical drop motion for '+item.id);
  }
 }
 return {resolve,partPose,seat,trackPose,wheelPose,radialWavePose,dropHeight,stationarySeats,checkCustomCoaster,compileCustomCoaster:customCircuits.get};
})();

if(typeof module!=='undefined')module.exports=ParkRideMotion;

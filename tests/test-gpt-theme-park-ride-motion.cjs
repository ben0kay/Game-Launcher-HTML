'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model');
const R=require('../games/gpt-theme-park/simulation/rides/rides.js');
const C=require('../games/gpt-theme-park/assets/tracks/coaster.js');
const near=(actual,expected)=>assert(Math.abs(actual-expected)<1e-10,`${actual} != ${expected}`);

for(const rot of [0,1,2,3]){
 for(const [id,part,indexField] of [
  ['carousel','platform'],['mini_roundabout','platform'],['ferris_wheel','cabin','car'],
  ['ferris_wheel_legacy','cabin','car'],['kraken','pod','arm'],['kraken_legacy','pod','arm'],
  ['coaster','car','car'],['splash','boat']
 ]){
  const build={id,x:10,z:16,rot};
  const def=M.items[id].ride;
  const track=id==='splash'?{length:10,points:[{x:0,y:0,z:0,s:0},{x:10,y:2,z:0,s:10,grade:.2}]}:undefined;
  const ride={build,def,phase:'running',time:5.3,duration:def.duration??12,angle:.43,track};
  for(const i of [0,def.slots.length-1]){
   const slot=def.slots[i],seat=R.seat(ride,i),pose=R.partPose(build,ride,part,slot[indexField]);
   if(part==='platform'){
    near(seat.x,pose.x+slot.x*Math.cos(pose.yaw)-slot.z*Math.sin(pose.yaw));
    near(seat.z,pose.z+slot.x*Math.sin(pose.yaw)+slot.z*Math.cos(pose.yaw));
    near(seat.heading,(slot.heading??0)-pose.yaw);
   }else{
    const offset=[slot.lateral??slot.x,slot.y,slot.forward??slot.z];
    for(const [axis,key] of ['x','y','z'].entries())
     near(seat[key],pose[key]+pose.side[axis]*offset[0]+pose.up[axis]*offset[1]+pose.forward[axis]*offset[2]);
    assert.deepEqual(seat.rideBasis,{right:pose.side,up:pose.up,forward:pose.forward});
   }
   if(id==='coaster')assert.deepEqual(seat,C.passenger(build,slot,ride.time/def.duration));
  }
  if(id!=='splash')assert.deepEqual(R.partPose(build,{...ride,phase:'loading',angle:0},part,0),R.partPose(build,null,part,0));
 }
}
console.log('Ride motion: shared model and passenger poses for eight current and legacy layouts across four rotations passed.');

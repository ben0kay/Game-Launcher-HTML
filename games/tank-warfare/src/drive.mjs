import {WORLD,clamp,height} from './world-data.mjs?v=9';
export const VEHICLE=Object.freeze({maxForward:13.5,maxReverse:5,acceleration:4.1,brake:11,turn:1.05,radius:1.95});
export const angleDelta=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function resetState(){return {x:WORLD.spawn.x,z:WORLD.spawn.z,yaw:0,speed:0,leftTravel:0,rightTravel:0};}
const approach=(x,target,step)=>x+clamp(target-x,-step,step);
export function step(s,input,world,dt){
 const throttle=Number(input.forward)-Number(input.reverse),turn=Number(input.left)-Number(input.right);
 const target=input.brake?0:throttle>0?VEHICLE.maxForward:throttle<0?-VEHICLE.maxReverse:0;
 const rate=input.brake?VEHICLE.brake:throttle?((s.speed*target<0)?VEHICLE.brake:VEHICLE.acceleration):2.5;
 s.speed=approach(s.speed,target,rate*dt);
 const yawStep=turn*VEHICLE.turn*(1-.35*Math.min(1,Math.abs(s.speed)/VEHICLE.maxForward))*dt;
 const yaw=s.yaw+yawStep;
 const dx=Math.sin(yaw)*s.speed*dt,dz=Math.cos(yaw)*s.speed*dt;
 const nx=s.x+dx,nz=s.z+dz;
 let distance=s.speed*dt;
 // Circle collision encloses the model conservatively at its centre; nose and tail receive additional probes.
 function clear(x,z){return !world.blocked(x,z,VEHICLE.radius)&&!world.blocked(x+Math.sin(yaw)*1.7,z+Math.cos(yaw)*1.7,1.65)&&!world.blocked(x-Math.sin(yaw)*1.7,z-Math.cos(yaw)*1.7,1.65);}
 if(clear(nx,nz)){s.x=nx;s.z=nz;s.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));}
 else{distance=0;s.speed=0;if(clear(s.x,s.z))s.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));}
 const actualYaw=angleDelta(s.yaw,yaw-yawStep);
 s.leftTravel+=distance+actualYaw*1.42;s.rightTravel+=distance-actualYaw*1.42;
 return s;
}
export function pose(s){
 const fx=Math.sin(s.yaw),fz=Math.cos(s.yaw),rx=Math.cos(s.yaw),rz=-Math.sin(s.yaw);
 const front=height(s.x+fx*2.5,s.z+fz*2.5),rear=height(s.x-fx*2.5,s.z-fz*2.5);
 const right=height(s.x+rx*1.4,s.z+rz*1.4),left=height(s.x-rx*1.4,s.z-rz*1.4);
 return {y:(front+rear+right+left)*.25,pitch:-Math.atan2(front-rear,5),roll:Math.atan2(right-left,2.8)};
}

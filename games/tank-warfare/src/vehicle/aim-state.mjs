// Lightweight, renderer-independent aim and recoil state. Angles are radians.
// Aiming is a visual arcade mechanic, not a physical weapon model.
export const AIM=Object.freeze({turnSpeed:1.8,pitchSpeed:1.5,minPitch:-.20,maxPitch:.46,reload:1.15,range:720});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const angleDifference=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function createAimState(){return {yaw:0,pitch:0,cooldown:0,recoil:0,kick:0,kickVelocity:0,shotYaw:0};}
export function resetAimState(s){Object.assign(s,createAimState());}
export function updateAim(s,yaw,pitch,dt){
 dt=clamp(dt,0,.1);
 s.yaw+=clamp(angleDifference(yaw,s.yaw),-AIM.turnSpeed*dt,AIM.turnSpeed*dt);
 s.yaw=angleDifference(s.yaw,0);
 s.pitch+=clamp(clamp(pitch,AIM.minPitch,AIM.maxPitch)-s.pitch,-AIM.pitchSpeed*dt,AIM.pitchSpeed*dt);
 s.cooldown=Math.max(0,s.cooldown-dt);s.recoil*=Math.exp(-dt*8);
 // Analytically damped spring prevents frame-rate-dependent instability.
 const a=s.kick,b=s.kickVelocity+11*a,e=Math.exp(-11*dt);
 s.kick=(a+b*dt)*e;s.kickVelocity=(b-11*(a+b*dt))*e;
}
export function triggerShot(s){
 if(s.cooldown>0)return false;s.cooldown=AIM.reload;s.recoil=1;s.kickVelocity+=1.85;s.shotYaw=s.yaw;return true;
}
// Bounded heightfield trace, no per-triangle raycaster or full scenery scan.
// Used for range estimation and the arcade shot visual endpoint.
export function traceGround(origin,dir,height,limit,range=AIM.range){
 let prev=0,entered=false;
 for(let t=0;t<=range;t+=3){
  const x=origin.x+dir.x*t,z=origin.z+dir.z*t,y=origin.y+dir.y*t;
  if(Math.abs(x)>limit||Math.abs(z)>limit){if(!entered){prev=t;continue;}const d=Math.max(0,prev);return {x:origin.x+dir.x*d,y:origin.y+dir.y*d,z:origin.z+dir.z*d,distance:d,hit:false};}
  entered=true;
  if(y<=height(x,z)){
   let lo=prev,hi=t;for(let i=0;i<7;i++){const mid=(lo+hi)*.5,mx=origin.x+dir.x*mid,mz=origin.z+dir.z*mid;if(origin.y+dir.y*mid<=height(mx,mz))hi=mid;else lo=mid;}
   const d=hi,xx=origin.x+dir.x*d,zz=origin.z+dir.z*d;return {x:xx,y:height(xx,zz),z:zz,distance:d,hit:true};
  }
  prev=t;
 }
 return {x:origin.x+dir.x*range,y:origin.y+dir.y*range,z:origin.z+dir.z*range,distance:range,hit:false};
}

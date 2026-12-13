'use strict';
(function(F){
const C=F.config;
function create(){const p={...C.spawn,y:0,yaw:0,pitch:0,bob:0,gait:0,sprinting:false,hp:100,maxHp:100};p.y=F.terrain.ground(p.x,p.z)+C.eye;return p;}
function look(p,dx,dy,invert){p.yaw=(p.yaw+dx*C.sensitivity)%(Math.PI*2);p.pitch=F.clamp(p.pitch+dy*C.sensitivity*(invert?1:-1),-1.48,1.48);}
function update(p,collision,keys,dt){
 const f=Number(keys.has('ArrowUp')||keys.has('KeyW'))-Number(keys.has('ArrowDown')||keys.has('KeyS'));
 const s=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
 const x=p.x,z=p.z;p.sprinting=!!(f||s)&&keys.has('ShiftRight');
 if(f||s){const l=Math.hypot(f,s),speed=p.sprinting?C.sprint:keys.has('ShiftLeft')?C.run:C.walk,sy=Math.sin(p.yaw),cy=Math.cos(p.yaw);
  collision.move(p,(sy*f+cy*s)*speed*dt/l,(-cy*f+sy*s)*speed*dt/l);
 }
 const moved=Math.hypot(p.x-x,p.z-z);p.bob=(p.bob+moved*(p.sprinting?1.15:keys.has('ShiftLeft')?1.35:1.65))%(Math.PI*2);
 p.gait+=(Number(moved>1e-5)-p.gait)*(1-Math.exp(-dt*12));
 const ground=F.terrain.ground(p.x,p.z)+C.eye;
 p.y=Math.max(ground-.05,p.y+(ground-p.y)*Math.min(1,dt*15));
}
F.player={create,look,update};
})(globalThis.Frost);

'use strict';
(function(B){
const C=B.config;
function create(){return {...B.room.spawn,y:C.eye,pitch:0,ammo:C.magazine,cooldown:0,reload:0,flash:0,recoil:0,bob:0,gait:0,health:C.maxHealth,hurt:0};}
function look(p,dx,dy,invert){p.yaw=(p.yaw+dx*C.sensitivity)%(Math.PI*2);p.pitch=Math.max(-1.48,Math.min(1.48,p.pitch+dy*C.sensitivity*(invert?1:-1)));}
function clear(x,z,enemy){const r=C.radius,b=B.room.bounds;if(x-r<b.minX||x+r>b.maxX||z-r<b.minZ||z+r>b.maxZ)return false;for(const o of B.room.colliders){if(Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)return false;}if(enemy&&enemy.health>0&&Math.hypot(x-enemy.x,z-enemy.z)<r+enemy.def.radius)return false;return true;}
function shoot(p){if(p.health<=0||p.cooldown>0||p.reload>0||p.ammo===0)return false;p.ammo--;p.cooldown=C.fireDelay;p.flash=C.flashTime;p.recoil=1;return true;}
function reload(p){if(p.health>0&&p.ammo<C.magazine&&p.reload===0)p.reload=C.reloadTime;}
function stanceTarget(keys){return keys.has('ControlRight')?C.crouchEye:C.eye;}
function damage(p,amount){if(p.health<=0)return false;p.health=Math.max(0,p.health-amount);p.hurt=.24;return true;}
function step(p,keys,dt,enemy){
 const prevY=p.y,prevHurt=p.hurt,target=stanceTarget(keys);p.y+=Math.sign(target-p.y)*Math.min(Math.abs(target-p.y),C.stanceRate*dt);p.hurt=Math.max(0,p.hurt-dt);
 const f=Number(keys.has('ArrowUp')||keys.has('KeyW'))-Number(keys.has('ArrowDown')||keys.has('KeyS')),s=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
 const len=Math.hypot(f,s);let moved=false;
 if(len){const c=Math.cos(p.yaw),a=Math.sin(p.yaw),speed=keys.has('ControlRight')?C.crouchSpeed:C.speed,dx=(a*f+c*s)*speed*dt/len,dz=(-c*f+a*s)*speed*dt/len;if(clear(p.x+dx,p.z,enemy)){p.x+=dx;moved=moved||Math.abs(dx)>1e-8;}if(clear(p.x,p.z+dz,enemy)){p.z+=dz;moved=moved||Math.abs(dz)>1e-8;}}
 const prevGait=p.gait,prevReload=p.reload,prevFlash=p.flash,prevRecoil=p.recoil;
 p.gait+=(Number(moved)-p.gait)*Math.min(1,dt*12);if(!moved&&p.gait<.001)p.gait=0;if(moved)p.bob=(p.bob+dt*9)%(Math.PI*2);
 p.cooldown=Math.max(0,p.cooldown-dt);p.flash=Math.max(0,p.flash-dt);p.recoil=Math.max(0,p.recoil-dt*7);
 if(p.reload>0){p.reload=Math.max(0,p.reload-dt);if(p.reload===0)p.ammo=C.magazine;}
 return moved||prevY!==p.y||prevHurt!==p.hurt||prevGait!==p.gait||prevReload!==p.reload||prevFlash!==p.flash||prevRecoil!==p.recoil;
}
function busy(p,keys){return keys.size>(keys.has('ControlRight')?1:0)||Math.abs(p.y-stanceTarget(keys))>1e-6||p.hurt>0||p.gait>0||p.cooldown>0||p.flash>0||p.recoil>0||p.reload>0;}
B.player={create,look,clear,shoot,reload,step,busy,damage,stanceTarget};
})(Blacksite);

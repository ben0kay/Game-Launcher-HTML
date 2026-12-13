'use strict';
(function(B){
const C=B.config;
function create(){return {...B.room.spawn,y:C.eye,pitch:0,ammo:C.magazine,cooldown:0,reload:0,flash:0,recoil:0,bob:0,gait:0};}
function look(p,dx,dy,invert){p.yaw=(p.yaw+dx*C.sensitivity)%(Math.PI*2);p.pitch=Math.max(-1.48,Math.min(1.48,p.pitch+dy*C.sensitivity*(invert?1:-1)));}
function clear(x,z){const r=C.radius,b=B.room.bounds;if(x-r<b.minX||x+r>b.maxX||z-r<b.minZ||z+r>b.maxZ)return false;for(const o of B.room.colliders){if(Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)return false;}return true;}
function shoot(p){if(p.cooldown>0||p.reload>0||p.ammo===0)return false;p.ammo--;p.cooldown=C.fireDelay;p.flash=.055;p.recoil=1;return true;}
function reload(p){if(p.ammo<C.magazine&&p.reload===0)p.reload=C.reloadTime;}
function step(p,keys,dt){
 const f=Number(keys.has('ArrowUp')||keys.has('KeyW'))-Number(keys.has('ArrowDown')||keys.has('KeyS')),s=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
 const len=Math.hypot(f,s),c=Math.cos(p.yaw),a=Math.sin(p.yaw);let moved=false;
 if(len){const dx=(a*f+c*s)*C.speed*dt/len,dz=(-c*f+a*s)*C.speed*dt/len;if(clear(p.x+dx,p.z)){p.x+=dx;moved=moved||Math.abs(dx)>1e-8;}if(clear(p.x,p.z+dz)){p.z+=dz;moved=moved||Math.abs(dz)>1e-8;}}
 p.gait+=(Number(moved)-p.gait)*Math.min(1,dt*12);if(moved)p.bob=(p.bob+dt*9)%(Math.PI*2);
 p.cooldown=Math.max(0,p.cooldown-dt);p.flash=Math.max(0,p.flash-dt);p.recoil=Math.max(0,p.recoil-dt*7);
 if(p.reload>0){p.reload=Math.max(0,p.reload-dt);if(p.reload===0)p.ammo=C.magazine;}
}
B.player={create,look,clear,shoot,reload,step};
})(Blacksite);

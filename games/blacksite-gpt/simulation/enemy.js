'use strict';
(function(B){
function create(placement=B.enemyContent.placements[0]){const def=B.enemyContent.types[placement.type];return {id:placement.id,def,x:placement.x,z:placement.z,yaw:placement.yaw,pitch:0,health:def.health,think:0,...B.weapons.create(def.weaponId),cooldown:def.initialDelay,fall:0,aiming:false,muzzle:new Float32Array(3)};}
function muzzle(e){const d=e.def,cp=Math.cos(e.pitch),s=Math.sin(e.yaw),c=Math.cos(e.yaw);e.muzzle[0]=e.x+s*cp*d.muzzleForward;e.muzzle[1]=d.aimHeight+Math.sin(e.pitch)*d.muzzleForward;e.muzzle[2]=e.z-c*cp*d.muzzleForward;return e.muzzle;}
function damage(e,amount){if(e.health<=0)return false;e.health=Math.max(0,e.health-amount);if(e.health===0){e.flash=0;e.recoil=0;B.weapons.cancel(e);e.aiming=false;}return true;}
function playerShot(p,e){if(!e||e.health<=0)return false;const cp=Math.cos(p.pitch),dx=Math.sin(p.yaw)*cp,dy=Math.sin(p.pitch),dz=-Math.cos(p.yaw)*cp,y=p.y+Math.sin(p.bob*2)*p.gait*.018,r=e.def.radius;
 const t=B.rays.box(p.x,y,p.z,dx,dy,dz,e.x-r,0,e.z-r,e.x+r,e.def.height,e.z+r,64);
 if(!Number.isFinite(t)||B.rays.cover(p.x,y,p.z,dx,dy,dz,t)!==Infinity)return false;
 return damage(e,p.weapon.damage);
}
function accuracy(def,distance){const a=def.accuracy,t=Math.max(0,Math.min(1,(distance-a.nearDistance)/(a.farDistance-a.nearDistance)));return a.near+(a.far-a.near)*t;}
function step(e,p,dt,onShot,random=Math.random){
 if(e.health<=0){const old=e.fall;e.fall=Math.min(1,e.fall+dt/e.def.fallTime);return old!==e.fall;}
 const prevYaw=e.yaw,prevPitch=e.pitch,prevHealth=p.health,prevReload=e.reload;
 const weaponChanged=B.weapons.step(e,dt);e.think-=dt;
 if(e.ammo===0&&e.cooldown<=0&&e.reload===0&&e.reserveRounds>0)B.weapons.reload(e);
 if(e.think<=0){
  e.think=e.def.decisionInterval;const dx=p.x-e.x,dz=p.z-e.z,dist=Math.hypot(dx,dz),ty=p.y-.13;
  if(dist>.001){e.yaw=Math.atan2(dx,-dz);e.pitch=Math.max(-.65,Math.min(.65,Math.atan2(ty-e.def.aimHeight,dist)));}
  const m=muzzle(e);e.aiming=p.health>0&&dist<=e.def.range&&B.rays.visible(m[0],m[1],m[2],p.x,ty,p.z);
  if(e.aiming&&B.weapons.fire(e)){if(random()<accuracy(e.def,dist))B.player.damage(p,e.weapon.damage);if(onShot)onShot(e,m);}
 }
 return weaponChanged||prevReload!==e.reload||prevYaw!==e.yaw||prevPitch!==e.pitch||prevHealth!==p.health;
}
function busy(e,p){return (e.health>0&&p.health>0&&(e.ammo>0||e.reserveRounds>0||B.weapons.busy(e)))||(e.health<=0&&e.fall<1);}
B.enemy={create,muzzle,damage,playerShot,step,busy,accuracy};
})(Blacksite);

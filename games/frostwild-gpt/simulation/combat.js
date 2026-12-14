'use strict';
(function(F){
const C=F.config;
function damage(target,amount){if(target.hp<=0||!Number.isFinite(amount)||amount<=0)return false;target.hp=Math.max(0,target.hp-amount);return true;}
function lineClear(a,b,collision,ay,by){
 const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),steps=Math.max(1,Math.ceil(d/.35));
 for(let i=1;i<steps;i++){const t=i/steps,x=a.x+dx*t,z=a.z+dz*t;if(!collision.clear(x,z)||F.terrain.ground(x,z)+.12>ay+(by-ay)*t)return false;}
 return true;
}
function canHit(a,b,reach,arc,yaw,pitch,collision,ay,by){
 const dx=b.x-a.x,dz=b.z-a.z,dy=by-ay,d=Math.hypot(dx,dz);
 if(d>reach||Math.abs(dy)>1.8)return false;
 // Camera direction uses -Z forward; enemies convert their own heading to this convention.
 const h=d<.001?1:(Math.sin(yaw)*dx-Math.cos(yaw)*dz)/d;
 if(h<Math.cos(arc))return false;
 if(Math.abs(Math.atan2(dy,Math.max(.001,d))-pitch)>Math.PI*.29)return false;
 return lineClear(a,b,collision,ay,by);
}
function create(collision,visualRandom=Math.random){
 const actors=F.enemies.encounters.map(r=>{const def=F.enemies.records[r.type],z=r.trailZ,x=F.terrain.trail(z);return {id:r.id,def,x,z,y:F.terrain.ground(x,z),homeX:x,homeZ:z,yaw:0,hp:def.maxHp,maxHp:def.maxHp,state:'idle',elapsed:0,cooldown:0,walk:0,gait:0,phase:r.trailZ*.17,flash:0};});
 function strike(player,id){
  const profile=F.items.attacks[id];if(!profile||player.hp<=0)return null;
  let target=null,nearest=Infinity;
  for(const e of actors){if(e.hp<=0)continue;const d=Math.hypot(e.x-player.x,e.z-player.z);if(d>=nearest)continue;
   if(canHit(player,e,profile.reach,profile.arc,player.yaw,player.pitch,collision,player.y,e.y+1.05)){target=e;nearest=d;}}
  if(!target)return null;
  damage(target,profile.damage);target.flash=.18;
  if(!target.hp){target.deathPose={...target,hp:1};const impulse=profile.deathImpulse||{forward:.5,side:0,lift:0},sy=Math.sin(player.yaw),cy=Math.cos(player.yaw);
   target.deathMotion={seed:Math.floor(visualRandom()*4294967296)>>>0,x:sy*impulse.forward+cy*impulse.side,z:-cy*impulse.forward+sy*impulse.side,lift:impulse.lift};target.state='dead';target.elapsed=0;}else if(target.state!=='attack'){target.state='chase';}
  return target;
 }
 function walkToward(e,x,z,dt,stop=0){
  const dx=x-e.x,dz=z-e.z,d=Math.hypot(dx,dz);if(d<=stop||d<.001||dt<=0)return false;
  const step=Math.min(d-stop,e.def.speed*dt),oldX=e.x,oldZ=e.z,heading=Math.atan2(dx,dz);
  e.yaw=heading;
  function attempt(angle){const x0=e.x,z0=e.z;collision.move(e,Math.sin(angle)*step,Math.cos(angle)*step);for(const other of actors){if(other===e||other.hp<=0)continue;const r=e.def.bodyRadius+other.def.bodyRadius+.12;const d2=(e.x-other.x)**2+(e.z-other.z)**2;if(d2<r*r&&d2<(x0-other.x)**2+(z0-other.z)**2){e.x=x0;e.z=z0;break;}}}
  attempt(heading);
  if(Math.hypot(e.x-oldX,e.z-oldZ)<step*.2){for(const angle of [.85,-.85]){attempt(heading+angle);if(Math.hypot(e.x-oldX,e.z-oldZ)>step*.2)break;}}
  const moved=Math.hypot(e.x-oldX,e.z-oldZ);e.walk=(e.walk+moved*5)%(Math.PI*2);e.y=F.terrain.ground(e.x,e.z);return moved>.001;
 }
 function tick(player,dt){
  let playerHit=false;for(const e of actors){
   if(e.hp<=0){const duration=e.def.death.duration;if(e.elapsed<duration){e.elapsed=Math.min(duration,e.elapsed+dt);if(e.elapsed>=duration){delete e.deathPose;delete e.deathMotion;}}continue;}
   e.gait+=(Number(e.state==='walk')-e.gait)*(1-Math.exp(-dt*12));
   e.flash=Math.max(0,e.flash-dt);e.cooldown=Math.max(0,e.cooldown-dt);
   if(player.hp<=0)continue;
   const dx=player.x-e.x,dz=player.z-e.z,d=Math.hypot(dx,dz),def=e.def;
   if(e.state==='attack'){
    const before=e.elapsed;e.elapsed+=dt;
    if(before<def.impact&&e.elapsed>=def.impact&&canHit(e,player,def.reach,Math.PI*.27,Math.PI-e.yaw,0,collision,e.y+1.2,player.y-.35)){if(damage(player,def.damage))playerHit=true;}
    if(e.elapsed>=def.duration){e.state='chase';e.elapsed=0;e.cooldown=def.cooldown;}
    continue;
   }
   if(Math.hypot(player.x-e.homeX,player.z-e.homeZ)>def.leash){e.state=walkToward(e,e.homeX,e.homeZ,dt,.15)?'walk':'idle';continue;}
   if(e.state==='idle'&&d>def.aggro)continue;
   if(d>def.reach*.78){e.state=walkToward(e,player.x,player.z,dt,def.reach*.72)?'walk':'chase';continue;}
   if(d>.01)e.yaw=Math.atan2(dx,dz);
   e.state='chase';if(!e.cooldown&&lineClear(e,player,collision,e.y+1.2,player.y-.35)){e.state='attack';e.elapsed=0;}
  }return playerHit;
 }
 // Keep actors from overlapping, without introducing a second static collision system.
 function separate(player,previousX,previousZ){
  for(const e of actors){if(e.hp<=0)continue;const r=e.def.bodyRadius+.30,d=Math.hypot(player.x-e.x,player.z-e.z);if(d<r&&d<Math.hypot(previousX-e.x,previousZ-e.z)){player.x=previousX;player.z=previousZ;player.y=F.terrain.ground(player.x,player.z)+C.eye;}}
 }
 function nearby(player){let target=null,best=14,dead=null,deadDist=14;for(const e of actors){const d=Math.hypot(player.x-e.x,player.z-e.z);if(e.hp>0&&d<best){best=d;target=e;}else if(e.hp<=0&&e.elapsed<e.def.death.duration&&d<deadDist){deadDist=d;dead=e;}}return target||dead;}
 return {actors,strike,tick,separate,nearby};
}
F.combat={create,damage,canHit};
})(globalThis.Frost);

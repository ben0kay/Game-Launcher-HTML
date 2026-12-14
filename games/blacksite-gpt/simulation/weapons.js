'use strict';
(function(B){
// Actor-local state with one loaded magazine and actual retained spare magazines.
function create(id){const weapon=B.weaponContent.types[id];if(!weapon)throw Error('Unknown weapon '+id);return {weapon,ammo:weapon.magazineSize,magazines:Array(weapon.spareMagazines).fill(weapon.magazineSize),reserveRounds:weapon.magazineSize*weapon.spareMagazines,cooldown:0,reload:0,reloadSlot:-1,flash:0,recoil:0};}
function fire(a){if(a.health<=0||a.cooldown>0||a.reload>0||a.ammo<=0)return false;a.ammo--;a.cooldown=a.weapon.shotInterval;a.flash=a.weapon.flashTime;a.recoil=1;return true;}
function reload(a){if(a.health<=0||a.reload>0||a.ammo>=a.weapon.magazineSize)return false;let slot=-1,best=a.ammo;for(let i=0;i<a.magazines.length;i++)if(a.magazines[i]>best){best=a.magazines[i];slot=i;}if(slot<0)return false;a.reloadSlot=slot;a.reload=a.weapon.reloadTime;return true;}
function cancel(a){a.reload=0;a.reloadSlot=-1;}
function step(a,dt){
 const oldReload=a.reload,oldFlash=a.flash,oldRecoil=a.recoil;
 a.cooldown=Math.max(0,a.cooldown-dt);a.flash=Math.max(0,a.flash-dt);a.recoil=Math.max(0,a.recoil-dt*a.weapon.recoilDecay);
 if(a.reload>0){a.reload=Math.max(0,a.reload-dt);if(a.reload<=1e-8){a.reload=0;const slot=a.reloadSlot,loaded=a.magazines[slot],old=a.ammo;if(old>0)a.magazines[slot]=old;else a.magazines.splice(slot,1);a.ammo=loaded;a.reserveRounds+=old-loaded;a.reloadSlot=-1;}}
 return oldReload!==a.reload||oldFlash!==a.flash||oldRecoil!==a.recoil;
}
function busy(a){return a.cooldown>0||a.reload>0||a.flash>0||a.recoil>0;}
function reloadPose(a){return a.reload>0?Math.sin(Math.PI*a.reload/a.weapon.reloadTime)*a.weapon.reloadDrop:0;}
B.weapons={create,fire,reload,cancel,step,busy,reloadPose};
})(Blacksite);

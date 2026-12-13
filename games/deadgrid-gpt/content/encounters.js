"use strict";
// Data-only enemy catalogue and encounter settings; separate from the simulation.
const DeadgridEncounterData = (() => {
  const enemies = Object.freeze({
    husk: Object.freeze({id:"husk",hp:60,speed:86,radius:12,damage:12,attackInterval:.8,stagger:.14,skin:"#849456",armor:"#493c58",eyes:"#b9ff76"})
  });
  const cargoYard = Object.freeze({
    enemyId:"husk",firstWave:12,waveIncrement:4,maxWave:48,maxAlive:8,
    initialDelay:.7,spawnInterval:.85,warmup:1.1,collapse:.65,minSpawnDistance:190,
    playerHp:100,bulletDamage:20,exitRadius:34,maxBloodSplats:64,
    weaponSpread:{baseDegrees:1.2,sustainedDegrees:1.4,movingDegrees:.65},exit:{x:1450,y:1160},
    spawnPoints:[{x:384,y:112},{x:688,y:320},{x:208,y:650},{x:725,y:745},{x:1184,y:330},{x:1420,y:600},{x:710,y:1160},{x:1140,y:930}]
  });
  return {enemies,cargoYard};
})();

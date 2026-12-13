"use strict";
// Data-only enemy catalogue and encounter settings; separate from the simulation.
const DeadgridEncounterData = (() => {
  const enemies = Object.freeze({
    husk: Object.freeze({id:"husk",name:"Husk",shape:"shambler",hp:60,speed:86,radius:12,damage:12,attackInterval:.8,windup:.20,strikeTime:.22,knockResist:.18,stagger:.14,skin:"#849456",armor:"#493c58",eyes:"#b9ff76"}),
    skitter: Object.freeze({id:"skitter",name:"Skitter",shape:"stalker",hp:36,speed:150,radius:11,damage:8,attackInterval:.65,windup:.13,strikeTime:.19,knockResist:.05,stagger:.06,weave:.22,skin:"#a8c93a",armor:"#4d2b5c",eyes:"#ff9a2e"}),
    bulwark: Object.freeze({id:"bulwark",name:"Bulwark",shape:"bulwark",hp:240,speed:48,radius:21,damage:26,attackInterval:1.25,windup:.36,strikeTime:.32,knockResist:.72,stagger:.07,skin:"#6a4f8f",armor:"#322647",eyes:"#ff3b3b"})
  });
  const cargoYard = Object.freeze({
    enemyId:"husk",spawnPools:[{round:1,ids:["husk","husk","skitter","husk"]},{round:2,ids:["husk","skitter","husk","bulwark","skitter"]},{round:3,ids:["husk","skitter","bulwark","skitter","husk","bulwark"]}],firstWave:12,waveIncrement:4,maxWave:48,maxAlive:8,
    initialDelay:.7,spawnInterval:.85,warmup:1.1,collapse:.65,minSpawnDistance:190,
    playerHp:100,sprint:{max:100,multiplier:1.28,drain:22,recover:18,delay:.65},bulletDamage:20,exitRadius:34,maxBloodSplats:64,
    weaponSpread:{baseDegrees:1.2,sustainedDegrees:1.4,movingDegrees:.65},exit:{x:1450,y:1160},
    spawnPoints:[{x:384,y:112},{x:688,y:320},{x:208,y:650},{x:725,y:745},{x:1184,y:330},{x:1420,y:600},{x:710,y:1160},{x:1140,y:930}]
  });
  return {enemies,cargoYard};
})();

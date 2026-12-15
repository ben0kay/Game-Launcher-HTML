'use strict';

const ParkMedicalDefinitions=(()=>{
 const risks=Object.freeze({thrill:.0005,gentle:.00005,children:.000025,scenic:.00001});
 const severities=Object.freeze({
  minor:Object.freeze({weight:90,requiredStaff:1,priority:1,enabled:true}),
  major:Object.freeze({weight:9,requiredStaff:1,priority:2,enabled:true,stabilization:12,transportPace:1.5,recovery:Object.freeze([60,120])}),
  critical:Object.freeze({weight:1,requiredStaff:2,priority:3,enabled:true,stabilization:18,transportPace:1.15,recovery:Object.freeze([180,300])})
 });
 const speed=Object.freeze([.75,.90,1,1.20,1.50]);
 const defaults=Object.freeze({treatmentMinutes:20,maxWaitMinutes:120,responsePaceMultiplier:1.5,careTimeout:180,assistanceTimeout:180,departurePace:1.45,activeLimit:64,historyLimit:64,seed:0x4d454431});
 const probability=value=>Number.isFinite(value)&&value>=0&&value<=1;
 function risk(asset){
  if(probability(asset?.capabilities?.injuryRisk))return asset.capabilities.injuryRisk;
  const group=asset?.catalogueGroup;
  if(Object.hasOwn(risks,group))return risks[group];
  // Save-only ride assets can lack catalogue metadata.
  return asset?.ride?.appeal?.includes('thrill')?risks.thrill:
   asset?.ride?.appeal?.includes('gentle')?risks.gentle:0;
 }
 function roll(state){
  return (Math.imul(state,1664525)+1013904223)>>>0;
 }
 return {risks,severities,speed,defaults,probability,risk,roll};
})();
if(typeof module!=='undefined')module.exports=ParkMedicalDefinitions;

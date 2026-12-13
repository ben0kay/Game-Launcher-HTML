'use strict';

// Authoritative live upgrades. RES-07A establishes the contract; RES-08 adds
// the first playable retrofit. Do not register a discovery before its effects work.
const ParkUpgradeDefinitions=Object.freeze({
 rapid_loading:{
  name:'Rapid loading controls',description:'Speeds up normal loading and dispatch by 20%.',
  blueprint:'engineering_rapid_loading',compatibility:{assets:['coaster']},
  installation:{cost:950,duration:75},effects:{stats:{boardingSpeedMultiplier:1.2}}
 }
});

if(typeof module!=='undefined')module.exports=ParkUpgradeDefinitions;

'use strict';

// Authoritative live upgrades. Each entry uses registered stat consumers and
// a connected ride, service or staff-welfare mechanic work site.
const ParkUpgradeDefinitions=Object.freeze({
 rapid_loading:{
  name:'Rapid loading controls',description:'Speeds up normal loading and dispatch by 20%.',
  blueprint:'engineering_rapid_loading',compatibility:{assets:['coaster','custom_coaster_station','carousel','cyclone','abyss_drop','kraken','kraken_legacy','ferris_wheel','ferris_wheel_legacy','miniature_railway','splash']},
  installation:{cost:950,duration:75},effects:{stats:{boardingSpeedMultiplier:1.2}}
 },
 reinforced_machinery:{
  name:"Reinforced machinery",description:"Reduces condition deterioration by 20%.",
  blueprint:'engineering_reinforced_machinery',compatibility:{"traits":{"ride":true,"conditionProfile.failure":true}},
  installation:{cost:450,duration:60},effects:{stats:{"conditionDecayMultiplier":0.8}}
 },
 precision_components:{
  name:"Precision components",description:"Reduces random breakdown hazard by 25%.",
  blueprint:'engineering_precision_components',compatibility:{"traits":{"ride":true,"conditionProfile.failure":true}},
  installation:{cost:650,duration:75},effects:{stats:{"breakdownRiskMultiplier":0.75}}
 },
 improved_service_equipment:{
  name:"Improved service equipment",description:"Increases service speed by 20%; service time is divided by 1.2.",
  blueprint:'engineering_improved_service_equipment',compatibility:{"traits":{"cat":"shops","service.takeaway":true},"assets":["restaurant","balloon_shop","umbrella_shop"]},
  installation:{cost:250,duration:45},effects:{stats:{"serviceSpeedMultiplier":1.2}}
 },
 expanded_staff_seating:{
  name:"Expanded staff seating",description:"Increases staff lounge capacity by 25% (rounded to a whole space).",
  blueprint:'engineering_expanded_staff_seating',compatibility:{"traits":{"staffRest.capacity":true,"staffWelfare.leisure":true}},
  installation:{cost:300,duration:45},effects:{stats:{"staffWelfareCapacityMultiplier":1.25}}
 },
 premium_staff_furnishings:{
  name:"Premium staff furnishings",description:"Increases boredom relief during lounge breaks by 20%.",
  blueprint:'engineering_premium_staff_furnishings',compatibility:{"traits":{"staffRest.capacity":true,"staffWelfare.leisure":true}},
  installation:{cost:350,duration:45},effects:{stats:{"staffLeisureReliefMultiplier":1.2}}
 }
});

if(typeof module!=='undefined')module.exports=ParkUpgradeDefinitions;

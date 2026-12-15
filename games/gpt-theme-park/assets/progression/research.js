'use strict';

const ParkResearchDefinitions=Object.freeze({
 fields:Object.freeze({
  rides:'Rides',
  attractions:'Attractions',
  commercial:'Shops & Dining',
  scenery:'Scenery & Theming',
  facilities:'Facilities',
  engineering:'Engineering & Upgrades'
 }),
 skills:Object.freeze([.70,.85,1,1.25,1.50]),
 outcomes:Object.freeze({
  breakthroughMultiplier:Object.freeze([.75,.875,1,1.125,1.25]),
  setbackChance:Object.freeze([.12,.09,.06,.03,.01]),
  maxBreakthrough:.75,setbackLoss:.05,maxSetbacks:2
 }),
 funding:Object.freeze({
  off:{label:'Off',daily:0,multiplier:0},
  low:{label:'Low',daily:50,multiplier:.65},
  standard:{label:'Standard',daily:150,multiplier:1},
  high:{label:'High',daily:300,multiplier:1.30},
  intensive:{label:'Intensive',daily:600,multiplier:1.60}
 }),
 technologies:Object.freeze({
  unlock_ferris_wheel:{
   title:'Ferris wheel design',field:'rides',description:'An observation wheel blueprint with colourful gondolas.',
   work:3600,weight:1,acquisitionFee:1200
  },
  engineering_rapid_loading:{
   title:'Rapid loading controls',field:'engineering',description:'A station controller that shortens the wait before dispatch.',
   work:4200,weight:1,acquisitionFee:1400
  },
  unlock_kraken:{title:'Kraken design',field:'rides',description:'A fearsome eight-tentacle sea-monster ride with synchronized lifting mechanisms.',work:5400,weight:1,acquisitionFee:2400,prerequisites:'blueprint:unlock_ferris_wheel'},
  unlock_abyss_drop:{title:"Abyss Drop design",field:'rides',description:"A high vertical drop tower with a controlled release and braking system.",work:6600,weight:1,acquisitionFee:2600,prerequisites:'blueprint:unlock_ferris_wheel'},
  unlock_space_science_center:{title:"Space Science Center design",field:'attractions',description:"An indoor space exhibition and planetarium for curious visitors.",work:4200,weight:1,acquisitionFee:1400},
  unlock_garden_restaurant:{title:"Garden Restaurant design",field:'commercial',description:"A full-service dining venue with terrace tables.",work:3600,weight:1,acquisitionFee:1000},
  unlock_premium_restroom:{title:"Premium restroom design",field:'facilities',description:"A spacious public washroom with greater service capacity.",work:3000,weight:1,acquisitionFee:700},
  unlock_grand_fountain:{title:"Grand fountain design",field:'scenery',description:"A large ornamental fountain for prominent plazas.",work:1800,weight:1,acquisitionFee:300},
  engineering_reinforced_machinery:{title:"Reinforced machinery",field:'engineering',description:"Reduces condition deterioration by 20%.",work:3000,weight:1,acquisitionFee:800},
  engineering_precision_components:{title:"Precision components",field:'engineering',description:"Reduces random breakdown hazard by 25%.",work:4200,weight:1,acquisitionFee:1200,prerequisites:'blueprint:engineering_reinforced_machinery'},
  engineering_improved_service_equipment:{title:"Improved service equipment",field:'engineering',description:"Increases service speed by 20%; service time is divided by 1.2.",work:2400,weight:1,acquisitionFee:600},
  engineering_expanded_staff_seating:{title:"Expanded staff seating",field:'engineering',description:"Increases staff lounge capacity by 25% (rounded to a whole space).",work:2100,weight:1,acquisitionFee:500},
  engineering_premium_staff_furnishings:{title:"Premium staff furnishings",field:'engineering',description:"Increases boredom relief during lounge breaks by 20%.",work:2400,weight:1,acquisitionFee:650},
  engineering_staff_recreation:{title:'Staff recreation facilities',field:'engineering',description:'Unlocks a physical recreation pavilion for Staff Lounges, improving happiness and boredom recovery.',work:2400,weight:1}
 })
});

if(typeof module!=='undefined')module.exports=ParkResearchDefinitions;

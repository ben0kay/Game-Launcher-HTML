'use strict';

const ParkResearchDefinitions=Object.freeze({
 fields:Object.freeze({
  rides:'Rides',
  commercial:'Commercial',
  scenery:'Scenery & Theming',
  facilities:'Facilities',
  engineering:'Engineering',
  infrastructure:'Infrastructure'
 }),
 skills:Object.freeze([.70,.85,1,1.25,1.50]),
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
  unlock_kraken:{title:'Kraken design',field:'rides',description:'A fearsome eight-tentacle sea-monster ride with synchronized lifting mechanisms.',work:5400,weight:1,acquisitionFee:2400,prerequisites:'blueprint:unlock_ferris_wheel'}
 })
});

if(typeof module!=='undefined')module.exports=ParkResearchDefinitions;

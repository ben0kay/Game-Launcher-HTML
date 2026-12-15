'use strict';
// Preset circuit and construction timeline catalogue. The model, renderer and
// positional audio share a single compiled timeline per authored track.
const ParkTrackPresets=(()=>{
 const T=typeof ParkTrackCore!=='undefined'?ParkTrackCore:require('../../simulation/tracks/track-core.js');
 const C=typeof ParkCoaster!=='undefined'?ParkCoaster:require('./coaster.js');
 const R=typeof ParkMiniatureRailwayTrack!=='undefined'?ParkMiniatureRailwayTrack:require('./miniature-railway.js');
 function create(entries){
  const presets=Object.create(null);
  for(const [key,circuit] of Object.entries(entries)){
   if(!/^[a-z][a-z0-9_]*$/.test(key)||!circuit?.samples?.length||!circuit.placement||
      typeof circuit.placement.delay!=='function'||typeof circuit.placement.progress!=='function'||
      !Array.isArray(circuit.placement.cues)||!circuit.placement.cues.length)
    throw new Error('Invalid authored track preset: '+key);
   presets[key]=circuit;
  }
  Object.freeze(presets);
  function get(key){
   if(!Object.hasOwn(presets,key))throw new Error('Unknown authored track preset: '+key);
   return presets[key];
  }
  function timelineFor(construction){
   return construction?.profile==='track'?get(construction.trackPreset).placement:null;
  }
  function progress(construction,finish){
   const timeline=timelineFor(construction);
   return timeline?timeline.progress(finish):T.placementProgress(finish);
  }
  function validate(items){for(const item of Object.values(items))timelineFor(item.construction)}
  return Object.freeze({get,timelineFor,progress,validate});
 }
 const registry=create({skyloop:C,miniature_railway:R});
 if(typeof ParkModel!=='undefined')registry.validate(ParkModel.items);
 return Object.freeze({...registry,create});
})();
if(typeof module!=='undefined')module.exports=ParkTrackPresets;

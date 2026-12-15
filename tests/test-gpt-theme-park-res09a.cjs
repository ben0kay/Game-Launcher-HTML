'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js');
const D=require('../games/gpt-theme-park/assets/progression/research.js'),View=require('../games/gpt-theme-park/simulation/progression/research-view.js'),P=require('../games/gpt-theme-park/assets/progression/definitions.js');
const gates=[["abyss_drop","unlock_abyss_drop","rides",2600],["space_science_center","unlock_space_science_center","attractions",1400],["restaurant","unlock_garden_restaurant","commercial",1000],["premium_restroom","unlock_premium_restroom","facilities",700],["grand_fountain","unlock_grand_fountain","scenery",300]];
assert.deepEqual(Object.keys(D.fields),['rides','attractions','commercial','scenery','facilities','engineering']);
const fresh=M.defaults(),graph=View.create(P,M);
assert.equal(fresh.progression.researchField,'all');
assert(graph.snapshot(fresh).fields.every(f=>f.available));
assert(!M.selectResearchField(fresh,'infrastructure'));
for(const id of ['carousel','cyclone','mini_roundabout','carnival_water_blaster','burger','lemonade','restroom','outhouse','bench','bin','garden','plaza','queue','recruitment','research_centre','staff_lounge','staff_canteen','staff_restroom'])assert(M.assetAvailability(fresh,id).available,id);
for(const [asset,id,field,fee] of gates){
 const park=M.defaults(),other=M.defaults();
 assert.equal(D.technologies[id].field,field);assert.equal(D.technologies[id].acquisitionFee,fee);
 assert(!M.assetAvailability(park,asset).available);assert(graph.assetHidden(park,asset));
 assert(!M.acquireBlueprint(park,id).ok);
 if(asset==='abyss_drop'){assert(!M.recordProgression(park,'research',id));assert(M.recordProgression(park,'research','unlock_ferris_wheel'));assert(M.acquireBlueprint(park,'unlock_ferris_wheel').ok);}
 assert(M.recordProgression(park,'research',id));assert(!graph.assetHidden(park,asset));assert(!M.assetAvailability(park,asset).available);
 const cash=park.cash;assert(M.acquireBlueprint(park,id).ok);assert.equal(park.cash,cash-fee);
 assert(M.assetAvailability(park,asset).available);assert(!M.acquireBlueprint(park,id).ok);assert.equal(park.cash,cash-fee);
 assert(M.assetAvailability(M.normalize(JSON.parse(JSON.stringify(park))),asset).available);assert(!M.assetAvailability(other,asset).available);
}
const old=M.defaults();old.builds.push({id:'grand_fountain',x:8,z:8,rot:0});const restored=M.normalize(old);assert(restored?.builds.length===1);assert(M.structureMovePlan(restored,restored.builds[0],{x:20,z:20},0).ok);assert(!M.assetAvailability(restored,'grand_fountain').available);
console.log('RES-09A: six populated fields, starter availability, secrecy, discovery, one-time purchase, isolation, save and legacy placement passed.');

'use strict';

const assert=require('node:assert/strict');
const {create}=require('../games/gpt-theme-park/assets/registry.js');
const definitions=require('../games/gpt-theme-park/assets/definitions.js');
const M=require('../games/gpt-theme-park/model.js');

const {items,catalogue}=create(definitions);
assert.equal(Object.keys(items).length,definitions.length);
assert.deepEqual(catalogue,M.catalogue);
assert.deepEqual(catalogue.rides.ids,['coaster','splash','kraken','carousel','ferris_wheel','mini_roundabout']);
assert.deepEqual(catalogue.shops.ids,['burger','restaurant','lemonade','balloon_shop']);
assert.deepEqual(catalogue.facilities.groups[0].ids,['recruitment','staff_lounge','research_centre','staff_canteen','staff_restroom','maintenance_depot']);
assert.deepEqual(catalogue.scenery.groups.map(group=>group.key),['trees','flowers','shrubs','furniture','lighting','water','fences','structures','decor','theming']);
assert.deepEqual(catalogue.scenery.groups.find(group=>group.key==='furniture').ids,
 ['bench','iron_bench','picnic']);
assert.equal(items.ferris_wheel_legacy.w,6);
assert.equal(items.ferris_wheel.w,8);
assert(!catalogue.rides.ids.includes('ferris_wheel_legacy'));

const garden=items.garden;
assert.throws(()=>create([garden,{...garden}]),/Duplicate asset ID: garden/);
assert.throws(()=>create([{...garden,h:0}]),/Invalid footprint for garden/);
assert.throws(()=>create([{...garden,w:1.5}]),/Invalid footprint for garden/);
assert.throws(()=>create([{...garden,capabilities:{fly:true}}]),/Unknown capability for garden: fly/);
assert.throws(()=>create([{...garden,capabilities:{placement:'floating'}}]),/Invalid capability for garden: placement/);

const extraKiosk={...items.lemonade,id:'juice_kiosk',name:'Juice kiosk',catalogueOrder:5};
const extended=create([...definitions,extraKiosk]);
assert.deepEqual(extended.catalogue.shops.groups.find(g=>g.key==='drink').ids,['lemonade','juice_kiosk']);
assert.equal(extended.items.juice_kiosk.capabilities.model,'lemonadeKiosk');
assert.equal(extended.items.juice_kiosk.service.capacity,2);

const state=M.defaults();
const previousSave={...state,builds:[
 {id:'recruitment',x:5,z:5,rot:0},
 {id:'staff_lounge',x:10,z:5,rot:1},
 {id:'ferris_wheel',x:20,z:5,rot:0,price:8,condition:70}
]};
const loaded=M.normalize(previousSave);
assert(loaded);
assert.deepEqual(loaded.builds.map(build=>build.id),['recruitment_legacy','staff_lounge_legacy','ferris_wheel_legacy']);
assert.equal(M.guestPrice(loaded.builds[2]),8);
assert.equal(M.condition(loaded.builds[2]),70);

console.log('Theme Park asset validation, catalogue order, extension and legacy save compatibility passed.');

for(const asset of definitions)assert(typeof asset.description==='string'&&asset.description.trim()&&asset.description.length<=240,asset.id);
for(const value of ['', '   ', 5, null, 'x'.repeat(241)])assert.throws(()=>create([{...garden,description:value}]),/Invalid description for garden/);
for(const value of [0,-1,Infinity,NaN,'3',null])assert.throws(()=>create([{...garden,height:value}]),/Invalid height for garden/);
const {description:omitted,...withoutDescription}=garden;assert.equal(create([withoutDescription]).items.garden.description,undefined);

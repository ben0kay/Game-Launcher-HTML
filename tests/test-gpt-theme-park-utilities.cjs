'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park');
const U=require(path.join(root,'simulation/utilities/manager.js'));
const M=require(path.join(root,'model.js'));
const source={id:'example',utilities:{electricityKw:3}};
const profile=U.resolveProfile(source);
assert.deepEqual(profile,{electricityKw:3,waterLitresPerHour:0});
assert(Object.isFrozen(profile));source.utilities.electricityKw=99;assert.equal(profile.electricityKw,3);
assert.equal(U.resolveProfile({id:'none'}),undefined);
for(const utilities of [null,[],1,{electricityKw:-1},{waterLitresPerHour:Infinity},{electricityKw:NaN},{electricityKw:'3'},{waterLitresPerHour:null},{gas:5}])assert.throws(()=>U.resolveProfile({id:'bad',utilities}),/Invalid utility profile/);
assert.deepEqual(Object.keys(U.resources),['electricity','water']);
const mgr=M.utilities;
const r={id:'restaurant'},wc={id:'restroom'},ride={id:'carousel'},splash={id:'splash',completesAt:10},bench={id:'bench'},pathTile={id:'plaza'};
assert(Object.isFrozen(M.items.restaurant.utilities));
assert.deepEqual(mgr.profileFor('restaurant'),{electricityKw:18,waterLitresPerHour:500,perService:{electricityKwh:.12,waterLitres:10}});
assert.deepEqual(mgr.profileFor('bench'),{electricityKw:0,waterLitresPerHour:0});
assert.deepEqual(mgr.sync([r,wc,ride,splash,bench,pathTile]),{electricityKw:20.5,waterLitresPerHour:500,consumers:4,activeConsumers:3});
assert(Object.isFrozen(mgr.snapshot()));
r.open=false;assert.equal(mgr.demandFor(r).electricityKw,0);
assert.deepEqual(mgr.sample(),{electricityKw:2.5,waterLitresPerHour:0,consumers:4,activeConsumers:2});
delete r.open;wc.sanitationClosed=true;ride.breakdown=true;delete splash.completesAt;
assert.deepEqual(mgr.sample(),{electricityKw:26.2,waterLitresPerHour:600,consumers:4,activeConsumers:3});
assert.deepEqual(mgr.sync([splash,bench]),{electricityKw:8,waterLitresPerHour:100,consumers:1,activeConsumers:1});
assert.deepEqual(mgr.sync([]),{electricityKw:0,waterLitresPerHour:0,consumers:0,activeConsumers:0});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'park-sw.js'),'utf8'),app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const script='simulation/utilities/manager.js?v=5';
assert(html.indexOf(script)>=0&&html.indexOf(script)<html.indexOf('assets/registry.js?v='));
assert(sw.includes("'"+script+"'"));assert(app.includes('M.utilities.sync(state.builds)')&&app.includes('M.utilities.sample()'));
console.log('UTIL-01A: validated immutable profiles, demand, operational states, membership and startup wiring passed.');

// UTIL-01B: catalogue coverage (including legacy assets), normalized immutable rates,
// and intentionally zero-use objects. Values are provisional and may be tuned.
const definitions=require(path.join(root,'assets/definitions.js'));
const zeroIds=new Set(['tennis_court','hedge_maze','umbrella_shop']);
const poweredScenery=new Set(['lantern','tall_lamp','fountain','grand_fountain']);
let count=0,active=0,expectedKw=0,expectedWater=0;
for(const asset of definitions){
 const needsUtility=['rides','play','staff','shops','carnival','attractions'].includes(asset.cat)&&!zeroIds.has(asset.id)||poweredScenery.has(asset.id);
 const p=mgr.profileFor(asset.id);
 assert(Object.isFrozen(p),asset.id);
 assert(Number.isFinite(p.electricityKw)&&p.electricityKw>=0&&Number.isFinite(p.waterLitresPerHour)&&p.waterLitresPerHour>=0,asset.id);
 if(needsUtility){assert(p.electricityKw>0||p.waterLitresPerHour>0,asset.id+' missing utility profile');count++;const draw=mgr.demandFor({id:asset.id});expectedKw+=draw.electricityKw;expectedWater+=draw.waterLitresPerHour;active+=Number(draw.electricityKw>0||draw.waterLitresPerHour>0);}
 else assert.deepEqual(p,{electricityKw:0,waterLitresPerHour:0},asset.id+' passive');
}
const demand=mgr.sync(definitions.map(a=>({id:a.id})));
assert.equal(demand.consumers,count);
assert.equal(demand.activeConsumers,active);
assert(Math.abs(demand.electricityKw-expectedKw)<1e-8);
assert(Math.abs(demand.waterLitresPerHour-expectedWater)<1e-8);
assert(mgr.profileFor('premium_restroom').perService.waterLitres>mgr.profileFor('restroom').perService.waterLitres);
assert.equal(mgr.profileFor('restroom').perService.waterLitres,6);
assert(mgr.profileFor('restaurant').waterLitresPerHour>mgr.profileFor('burger').waterLitresPerHour);
assert(mgr.profileFor('coaster').electricityKw>mgr.profileFor('carousel').electricityKw);
assert(mgr.profileFor('grand_fountain').waterLitresPerHour>mgr.profileFor('fountain').waterLitresPerHour);
assert(mgr.profileFor('tall_lamp').electricityKw>mgr.profileFor('lantern').electricityKw);
mgr.sync([]);
console.log('UTIL-01B: all active catalogue families, legacy profiles, passive zero demand and aggregate demand passed.');


for(const utilities of [{active:null},{idle:{electricityKw:-1}},{standby:{waterLitres:4}},
 {perService:{waterLitres:NaN}},{perDispatch:{electricityKw:1}},{schedule:'day'}]){
 assert.throws(()=>U.resolveProfile({id:'invalid',utilities}),/Invalid utility profile/);
}
assert(Object.isFrozen(mgr.profileFor('splash').active));
assert(Object.isFrozen(mgr.profileFor('restaurant').perService));

// UTIL-02A: every powered ride/show uses its existing operational hook; public services and lamps use existing events/schedule.
for(const asset of definitions.filter(a=>a.ride&&mgr.profileFor(a.id).electricityKw>0)){
 const p=mgr.profileFor(asset.id),b={id:asset.id};
 assert(p.idle&&p.active&&p.standby,asset.id+' activity profile');
 assert(p.active.electricityKw>=p.idle.electricityKw&&p.idle.electricityKw>=p.standby.electricityKw,asset.id+' load order');
 mgr.sync([b]);assert.equal(mgr.demandFor(b).electricityKw,p.idle.electricityKw);
 mgr.setActive(b,true);assert.equal(mgr.demandFor(b).electricityKw,p.active.electricityKw);
 b.open=false;mgr.setActive(b,false);assert.equal(mgr.demandFor(b).electricityKw,p.standby.electricityKw);
}
for(const id of ['outhouse','restroom','premium_restroom']){const p=mgr.profileFor(id);assert.equal(p.waterLitresPerHour,0);assert(p.perService.waterLitres>0);}
for(const id of ['lemonade','burger','restaurant','space_science_center'])assert(mgr.profileFor(id).perService.waterLitres>0,id);
for(const id of ['lantern','tall_lamp'])assert.equal(mgr.profileFor(id).schedule,'night');
mgr.sync([]);
console.log('UTIL-02A: expanded ride modes, public service quantities, lamps and legacy profiles passed.');

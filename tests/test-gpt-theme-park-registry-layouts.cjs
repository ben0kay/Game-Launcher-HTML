'use strict';
const assert=require('node:assert/strict');
const Registry=require('../games/gpt-theme-park/assets/registry.js');
const Visual=require('../games/gpt-theme-park/assets/models/registry.js');
const Migrations=require('../games/gpt-theme-park/persistence/migrations.js');
const layouts=require('../games/gpt-theme-park/assets/layouts.js');
const definitions=require('../games/gpt-theme-park/assets/definitions.js');

// New aliases need no central whitelist change.
const base={id:'test_kiosk',name:'Test kiosk',cat:'scenery',w:1,h:1,height:1,cost:10};
const alias={...base,capabilities:{model:'sharedTestModel'}};
const {items}=Registry.create([alias]);
const builder={build(){}};
assert.equal(Visual.create(items,{sharedTestModel:builder}).test_kiosk,builder);
assert.throws(()=>Visual.create(items,{}),/Missing park visual/);
assert.throws(()=>Visual.create(items,{sharedTestModel:builder},{sharedTestModel:builder}),/Duplicate park visual/);
assert.throws(()=>Visual.create(items,{sharedTestModel:{}}),/Invalid park visual/);
for(const model of ['',null,12,'bad key','../bad','constructor','prototype','__proto__'])assert.throws(()=>Registry.create([{...base,capabilities:{model}}]),/Invalid capability/);
assert.equal(Visual.create({test_kiosk:base},{test_kiosk:builder}).test_kiosk,builder);
assert.throws(()=>Visual.create({test_kiosk:base},{}),/Missing park visual/);
assert.deepEqual(Object.keys(Visual.create({land:{id:'land',capabilities:{placement:'landPurchase'}}},{})),[]);
assert.throws(()=>Visual.create({land:{id:'land',capabilities:{placement:'landPurchase',model:'missing'}}},{}),/Missing park visual/);

// Legacy ownership already exists in the layout table; no second map is authored.
const registered=Registry.create(definitions).items;
const rules=Migrations.create(registered,layouts);
for(const [current,rule] of Object.entries(layouts)){
 for(const [v,legacy] of Object.entries(rule.legacy)){
  assert.equal(rules.relocationId(legacy),current);
  const raw={id:current,x:4,z:6,rot:2,layout:Number(v)};
  const restored=rules.restoreBuilding(raw,3);
  assert.equal(restored.id,legacy);assert.equal(restored.x,4);assert.equal(restored.rot,2);
  assert.equal(raw.id,current);
  const canonical=rules.stamp({id:legacy,x:4,z:6,rot:2});
  assert.equal(canonical.layout,undefined);
  assert.equal(rules.restoreBuilding(canonical,3),canonical);
 }
 assert.equal(rules.relocationId(current),current);
 assert.equal(rules.stamp({id:current}).layout,rule.current);
}
assert.equal(rules.relocationId('tree'),'tree');
const synthetic={new_asset:{catalogueOrder:0},old_asset:{},second_asset:{catalogueOrder:0}};
const fixture={new_asset:{current:2,legacy:{1:'old_asset'}}};
const compiled=Migrations.create(synthetic,fixture);
assert.equal(compiled.relocationId('old_asset'),'new_asset');
assert.equal(compiled.restoreBuilding({id:'new_asset'},3).id,'old_asset');
assert.throws(()=>Migrations.create(synthetic,{...fixture,second_asset:{current:2,legacy:{1:'old_asset'}}}),/Invalid legacy asset layout/);
assert.throws(()=>Migrations.create(synthetic,{new_asset:{current:2,legacy:{1:'second_asset'}}}),/Invalid legacy asset layout/);
assert.throws(()=>Migrations.create(synthetic,{new_asset:{current:2,legacy:{'01':'old_asset'}}}),/Invalid legacy asset layout/);
assert.throws(()=>Migrations.create(synthetic,{new_asset:{current:2,legacy:null}}),/Invalid asset layout/);
assert.throws(()=>Migrations.create(synthetic,{...fixture,old_asset:{current:2,legacy:{1:'new_asset'}}}),/Invalid legacy asset layout/);
console.log('CORE-17A/B: registry aliases, builder validation, layout ownership, synthetic replacement and restoration passed.');

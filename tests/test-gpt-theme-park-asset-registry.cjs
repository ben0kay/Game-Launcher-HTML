'use strict';

const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {create}=require('../games/gpt-theme-park/assets/registry.js');
const definitions=require('../games/gpt-theme-park/assets/definitions.js');
const M=require('../games/gpt-theme-park/model.js');

const {items,catalogue}=create(definitions);
assert.equal(Object.keys(items).length,definitions.length);
assert.deepEqual(catalogue,M.catalogue);
const publicIds=Object.values(catalogue).flatMap(menu=>menu.ids);
assert.equal(new Set(publicIds).size,publicIds.length);
assert.deepEqual(new Set(publicIds),new Set(definitions.filter(asset=>asset.catalogueOrder!==undefined).map(asset=>asset.id)));
for(const [category,menu] of Object.entries(catalogue)){
 for(const group of menu.groups??[menu]){
  let last=-1;
  for(const id of group.ids){
   const asset=items[id];
   assert.equal(asset.catalogueCategory??asset.cat,category);
   assert.equal(asset.catalogueGroup,group.key);
   assert(asset.catalogueOrder>last);
   last=asset.catalogueOrder;
  }
 }
}
assert.equal(items.ferris_wheel_legacy.w,6);
assert.equal(items.ferris_wheel.w,8);
assert(!catalogue.rides.ids.includes('ferris_wheel_legacy'));

const garden=items.garden;
assert.throws(()=>create([garden,{...garden}]),/Duplicate asset ID: garden/);
assert.throws(()=>create([{...garden,h:0}]),/Invalid footprint for garden/);
assert.throws(()=>create([{...garden,w:1.5}]),/Invalid footprint for garden/);
assert.throws(()=>create([{...garden,capabilities:{fly:true}}]),/Unknown capability for garden: fly/);
assert.throws(()=>create([{...garden,capabilities:{placement:'floating'}}]),/Invalid capability for garden: placement/);

const lemonade=definitions.find(asset=>asset.id==='lemonade');
// Definition fingerprint captured before the Lemonade Stand extraction.
assert.equal(createHash('sha256').update(JSON.stringify(lemonade)).digest('hex'),
 '3fb2a3d235f39b5e94b997bf298a42f899e8421fbfb943672ca1b2843e97ec3a');
const burger=definitions.find(asset=>asset.id==='burger');
assert.equal(burger,require('../games/gpt-theme-park/assets/buildings/shops/food/burger-stand/definition.js'));
assert.equal(burger.catalogueGroup,'food');
assert.ok(catalogue.shops.groups.find(g=>g.key==='food').ids.includes('burger'));
const templates=require('../games/gpt-theme-park/assets/definitions/templates.js');
const first=templates.kiosk(lemonade),second=templates.kiosk(lemonade);
assert.deepEqual(first,lemonade);
first.service.effects.thirst.relief=5;
assert.equal(second.service.effects.thirst.relief,50);
assert.equal(lemonade.service.effects.thirst.relief,50);
const drinkGroup=catalogue.shops.groups.find(g=>g.key==='drink');
const order=Math.max(...drinkGroup.ids.map(id=>items[id].catalogueOrder))+1;
const extraKiosk=templates.kiosk({...lemonade,id:'juice_kiosk',name:'Juice kiosk',catalogueOrder:order});
const extended=create([...definitions,extraKiosk]);
assert.deepEqual(extended.catalogue.shops.groups.find(g=>g.key==='drink').ids,[...drinkGroup.ids,'juice_kiosk']);
assert.equal(extended.items.juice_kiosk.capabilities.model,'lemonadeKiosk');
assert.equal(extended.items.juice_kiosk.service.capacity,2);

const state=M.defaults();
const previousSave={...state,builds:[
 {id:'recruitment',x:5,z:5,rot:0},
 {id:'staff_lounge',x:10,z:5,rot:1},
 {id:'ferris_wheel',x:20,z:5,rot:0,price:8,condition:70},
 {id:'lemonade',x:30,z:5,rot:2,price:4}
]};
const loaded=M.normalize(previousSave);
assert(loaded);
assert.deepEqual(loaded.builds.map(build=>build.id),['recruitment_legacy','staff_lounge_legacy','ferris_wheel_legacy','lemonade']);
assert.equal(M.guestPrice(loaded.builds[2]),8);
assert.equal(M.condition(loaded.builds[2]),70);
assert.equal(loaded.builds[3].rot,2);
assert.equal(M.guestPrice(loaded.builds[3]),4);

console.log('Theme Park asset validation, catalogue order, extension and legacy save compatibility passed.');

for(const asset of definitions)assert(typeof asset.description==='string'&&asset.description.trim()&&asset.description.length<=240,asset.id);
for(const value of ['', '   ', 5, null, 'x'.repeat(241)])assert.throws(()=>create([{...garden,description:value}]),/Invalid description for garden/);
for(const value of [0,-1,Infinity,NaN,'3',null])assert.throws(()=>create([{...garden,height:value}]),/Invalid height for garden/);
const {description:omitted,...withoutDescription}=garden;assert.throws(()=>create([withoutDescription]),/Invalid description/);
assert.throws(()=>create([{...garden,name:' '}]),/Invalid name/);
assert.throws(()=>create([{...garden,cost:-1}]),/Invalid cost/);
assert.throws(()=>create([{...garden,heigth:2}]),/Unknown asset property.*heigth/);
assert.throws(()=>create([garden,{...garden,id:'another_path'}]),/Duplicate catalogue order/);
assert.throws(()=>create([{...garden,id:'original_path_legacy'}]),/Non-public asset in catalogue/);
assert.throws(()=>create([{...garden,catalogueOrder:undefined,catalogueCategory:'paths'}]),/Invalid catalogue order/);
assert.throws(()=>create([{...lemonade,service:{...lemonade.service,capcity:2}}]),/Unknown service property/);
assert.throws(()=>create([{...lemonade,service:{...lemonade.service,seconds:0}}]),/Invalid service/);
assert.throws(()=>create([{...lemonade,construction:{shel:5}}]),/Unknown construction property/);
const Visual=require('../games/gpt-theme-park/assets/models/registry.js');
const kioskVisual={build(){}};
assert.equal(Visual.create({juice_kiosk:extended.items.juice_kiosk},{lemonadeKiosk:kioskVisual}).juice_kiosk,kioskVisual);
assert.throws(()=>Visual.create({garden},{art:{build(){},motion:{source:'unknown',draw(){}}}}),/Invalid park visual/);
assert.throws(()=>Visual.create({garden},{garden:{build(){},motion:{source:'service',draw(){}}}}),/Missing motion provider/);

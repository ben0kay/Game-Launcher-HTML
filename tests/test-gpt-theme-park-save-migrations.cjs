'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const rules=require('../games/gpt-theme-park/persistence/migrations.js');
const layouts=require('../games/gpt-theme-park/assets/layouts.js');
const mapsKey='gpt-theme-park-maps-v1';
const park=M.defaults();
const builds=[
 {id:'recruitment',x:2,z:2,rot:1},
 {id:'tree',x:4,z:2,rot:0}, // Occupies a tile used by the larger rotated centre.
 {id:'staff_lounge',x:8,z:2,rot:2},
 {id:'ferris_wheel',x:14,z:8,rot:0,price:9,condition:83}
];
const old={...park,builds,staff:[{id:'maya',home:'2:2',energy:41}]};
const input=structuredClone(old);
const restored=M.normalize(old);
assert.deepEqual(old,input);
assert.deepEqual(restored.builds.map(b=>b.id),['recruitment_legacy','tree','staff_lounge_legacy','ferris_wheel_legacy']);
assert.deepEqual(restored.staff,[{id:'maya',home:'2:2',stamina:41}]);
assert.equal(restored.builds[3].price,9);
assert.equal(restored.builds[3].condition,83);
assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(restored))),restored);
for(const id of Object.keys(layouts)){
 let current=M.defaults();
 if(id==='ferris_wheel'||id==='kraken'){
  current.progression.completedResearch=['unlock_ferris_wheel'];
  current.progression.acquiredBlueprints=['unlock_ferris_wheel'];
  if(id==='kraken'){current.progression.completedResearch.push('unlock_kraken');current.progression.acquiredBlueprints.push('unlock_kraken')}
  current=M.normalize(current);
 }
 const result=M.place(current,id,4,4,1);
 assert(result.ok,result.reason);
 assert.equal(result.build.layout,2);
 assert.equal(M.normalize(current).builds[0].id,id);
 for(const layout of [null,'2',0,99]){
  assert.equal(M.normalize({...current,builds:[{...result.build,layout}]}),null);
 }
 assert.equal(M.normalize({...current,builds:[{...result.build,layout:1}]}).builds[0].id,layouts[id].legacy[1]);
}
assert.equal(M.normalize({...old,builds:[{...builds[0],layout:2},...builds.slice(1)]}),null,'A larger footprint may overlap a neighbor');
assert.equal(M.normalize({...old,builds:[...builds,{id:'unknown',x:2,z:20,rot:0}]}),null);
assert.equal(M.normalize({...park,builds:[{...builds[1],layout:7}]}),null);
assert.equal(M.normalize({...park,version:'3'}),null);
assert.equal(M.normalize({...park,version:4}),null);
assert.equal(M.normalize({...park,version:1,builds:undefined}).version,3);
assert.deepEqual(M.normalize({...park,version:2,builds:[{id:'queue',x:2,z:2,rot:0}]}).builds,
 [{id:'plaza',x:2,z:2,rot:0}]);
assert.throws(()=>rules.create(M.items,{tree:{current:2,legacy:{1:'missing'}}}),/Invalid legacy/);

const slots=[
 {name:'Classic',park:old,metadata:{keep:true}},
 {name:'Future',park:{...park,version:4}},
 {name:'Broken',park:{...park,builds:[null]}},
 null
];
const legacy=JSON.stringify(old),original=JSON.stringify(slots);
const storage=new Map([[mapsKey,original],[M.SAVE,legacy]]);
let writes=0;
const store={getItem:key=>storage.get(key)??null,setItem(key,value){writes++;storage.set(key,value)}};
assert.deepEqual(M.savedMaps(store).map(m=>m.name),['Classic','Previous park (legacy save)']);
assert.equal(storage.get(mapsKey),original);
assert.equal(writes,0);
assert(!M.saveMap(store,'Future',park,'FUTURE').ok);
assert(!M.saveMap(store,'Broken',park).ok);
assert(!M.saveMap(store,'Invalid park',{...park,version:4}).ok);
assert.equal(writes,0);
assert(M.saveMap(store,'New',park).ok);
assert.deepEqual(JSON.parse(storage.get(mapsKey)).slice(1),slots);
assert.equal(storage.get(M.SAVE),legacy);
assert(M.saveMap(store,'CLASSIC',restored,'Classic').ok);
assert.deepEqual(JSON.parse(storage.get(mapsKey)).slice(2),slots.slice(1));
const after=storage.get(mapsKey);
assert(!M.saveMap({...store,setItem(){throw Error('quota')}},'Retry',park).ok);
assert.equal(storage.get(mapsKey),after);
for(const raw of ['{','null','{"version":4}']){
 storage.set(mapsKey,raw);
 assert(!M.saveMap(store,'New',park).ok);
 assert.equal(storage.get(mapsKey),raw);
}
console.log('Park save migrations: legacy and current footprints, version validation, round trips and untouched slots passed.');

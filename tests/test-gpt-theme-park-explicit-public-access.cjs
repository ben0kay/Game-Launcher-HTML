'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const Registry=require('../games/gpt-theme-park/assets/registry.js');
const raw=require('../games/gpt-theme-park/assets/buildings/shops/food/burger-stand/definition.js');
const base={...raw,id:'access_fixture',w:3,h:4,catalogueOrder:undefined,catalogueGroup:undefined,
 access:{queue:false,entrance:{x:1,z:4},exit:{x:1,z:-1}}};
const fixture=M.createForMap(undefined,{additionalAssets:[base,{...base,id:'shared_access_fixture',access:{queue:false,entrance:{x:1,z:4},exit:{x:1,z:4}}}]});
assert(Object.isFrozen(fixture.items.access_fixture.access.entrance));
for(const invalid of [{queue:true,entrance:{x:1,z:4},exit:{x:1,z:-1}},
 {queue:false,entrance:{x:1,z:1},exit:{x:1,z:-1}},
 {queue:false,entrance:{x:-1,z:-1},exit:{x:1,z:-1}}]){
 assert.throws(()=>Registry.create([{...base,access:invalid}]),/Invalid public access/);
}
assert.throws(()=>Registry.create([{...base,catalogueOrder:900,catalogueGroup:'food'}]),/Invalid public access/);
const expected=[[[1,4,0,1],[1,-1,0,-1]],[[-1,1,-1,0],[4,1,1,0]],[[1,-1,0,-1],[1,4,0,1]],[[4,1,1,0],[-1,1,-1,0]]];
for(let rot=0;rot<4;rot++){
 const b={id:base.id,x:16,z:25,rot},ports=fixture.placementAccess(b);
 assert.deepEqual(ports.map(p=>[p.x-b.x,p.z-b.z,p.dx,p.dz]),expected[rot]);
 assert.deepEqual(ports.map(p=>p.role),['entrance','exit']);
 assert.equal(fixture.buildingPorts(b).length,0);
 const keys=ports.map(fixture.tileKey),net={distance:new Int32Array(fixture.KEY_COUNT).fill(-1)};
 net.distance[keys[0]]=0;
 assert.equal(fixture.resolvePublicAccess(b,net),null);
 net.distance[keys[1]]=0;
 assert.deepEqual(fixture.resolvePublicAccess(b,net),{entry:keys[0],exit:keys[1]});
 assert.equal(fixture.resolvePublicAccess(b,net,key=>key===keys[0]),null);
 assert.equal(fixture.sharedAccess(b,net),null,'legacy provider must not admit explicit layouts');
 const shared=fixture.placementAccess({...b,id:'shared_access_fixture'});
 assert.equal(shared.length,1);assert.equal(shared[0].role,'shared');
}
for(const item of Object.values(M.items).filter(i=>i.ride?.walkUp&&i.ports?.length===1)){
 const b={id:item.id,x:16,z:25,rot:0};
 assert.equal(M.placementAccess(b)[0].role,'shared');
 assert.equal(M.buildingPorts(b)[0].role,'exit');
}
const park=fixture.defaults(),b={id:base.id,x:16,z:25,rot:0};
park.builds.push(b);
const seed=fixture.seedFrontageAccess(park,b);
assert.equal(seed.blocked.length,0);assert.equal(seed.tiles.length,2);
assert.equal(fixture.seedFrontageAccess(park,b).tiles.length,0);
console.log('Explicit public access validation, rotations, shared/split markers, connectivity, legacy admission guard and paid paving passed.');

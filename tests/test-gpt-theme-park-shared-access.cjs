'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const O=require('../games/gpt-theme-park/rendering/overlays.js');
const C=require('../games/gpt-theme-park/simulation/placement/change-scope.js');
for(const id of ['burger','lemonade','balloon_shop','carnival_strength_tester','carnival_water_blaster']){
 for(let rot=0;rot<4;rot++){
  const b={id,x:16,z:35,rot},front=M.shopFront(b),p=M.placementAccess(b);
  assert(p.length>0,id);
  assert(p.every(q=>q.role==='shared'&&q.dx===front.dx&&q.dz===front.dz),id);
  assert.equal(new Set(p.map(q=>M.tileKey(q))).size,p.length);
  if(M.items[id].w===2&&M.items[id].h===2)assert.equal(p.length,2,id);
  assert.equal(M.buildingPorts(b).length,0,id+' must not acquire dedicated queue ports');
 }
}
assert.deepEqual(M.placementAccess({id:'carousel',x:16,z:35,rot:0}),M.buildingPorts({id:'carousel',x:16,z:35,rot:0}));
const state=M.defaults(),b=M.place(state,'burger',16,35,0).build;
assert(b);
const [left,right]=M.placementAccess(b);
assert(M.placePaths(state,'plaza',left,left).ok);
const before=state.cash,seed=M.seedFrontageAccess(state,b);
assert.equal(seed.blocked.length,0);
assert.equal(seed.tiles.length,1);
assert.equal(seed.tiles[0].id,'plaza');
assert.equal(seed.tiles[0].x,right.x);
assert.equal(seed.tiles[0].z,right.z);
assert.equal(before-state.cash,seed.cost);
assert.equal(M.seedFrontageAccess(state,b).cost,0,'idempotent');
assert.equal(C.resolve(C.building(M.items.burger)).access,true);
assert.equal(C.resolve(C.building(M.items.burger)).graph,false);
const calls=[],geo={box:(...a)=>calls.push(['box',a]),quad:(...a)=>calls.push(['quad',a]),tri:(...a)=>calls.push(['tri',a])};
const draw=O.create(geo,M).accessArrow;
for(let rot=0;rot<4;rot++){
 calls.length=0;draw(M.placementAccess({id:'burger',x:16,z:35,rot})[0]);
 assert.equal(calls.filter(c=>c[0]==='box').length,1);
 assert.deepEqual(calls.filter(c=>c[0]==='tri').map(c=>c[1].at(-1)),['#1689cf','#d84d4d']);
}
console.log('Shared access markers, rotation, paid paving, ride separation and revision passed.');

'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),S=require('../games/gpt-theme-park/simulation/facilities/shops.js'),C=require('../games/gpt-theme-park/simulation/facilities/carnival.js');
for(const id of ['burger','lemonade','balloon_shop','carnival_strength_tester','carnival_water_blaster']){
 for(let rot=0;rot<4;rot++){
  const b={id,x:16,z:35,rot},tiles=M.sharedFrontageTiles(b),keys=tiles.map(M.tileKey),distance=new Int32Array(M.KEY_COUNT).fill(-1);
  assert(keys.length>=2,id);
  for(const key of keys)distance[key]=0;
  const net={distance};
  assert.deepEqual(M.sharedAccess(b,net),{entry:keys[0],exit:keys[0]});
  assert.deepEqual(M.sharedAccess(b,net,()=>true,keys.at(-1)),{entry:keys.at(-1),exit:keys.at(-1)});
  distance[keys[0]]=-1;
  assert.deepEqual(M.sharedAccess(b,net),{entry:keys[1],exit:keys[1]});
  assert.equal(M.sharedAccess(b,net,()=>false),null);
  assert.deepEqual(M.placementAccess(b).map(M.tileKey),keys);
 }
}
const park=M.defaults(),p=(x,z)=>({x,z});
assert(M.placePaths(park,'plaza',p(16,37),p(22,37)).ok);
const b=M.place(park,'burger',16,35).build;
assert(b);
const shops=S.create(()=>0),net=V.graph(park.builds);
shops.sync(park.builds,net);
const shop=shops.shops.get(M.ownerKey(b));
assert(shop.access);assert.equal(shop.access.entry,shop.access.exit);
const guest={...V.center(shop.access.entry),node:shop.access.entry,money:50,hunger:90,thirst:0,mood:80,elapsed:10,pace:2,walk:0,stage:'wandering'};
assert(shops.join(guest,shop));
assert.equal(guest.shopExit,guest.node);
for(let i=0;i<500&&guest.stage!=='wandering';i++)shops.tick(.1,()=>{});
assert.equal(guest.stage,'wandering');assert.equal(guest.node,shop.access.entry);
assert.equal(guest.money,45);
console.log('Shared shop/carnival frontage ordering, fallback, marker parity and counter return passed.');

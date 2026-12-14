'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),Shops=require('../games/gpt-theme-park/simulation/facilities/shops.js'),R=require('../games/gpt-theme-park/simulation/rides/rides.js'),Games=require('../games/gpt-theme-park/simulation/facilities/carnival.js');
const s=M.defaults(),p=(x,z)=>({x,z});
assert(M.placePaths(s,'plaza',p(16,37),p(22,37)).ok);
assert(M.placePaths(s,'garden',p(19,38),p(19,39)).ok);
const a=M.place(s,'burger',16,35).build,b=M.place(s,'burger',20,35).build;
assert(a&&b);assert.equal(M.guestPrice(a),5);assert(M.setGuestPrice(a,9));assert.equal(M.guestPrice(b),5);
assert(M.setGuestPrice(b,0));assert.equal(M.guestPrice(b),0);
assert.equal(M.defaultGuestPrice({id:'balloon_shop'}),3); // MERCH-01 intentional retail defaultassert.equal(M.guestPrice({id:'tree'}),null);assert(!M.setGuestPrice({id:'tree'},1));
assert(!M.setGuestPrice(a,NaN));assert.equal(M.guestPrice(a),9);
assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);
const moved=M.structureMovePlan(s,a,p(27,27));assert(moved.ok,moved.reason);assert.equal(moved.build.price,9);
s.minutes+=6;M.finishConstruction(s.builds,s.minutes);
const shops=Shops.create();shops.sync(s.builds,V.graph(s.builds));const shop=shops.shops.get(M.ownerKey(a)),free=shops.shops.get(M.ownerKey(b));
const guest=money=>({...V.center(shop.access.entry),node:shop.access.entry,stage:'wandering',pace:2,stamina:100,walk:0,money,mood:60,hunger:90,thirst:10,boredom:0,elapsed:0,patience:60});
assert(!shops.canEnter(guest(8),shop));assert(shops.canEnter(guest(0),free));
const g=guest(10);assert(shops.join(g,shop));M.setGuestPrice(a,100);
let paid=0;for(let i=0;i<100&&shop.served===0;i++)shops.tick(.1,fee=>paid+=fee);
assert.equal(shop.served,1);assert.equal(g.money,1);assert.equal(paid,9);assert.equal(shop.revenue,9);
assert(!shops.canEnter(guest(10),shop));assert(M.resetGuestPrice(a));assert.equal(M.guestPrice(a),5);
for(const id of ['carousel','ferris_wheel','coaster','splash','carnival_water_blaster','balloon_shop']){
 const build={id};assert(M.setGuestPrice(build,101));assert.equal(M.guestPrice(build),100);assert(M.setGuestPrice(build,-4));assert.equal(M.guestPrice(build),0);assert(M.resetGuestPrice(build));assert.equal(M.guestPrice(build),M.defaultGuestPrice(build));
}
const ride={build:{id:'carousel',price:17},def:M.items.carousel.ride};assert.equal(R.create().price(ride),17);
assert.equal(Games.price({build:{id:'carnival_water_blaster',price:0},def:M.items.carnival_water_blaster.carnival}),0);
console.log('Individual prices: defaults, independent buildings, free visits, affordability, accepted shop quotes, saves, moves and reset passed.');

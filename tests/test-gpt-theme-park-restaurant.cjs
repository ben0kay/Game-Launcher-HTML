'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),S=require('../games/gpt-theme-park/simulation/facilities/shops.js'),N=require('../games/gpt-theme-park/simulation/visitors/needs.js');
const unlockedPark=()=>{const park=M.defaults();assert(M.recordProgression(park,'research','unlock_garden_restaurant'));assert(M.acquireBlueprint(park,'unlock_garden_restaurant').ok);return park;};
const def=M.items.restaurant.service;
assert.equal(M.items.restaurant.w,9);assert.equal(M.items.restaurant.h,6);
assert.equal(def.tables.length,4);assert.equal(def.slots.length,16);assert.equal(def.capacity,50);
assert.equal(new Set(def.slots.map(s=>s.x+':'+s.z)).size,16);
for(let rot=0;rot<4;rot++){
 const park=unlockedPark(),b=M.place(park,'restaurant',12,12,rot).build;assert(b);
 assert.equal(M.footprint(b.id,b.x,b.z,rot).w,rot%2?6:9);
 const front=M.shopFront(b),entry=M.tileKey(front.middle);
 const net={distance:new Int32Array(M.KEY_COUNT).fill(-1),neighbors:()=>[]};net.distance[entry]=0;
 const shops=S.create(()=>.5);shops.sync([b],net);const shop=shops.shops.get(M.ownerKey(b));
 const guest=()=>({node:entry,target:null,x:shop.door.x,z:shop.door.z,y:0,heading:0,walk:0,pace:3,money:30,hunger:85,thirst:85,toilet:10,stamina:70,mood:60,elapsed:1,patience:40});
 assert(!shops.join(guest(),shop),'construction blocks admission');
 park.minutes=b.completesAt;M.finishConstruction(park.builds,park.minutes);
 const gs=Array.from({length:51},guest);
 for(const g of gs.slice(0,50))assert(shops.join(g,shop));assert(!shops.join(gs[50],shop));
 assert.equal(shop.indoorGuests.length,50);assert(shops.protects(b));
 for(const g of shop.indoorGuests){assert.equal(g.serviceTime,22.5);g.shopApproach=false;}
 shops.tick(.1,()=>assert.fail('early charge'));
 assert.equal(gs.filter(g=>g.shopSeat!=null).length,16);
 assert.equal(new Set(gs.filter(g=>g.shopSeat!=null).map(g=>g.shopSeat)).size,16);
 const g=gs[0],slot=def.slots[g.shopSeat];
 assert(Math.abs(g.x-(front.x+front.dz*slot.x+front.dx*slot.z))<1e-8);
 assert(Math.abs(g.z-(front.z-front.dx*slot.x+front.dz*slot.z))<1e-8);
 N.tick(g,1);assert(g.stamina>70&&g.toilet>10);
 let paid=0;b.open=false;
 shops.tick(23,n=>paid+=n);
 assert.equal(paid,50*12);assert.equal(shop.indoorGuests.length,0);assert.equal(shop.served,50);
 assert(gs.slice(0,50).every(g=>g.hunger===0&&g.thirst===0&&g.money===18&&g.shopSeat==null&&g.stage==='shopExit'));
 for(let i=0;i<100;i++)shops.tick(.25,n=>paid+=n);
 assert.equal(shop.departing.length,0);assert.equal(paid,600);assert(!shops.protects(b));
 assert(M.setVisitSetting(b,'visitCapacity',50));assert.equal(b.visitCapacity,50);
 assert(M.setVisitSetting(b,'visitCapacity',51));assert.equal(b.visitCapacity,50);
 assert.deepEqual(M.normalize(structuredClone(park)),park);
}
console.log('Restaurant: footprint, all rotations, 50 capacity, 16 unique visible seats, duration, needs, safe closure, payment and saves passed.');

const park=unlockedPark();
const venues=[
 M.place(park,'restaurant',12,12,0).build,
 M.place(park,'balloon_shop',24,12,0).build,
 M.place(park,'restroom',28,12,0).build
];
park.minutes+=30;
M.finishConstruction(park.builds,park.minutes);
const net={distance:new Int32Array(M.KEY_COUNT).fill(-1),neighbors:()=>[]};
for(const venue of venues){
 const front=M.shopFront(venue);
 net.distance[M.tileKey(front.middle??front.left)]=0;
}
const shops=S.create(()=>.5);
shops.sync(venues,net);
const older=V.profileForAge(72,'walking',1,()=>.5).personality;
const energetic=V.profileForAge(16,'walking',1,()=>.5).personality;
function visitor(shop,personality,extra={}){
 return {node:shop.access.entry,x:shop.door.x,z:shop.door.z,walk:0,pace:3,
  hunger:90,thirst:90,toilet:90,stamina:80,money:50,personality,...extra};
}
for(const venue of venues){
 const shop=shops.shops.get(M.ownerKey(venue));
 assert(M.setVisitSetting(venue,'visitSeconds',10));
 const slow=visitor(shop,older),quick=visitor(shop,energetic);
 assert(shops.join(slow,shop)&&shops.join(quick,shop));
 assert(slow.serviceTime>10&&quick.serviceTime<10,venue.id+' scales the configured baseline');
}
const dining=shops.shops.get(M.ownerKey(venues[0]));
const first=visitor(dining,older,{family:true,groupId:42});
const second=visitor(dining,energetic,{family:true,groupId:42});
const third=visitor(dining,energetic,{family:true,groupId:43});
assert(shops.join(first,dining));
assert.equal(shops.destination(second,()=>.99),dining);
assert(shops.join(third,dining)&&shops.join(second,dining));
for(const g of dining.indoorGuests)g.shopApproach=false;
shops.tick(.1,()=>assert.fail('early charge'));
assert.equal(def.slots[first.shopSeat].table,def.slots[second.shopSeat].table);
assert.notEqual(def.slots[first.shopSeat].table,def.slots[third.shopSeat].table);
venues[0].open=false;
assert(!shops.join(visitor(dining,older),dining));
shops.tick(20,()=>{});
assert.equal(dining.revenue,5*def.price);
assert.equal(dining.indoorGuests.length,0);
assert.equal(first.shopSeat,undefined);
console.log('Visit preferences: baseline scaling for all indoor venues, family routing and seating, and revenue on safe completion passed.');

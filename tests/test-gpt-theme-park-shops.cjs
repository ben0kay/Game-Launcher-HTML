'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const Shops=require('../games/gpt-theme-park/simulation/facilities/shops.js');
const p=(x,z)=>({x,z});
const s=M.defaults();

assert(M.placePaths(s,'plaza',p(16,37),p(22,37)).ok);
assert(M.placePaths(s,'garden',p(19,37),p(19,39)).ok);
const snap=M.shopPlacement(s,'lemonade',p(17,37),0);
assert.equal(snap.rot,0);
assert.equal(M.shopPaving(s,snap,M.occupancy(s)),'plaza');
assert.deepEqual(M.shopFront(snap).right,p(17,37));
const first=M.place(s,'lemonade',snap.x,snap.z,snap.rot).build;
const second=M.place(s,'lemonade',21,35,0).build;
assert.equal(M.buildingPorts(first).length,0,'shops need no ride lanes');
assert(M.place(s,'lemonade',25,25).ok,'existing detached stands remain valid');
assert.deepEqual(M.normalize(structuredClone(s)),s);
assert.deepEqual(M.shopFront({id:'lemonade',x:9,z:9,rot:1}).left,p(8,9));
assert.deepEqual(M.shopFront({id:'lemonade',x:9,z:9,rot:1}).right,p(8,10));

s.minutes+=6;M.finishConstruction(s.builds,s.minutes);
const shops=Shops.create(),net=V.graph(s.builds);
shops.sync(s.builds,net);
const a=shops.shops.get(M.ownerKey(first)),b=shops.shops.get(M.ownerKey(second));
const guest=()=>({...V.center(a.access.entry),node:a.access.entry,money:10,thirst:90,mood:60,elapsed:10,pace:2,walk:0});
const firstGuest=guest(),secondGuest=guest(),waiting=guest();
assert.equal(shops.destination(firstGuest,()=>0),a);
assert(shops.join(firstGuest,a));
assert(shops.join(secondGuest,a));
assert.equal(shops.destination(waiting,()=>0),b,'pick another shop when the first line is busy');
assert.equal(shops.destination({...waiting,thirst:25},()=>0),null);
assert(shops.protects(first));
let paid=0,servedOnRight=false;
for(let i=0;i<180;i++){
 shops.tick(.1,n=>paid+=n);
 if(firstGuest.stage==='shopExit'&&firstGuest.x>a.front.x+.5)servedOnRight=true;
}
assert(servedOnRight,'customers leave by the right side of the counter');
assert.equal(firstGuest.node,a.access.exit);
assert.equal(firstGuest.thirst,40);
assert.equal(firstGuest.money,7);
assert.equal(firstGuest.mood,72);
assert.equal(paid,6);
assert(!shops.protects(first));

const sim=V.create({random:()=>.4,cap:2});
sim.updateNetwork(s.builds);
for(let i=0;i<180;i++)sim.tick(.1);
const g=sim.guests.find(g=>g.inside);
assert(g);
Object.assign(g,V.center(a.access.entry),{stage:'wandering',node:a.access.entry,target:null,thirst:85,mood:60,elapsed:0,shopCooldown:0,recreationCooldown:0,turnWait:0});
const beforePurchase=g.money;
for(let i=0;i<65;i++)sim.tick(.1);
assert(g.thirst<55&&g.money===beforePurchase-3,'visitor brain routed, paid, and reduced thirst');
const empty=V.create({random:()=>.55,cap:2});
empty.updateNetwork(s.builds.filter(b=>b.id!=='lemonade'));
for(let i=0;i<130;i++)empty.tick(.1);
const thirsty=empty.guests.find(g=>g.inside);
assert(thirsty);
Object.assign(thirsty,{stage:'wandering',target:null,thirst:90,mood:60,elapsed:0,shopCooldown:0,recreationCooldown:0,turnWait:0});
empty.tick(.1);
assert(thirsty.mood<55&&thirsty.thought==='shopBusy','an unsuccessful search lowers happiness');
const burgerBuild=M.place(s,'burger',18,35,0);
assert(burgerBuild.ok,burgerBuild.reason);
assert(M.catalogue.shops.ids.includes('burger'));
assert.deepEqual(M.normalize(structuredClone(s)),s,'burger footprint survives saves');
s.minutes+=6;M.finishConstruction(s.builds,s.minutes);
shops.sync(s.builds,net);
const burger=shops.shops.get(M.ownerKey(burgerBuild.build));
assert(burger.access,'burger shares path-facing access');
const hungry={...guest(),...V.center(burger.access.entry),node:burger.access.entry,hunger:90,thirst:20};
assert.equal(shops.destination(hungry,()=>0),burger);
assert.equal(shops.destination({...hungry,money:4},()=>0),null);
assert(shops.join(hungry,burger));
for(let i=0;i<180;i++)shops.tick(.1,n=>paid+=n);
assert.equal(hungry.hunger,35);
assert.equal(hungry.thirst,20);
assert.equal(hungry.mood,60);
assert.equal(hungry.money,5);
assert.equal(hungry.shopThought,'fed');
assert.equal(burger.served,1);
assert.equal(paid,11);

const foodSim=V.create({random:()=>.4,cap:2});
foodSim.updateNetwork(s.builds);
for(let i=0;i<180;i++)foodSim.tick(.1);
const diner=foodSim.guests.find(g=>g.inside);
const approach=M.tileKey(p(20,37));
Object.assign(diner,V.center(approach),{stage:'wandering',node:approach,target:null,hunger:95,thirst:20,elapsed:0,mood:80,shopCooldown:0,recreationCooldown:0,turnWait:0});
const money=diner.money;
foodSim.tick(.1);
assert.equal(diner.stage,'headingShop');
diner.hunger=98;
for(let i=0;i<100;i++)foodSim.tick(.1);
assert(diner.hunger<55&&diner.money===money-5,'guest reaches burger counter even if hunger becomes urgent en route');
assert(!empty.shops.wantsService({hunger:90,thirst:20}),'hunger does not retry a shop type that has never been built');
console.log('Shop snapping, access, queues, save round trip, burger hunger relief and lemonade mood passed.');

assert.deepEqual(M.buildingTags('lemonade'),['Shop','Drinks','Thirst']);
assert.deepEqual(M.buildingTags('burger'),['Shop','Food','Hunger']);
assert.deepEqual(M.buildingTags('carousel'),['Ride','Flat ride','Gentle','Family']);
assert.deepEqual(M.buildingTags('coaster'),['Ride','Coaster','Thrill']);
assert.deepEqual(M.buildingTags('tree'),['Scenery','Trees']);

const categories={manage:'Management',paths:'Path',rides:'Ride',shops:'Shop',carnival:'Carnival Game',scenery:'Scenery',staff:'Staff'};
for(const [id,item] of Object.entries(M.items)){
 const labels=M.buildingTags(id);
 assert.equal(labels[0],categories[item.cat],id);
 assert(labels.length>=2,id+' needs a subtype or purpose tag');
}
assert.deepEqual(M.buildingTags('bench'),['Scenery','Furniture','Seating']);
assert.deepEqual(M.buildingTags('bin'),['Scenery','Furniture','Waste disposal']);
assert.deepEqual(M.buildingTagIds('picnic'),['scenery','furniture','seating']);
assert.deepEqual(M.buildingTags('land'),['Management','Land expansion']);
assert.deepEqual(M.buildingTags('queue'),['Path','Queue path']);
assert.deepEqual(M.buildingTags('plaza'),['Path','Public path','Plaza paving']);

// A meal is a data-only fixture using the real placement and counter service.
M.items.testMeal={
 ...M.items.burger,tags:['food','drinks','hunger'],
 service:{
  ...M.items.burger.service,price:8,unit:'meal',moodBonus:12,
  effects:{hunger:{threshold:60,relief:55},thirst:{threshold:60,relief:40}}
 }
};
const mealPark=M.defaults();
assert(M.placePaths(mealPark,'plaza',p(16,37),p(22,37)).ok);
assert(M.placePaths(mealPark,'plaza',p(19,38),p(19,39)).ok);
const mealBuild=M.place(mealPark,'testMeal',16,35).build;
assert(mealBuild);mealPark.minutes=mealBuild.completesAt;M.finishConstruction(mealPark.builds,mealPark.minutes);
const mealShops=Shops.create();
mealShops.sync(mealPark.builds,V.graph(mealPark.builds));
const meal=mealShops.shops.get(M.ownerKey(mealBuild));
const customer={
 ...guest(),...V.center(meal.access.entry),node:meal.access.entry,hunger:90,thirst:20
};
assert.deepEqual(M.buildingTags('testMeal'),['Shop','Food','Drinks','Hunger','Thirst']);
assert.equal(mealShops.destination(customer,()=>0)?.id,meal.id);
assert.equal(mealShops.destination({...customer,hunger:20,thirst:90},()=>0)?.id,meal.id);
assert.equal(mealShops.destination({...customer,hunger:20,thirst:20},()=>0),null);
assert(mealShops.join(customer,meal));
let mealRevenue=0;
for(let i=0;i<180;i++)mealShops.tick(.1,n=>mealRevenue+=n);
assert.deepEqual([customer.hunger,customer.thirst,customer.money,customer.mood],[35,0,2,72]);
assert.equal(meal.served,1);
assert.equal(mealRevenue,8);
delete M.items.testMeal;
console.log('Building tags and multi-need service: both needs qualify, one payment and all effects applied once.');

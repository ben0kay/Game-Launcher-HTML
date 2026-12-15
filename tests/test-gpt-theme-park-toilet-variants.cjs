'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js');
const Geometry=require('../games/gpt-theme-park/assets/models/geometry.js'),Detail=require('../games/gpt-theme-park/assets/models/model-detail.js'),Models=require('../games/gpt-theme-park/assets/models/facilities.js');
const Sanitation=require('../games/gpt-theme-park/simulation/waste/facility-state.js');
const Shops=require('../games/gpt-theme-park/simulation/facilities/shops.js'),Movement=require('../games/gpt-theme-park/simulation/movement.js');
const variants=[['outhouse',1,1,1,0,17],['premium_restroom',6,5,24,12,130]];
let vertices=[];const geo=Geometry.create(()=>vertices),models=Models.create(geo,M).models;
for(const [id,w,h,capacity,waiting,uses] of variants){
 const item=M.items[id];assert.equal(item.w,w);assert.equal(item.h,h);assert.equal(item.service.capacity,capacity);assert.equal(item.service.queueCapacity,waiting);assert.equal(item.service.price,0);assert(M.catalogue.facilities.groups.find(g=>g.key==='hygiene').ids.includes(id));
 for(const level of [0,1,2]){
  vertices=[];geo.setModelProfile(Detail.profile(level));models[id].build({x:0,z:0,item});assert(vertices.length>0&&vertices.every(Number.isFinite));
  for(let i=0;i<vertices.length;i+=10){assert(Math.abs(vertices[i])<=w+1e-6,id+' width');assert(vertices[i+1]<=item.height+1e-6,id+' height');assert(Math.abs(vertices[i+2])<=h+1e-6,id+' depth');}
 }
 Sanitation.validate(item);const dirty={id};
 for(let i=0;i<uses-1;i++){Sanitation.recordUse(dirty,item.sanitation);assert(!dirty.sanitationClosed);}
 Sanitation.recordUse(dirty,item.sanitation);assert(dirty.sanitationClosed);const copy={id};Sanitation.copyBuild(copy,dirty,item);assert.equal(copy.toiletCleanliness,dirty.toiletCleanliness);assert(copy.sanitationClosed);Sanitation.setCleanliness(copy,item.sanitation,85);assert(!copy.sanitationClosed);
 // Real shared service module, synthetic connected frontage (no new engine).
 const b={id,x:16,z:25,rot:0};const front=M.shopFront(b),nodes=[...new Set([front.left,front.right,front.middle].filter(Boolean).map(M.tileKey))];
 const distance=new Int32Array(M.KEY_COUNT).fill(-1);for(const n of nodes)distance[n]=0;
 const net={paths:new Set(nodes),distance,neighbors:()=>[]};const shops=Shops.create(()=>.5);shops.sync([b],net);const shop=shops.shops.get(M.ownerKey(b));assert(shop.access);
 const guest=n=>({...Movement.center(shop.access.entry),id:n,node:shop.access.entry,target:null,stage:'wandering',pace:3,walk:0,stamina:100,money:10,hunger:10,thirst:10,toilet:95,mood:60,visitTime:0});
 const guests=Array.from({length:capacity+waiting},(_,i)=>guest(i));for(const g of guests)assert(shops.join(g,shop),id+' admission');
 assert.equal(shop.indoorGuests.length,capacity);assert.equal(shop.line.length,waiting);assert(!shops.join(guest(100),shop),'capacity enforced');
 let paid=0;for(let i=0;i<1200;i++)shops.tick(.1,n=>paid+=n);
 assert.equal(paid,0);assert.equal(shop.served,Math.min(capacity+waiting,uses) + (id==='premium_restroom'?capacity+waiting-Math.min(capacity+waiting,uses):0));assert.equal(guests[0].toilet,0);assert.equal(guests[0].money,10);
}
console.log('Public toilet variants: catalogue, full mesh bounds, sanitation closure/save/reopening, service capacity and free visits passed.');

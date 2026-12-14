'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/';
const M=require(root+'model.js'),V=require(root+'simulation/visitors/visitors.js'),Shops=require(root+'simulation/facilities/shops.js'),Crowd=require(root+'rendering/crowd.js'),Pair=require(root+'simulation/facilities/paired-activity.js');
const item=M.items.tennis_court;assert.equal(item.service.capacity,2);assert(M.catalogue.attractions.groups.find(g=>g.key==='sports').ids.includes(item.id));
for(let rot=0;rot<4;rot++){
 const b={id:item.id,x:15,z:15,rot},front=M.shopFront(b),entry=M.tileKey(front.middle);
 const distance=new Int32Array(M.KEY_COUNT).fill(-1);distance[entry]=0;
 const net={paths:new Set([entry]),distance,neighbors:()=>[]},api=Shops.create(()=>.5);api.sync([b],net);
 const shop=api.shops.get(M.ownerKey(b)),guest=()=>({...V.center(entry),node:entry,stage:'wandering',pace:3,walk:0,money:40,mood:50,boredom:20,elapsed:30,visitTime:0,stamina:100});
 assert(!M.setVisitSetting(b,'visitCapacity',1));assert(M.setVisitSetting(b,'visitSeconds',4));
 const a=guest(),c=guest(),d=guest();
 assert(api.reserveBrowse(a,shop));assert(api.reserveBrowse(c,shop));assert(!api.reserveBrowse(d,shop));assert(!api.attractionOffer(d,'experience'));assert(!api.join(d,shop));
 assert(api.join(a,shop));assert(api.join(c,shop));assert(!api.join(d,shop));
 let paid=0,played=false,ballMoved=false,previousBall=null;
 for(let i=0;i<1500;i++){
  api.tick(.1,n=>paid+=n);
  if(shop.pair?.phase==='playing'){
   played=true;assert.equal(shop.indoorGuests.length,2);assert(Crowd.visibleGuest(a)&&Crowd.visibleGuest(c));assert.equal(Pair.status(shop),'In use');
   assert(!api.attractionOffer(d,'experience'));assert(!api.canEnter(d,shop));
   const ball=shop.pair.ball;if(previousBall)ballMoved||=Math.hypot(ball.x-previousBall.x,ball.z-previousBall.z)>.01;previousBall={...ball};
  }
  if(shop.indoorGuests.length||shop.departing.length)assert(api.protects(b));
  if(a.stage==='wandering'&&c.stage==='wandering')break;
 }
 assert(played&&ballMoved);assert.equal(paid,10);assert.equal(shop.served,2);assert.equal(a.money,35);assert.equal(c.money,35);assert.equal(a.node,entry);assert.equal(c.node,entry);assert(!api.protects(b));assert(api.attractionOffer(d,'experience'));
 assert(api.join(d,shop));let ticks=0;while(d.stage!=='wandering'&&ticks++<1600)api.tick(.1,n=>paid+=n);
 assert.equal(d.stage,'wandering');assert.equal(paid,10);assert.equal(d.money,40);
 const e=guest(),f=guest();assert(api.join(e,shop));assert(api.join(f,shop));
 for(let i=0;i<1000&&(e.stage!=='wandering'||f.stage!=='wandering');i++)api.tick(.1,n=>paid+=n,false);
 assert.equal(e.stage,'wandering');assert.equal(f.stage,'wandering');assert.equal(paid,10);
}
console.log('Tennis: shared reservations, two players, visible rally, all rotations, closure/timeout and exactly-once fees passed.');

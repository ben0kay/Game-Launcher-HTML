'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js'),V=require(root+'simulation/visitors/visitors.js');
const Clean=require(root+'simulation/maintenance/cleanliness.js'),Needs=require(root+'simulation/visitors/needs.js');
const Rating=require(root+'simulation/progression/park-rating.js');
const park=M.defaults(),tile=(x,z)=>M.tileKey({x,z}),at=(id,x,z)=>({id,x,z,rot:0});
const bin=at('bin',20,37),toilet={...at('restroom',16,33),toiletCleanliness:30,sanitationClosed:true};
park.builds=[bin,toilet,...Array.from({length:8},(_,i)=>at('plaza',19,39-i)),
 ...[16,17,18].map(x=>at('plaza',x,35)),at('plaza',18,36),at('plaza',18,37),at('plaza',20,36)];
const c=Clean.create(M),visitors=V.create({park,cleanliness:c});
visitors.updateNetwork(park.builds);
const ground=visitors.groundMess,rate=(x,z)=>c.drainAt((x+.5)*M.TILE,(z+.5)*M.TILE);
const source=ground.place('litter',tile(19,35));
assert.equal(rate(19,37),.15);
assert.equal(rate(18,36),.15);
assert.equal(rate(18,37),0);
assert.equal(rate(19,38),0);
const walker={inside:true,stage:'wandering',x:19.5*M.TILE,z:35.5*M.TILE};
assert.equal(c.visitorDrain(walker,'walking'),.15);
for(const override of [{inside:false},{role:'janitor'},{stage:'riding'},{stage:'shopInside'}])
 assert.equal(c.visitorDrain({...walker,...override},'walking'),0);
for(const [x,z] of [[18,35],[19,36],[19,34],[17,35]])assert(ground.place('litter',tile(x,z)));
assert.equal(rate(19,35),.60);
ground.remove(source.id);
assert.equal(rate(19,35),.60);
ground.remove(ground.at(tile(17,35)).id);
assert(Math.abs(rate(19,35)-.45)<1e-12);
const site=visitors.bins.siteFor(bin),score=c.snapshot().score;
assert(site.access.length>1);
assert.equal(visitors.bins.tryDeposit(site,site.access[0],100),'accepted');
assert.equal(c.snapshot().counts.bin.affected,1);
assert(c.snapshot().score<score);
assert.equal(rate(19,38),.25);
assert(visitors.bins.take(site,site.access[0],()=>true));
assert.equal(rate(19,38),.15);
assert.equal(c.snapshot().counts.bin.affected,0);
assert.equal(c.snapshot().counts['dirty-toilet'].affected,1);
const dirty=c.snapshot().score;
visitors.shops.cleanToilet(visitors.shops.shops.get(M.ownerKey(toilet)),100);
assert(c.snapshot().score>dirty);
assert.equal(c.snapshot().counts['dirty-toilet'].affected,0);
const loaded=M.normalize(park),next=Clean.create(M),reload=V.create({park:loaded,cleanliness:next});
reload.updateNetwork(loaded.builds);
assert.equal(next.snapshot().score,c.snapshot().score);
const rating=Rating.create(park);
rating.register({id:'cleanliness',label:'Cleanliness',weight:c.ratingWeight,read:()=>c.snapshot().score});
assert.equal(rating.update(20).score,null,'cleanliness alone does not satisfy New Park evidence');

function mood(hz,exposure){
 const g={id:1,visitTime:0,hunger:0,thirst:0,toilet:0,stamina:100,mood:50,elapsed:0,patience:1000};
 const metrics={calls:0,flushes:0,deferred:0};
 for(let i=0;i<100;i++){
  const dt=.05,loss=exposure&&i<50?.6*dt:0;
  if(hz)Needs.accumulateRoutine(g,dt,hz,0,false,metrics,'walking',loss);
  else Needs.tick(g,dt,'walking',0,loss);
 }
 Needs.flushRoutine(g);
 return g.mood;
}
for(const hz of [0,20,10,5])assert(Math.abs((mood(hz,false)-mood(hz,true))-1.5)<1e-9);
console.log('Cleanliness radius, overlapping cap, live bin/toilet changes, save reconstruction, rating evidence and duration-weighted exposure passed.');

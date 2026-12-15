'use strict';
const assert=require('node:assert/strict'),D=require('../games/gpt-theme-park/debug/debug.js'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const p=M.defaults(),cash=p.cash,progress=JSON.stringify(p.progression.completedResearch);
assert(!M.assetAvailability(p,'kraken').available);
assert(D.grantAll(p,M)>0);
for(const id of Object.values(M.catalogue).flatMap(c=>c.ids))assert(M.assetAvailability(p,id).available,id);
assert.equal(p.cash,cash);assert.equal(JSON.stringify(p.progression.completedResearch),progress);
assert.equal(D.grantAll(p,M),0);
assert(M.assetAvailability(M.normalize(p),'kraken').available);
const s=D.createSpawner();assert(s.start());assert(!s.start());
let made=0;const spawn=(n,limit)=>{assert(n<=5);assert.equal(limit,536);made+=n;return n};
assert.equal(s.tick(.1,spawn),0);assert.equal(s.tick(.15,spawn),5);
for(let i=0;i<99;i++)s.tick(.25,spawn);
assert.equal(made,500);assert.equal(s.pending,0);
assert(s.start());s.tick(.25,()=>0);assert.equal(s.pending,500);s.reset();assert.equal(s.pending,0);
for(const count of D.SPAWN_OPTIONS){
 const batch=D.createSpawner();assert(batch.start(count,0));assert.equal(batch.total,count);assert.equal(batch.batch,Math.max(5,Math.ceil(count/100)));
 let total=0;for(let i=0;i<100;i++)batch.tick(.25,(n,ceiling)=>{assert(n<=50);assert(ceiling<=D.MAX_PEOPLE);total+=n;return n});
 assert.equal(total,count);assert.equal(batch.pending,0);
}
const bounded=D.createSpawner();assert(!bounded.start(750));assert(!bounded.start(500,D.MAX_PEOPLE));assert(bounded.start(5000,500));assert.equal(bounded.total,4536);assert.equal(bounded.ceiling,5036);
assert.equal(bounded.tick(10,n=>n),50,'no multiple batches in a frame');assert.equal(bounded.pending,4486);bounded.reset();assert.equal(bounded.pending,0);
assert(bounded.start(500,1000));assert.equal(bounded.ceiling,1500);assert.equal(bounded.total,500);
// Configurable injection profiles share the original scheduler and safety cap.
for(const [id,profile] of Object.entries(D.SPAWN_PACES)){
 const s=D.createSpawner();assert(s.start(100,0,id));assert.equal(s.pace,id);assert.equal(s.interval,profile.interval);
 assert.equal(s.batch,profile.batch??5);
 const sizes=[];const inject=(n,ceiling)=>{assert(n<=50);assert(ceiling<=D.MAX_PEOPLE);sizes.push(n);return n};
 assert.equal(s.tick(profile.interval/2,inject),0);
 assert.equal(s.setPaused(true),true);assert.equal(s.tick(100,inject),0);
 assert.equal(s.setPaused(false),false);
 assert.equal(s.tick(profile.interval/2,inject),s.batch);
 assert.equal(s.tick(100,inject),Math.min(s.batch,100-sizes[0]));
 while(s.pending)s.tick(profile.interval,inject);
 assert.equal(sizes.reduce((a,b)=>a+b,0),100);
 assert.equal(s.paused,false);assert.equal(s.setPaused(true),false);
}
const invalid=D.createSpawner();assert(!invalid.start(10,0,'invalid'));assert(!invalid.start(10,0,'__proto__'));
assert(invalid.start(10,5030,'stress'));assert.equal(invalid.total,6);assert.equal(invalid.tick(.1,n=>n),6);
assert(invalid.start(50,0,'trickle'));invalid.setPaused(true);invalid.reset();assert.equal(invalid.paused,false);assert.equal(invalid.pace,'standard');
const v=V.create({cap:36,random:()=>.4});
assert.equal(v.spawnGuests(5,536),0);
v.updateNetwork([{id:'garden',x:19,z:39}]);
assert.equal(v.network.roots.length,1);
assert.equal(v.spawnGuests(5,536),5);
assert(v.guests.every(g=>g.stage==='arriving'&&!g.inside));
assert(v.guests.every(g=>g.z===M.FRONTAGE.debugWalkInZ&&g.walkInOutsideZ===M.FRONTAGE.debugWalkInZ));
assert.equal(M.FRONTAGE.debugWalkInZ,87.5);
assert.notEqual(M.FRONTAGE.debugWalkInZ,M.FRONTAGE.roadZ-2.5);
const organic=V.create({random:()=>.4,cap:8,vehicleArrivals:true});
organic.updateNetwork([{id:'garden',x:19,z:39}]);
for(let i=0;i<2000&&!organic.guests.length;i++)organic.tick(.1);
assert(organic.guests.length>0,'real transport unloads');
assert(organic.guests.every(g=>g.walkInOutsideZ===undefined),'transport arrivals retain real frontage routes');
assert.equal(v.spawnGuests(100,8),3);assert.equal(v.spawnGuests(1,8),0);
assert.equal(new Set(v.guests.map(g=>g.id)).size,8);
console.log('Debug grants, persistence, stagger, gate arrival, and ceiling passed.');

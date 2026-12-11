'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/visitors.js'),R=require('../games/gpt-theme-park/rides.js'),F=require('../games/gpt-theme-park/path-fx.js');
const s=M.defaults(),p=(x,z)=>({x,z});
assert(M.place(s,'carousel',14,24).ok);
assert(M.placeQueue(s,p(14,28),p(14,32)).ok);assert(M.placeQueue(s,p(14,32),p(18,32)).ok);
assert(M.placePaths(s,'plaza',p(19,32),p(19,39)).ok);assert(M.placePaths(s,'plaza',p(17,28),p(19,28)).ok);assert(M.placePaths(s,'plaza',p(19,29),p(19,31)).ok);
let seed=123,paid=0;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const sim=V.create({random,cap:36,onPayment:n=>paid+=n});sim.updateNetwork(s.builds);
const r=sim.rides.rides.get('14:24');assert(r.ready);r.build.price=7;
let maxQueue=0,chair=false;
for(let i=0;i<4000;i++){sim.tick(.1);maxQueue=Math.max(maxQueue,r.queue.length);assert.equal(new Set(r.riders.map(g=>g.seat)).size,r.riders.length);for(let j=1;j<r.queue.length;j++)assert(r.queue[j-1].queueS-r.queue[j].queueS>=1.55-1e-7);for(const g of r.riders){const pt=R.seat(r,g.seat);assert(Math.hypot(pt.x-g.x,pt.z-g.z)<1e-7);if(g.mobility==='wheelchair'){chair=true;assert(r.def.slots[g.seat].accessible)}}}
assert(r.cycles>0);assert(paid>0);assert(maxQueue>1);assert(chair);r.build.open=false;for(let i=0;i<3000;i++)sim.tick(.1);assert.equal(r.queue.length,0);assert.equal(r.riders.length,0);
const restored=M.normalize(JSON.parse(JSON.stringify(s))).builds.find(b=>b.id==='carousel');assert.equal(restored.price,7);assert.equal(restored.open,false);
const fx=F.create();fx.add([{id:'plaza',x:1,z:1},{id:'garden',x:1,z:2}],1000);fx.add([{id:'queue',x:2,z:2}],1100);assert.equal(fx.frame(1250).tiles.length,3);assert.equal(fx.frame(3000),null);assert.equal(M.prefs({motion:false}).pathMotion,true);
console.log('Operating rides: destinations, spacing, seats, accessibility, income, closing, save settings and shared path effects passed.');

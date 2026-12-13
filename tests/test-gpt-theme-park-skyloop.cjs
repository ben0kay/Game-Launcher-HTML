'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),C=require('../games/gpt-theme-park/assets/tracks/coaster.js'),R=require('../games/gpt-theme-park/simulation/rides/rides.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const s=M.defaults(),p=(x,z)=>({x,z});
assert(M.place(s,'coaster',6,12).ok);assert(M.placeQueue(s,p(8,24),p(8,26)).ok);assert(M.placePaths(s,'plaza',p(9,26),p(19,26)).ok);assert(M.queueInfo(s,'6:12').complete);
assert(M.placeQueue(s,p(8,26),p(8,30)).ok);assert(!M.queueInfo(s,'6:12').complete);assert(M.placeQueue(s,p(8,30),p(18,30)).ok);
assert(M.placePaths(s,'plaza',p(19,27),p(19,39)).ok);assert(M.placePaths(s,'plaza',p(15,24),p(19,24)).ok);assert(M.placePaths(s,'plaza',p(19,25),p(19,25)).ok);
assert(M.queueInfo(s,'6:12').complete);assert(!M.placeQueue(s,p(8,27),p(7,27)).ok);
let seed=123,paid=0;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const sim=V.create({random,cap:36,onPayment:n=>paid+=n});sim.updateNetwork(s.builds);let r=sim.rides.rides.get('6:12');
assert.equal(r.warnings.length,0);assert(!r.ready,'completed access does not skip construction');
const b=s.builds[0],started=s.minutes;
assert.equal(M.constructionStatus(b,started).shell,0);
assert.equal(M.constructionStatus(b,started+6).shell,1);
assert(M.constructionStatus(b,started+8).finish>0);
assert.deepEqual(M.normalize(structuredClone(s)),s,'construction progress can be saved');
assert(!M.finishConstruction(s.builds,started+15));
s.minutes=started+16;assert(M.finishConstruction(s.builds,s.minutes));
sim.updateNetwork(s.builds);r=sim.rides.rides.get('6:12');assert(r.ready);let inverted=false,maxRiders=0;
for(let i=0;i<7000;i++){sim.tick(.1);maxRiders=Math.max(maxRiders,r.riders.length);assert.equal(new Set(r.riders.map(g=>g.seat)).size,r.riders.length);for(let j=1;j<r.queue.length;j++)assert(r.queue[j-1].queueS-r.queue[j].queueS>=1.55-1e-6);for(const g of r.riders){const q=R.seat(r,g.seat);assert(Math.hypot(q.x-g.x,q.y-g.y,q.z-g.z)<1e-6);assert(g.mobility!=='wheelchair');if(g.rideBasis.up[1]<-.5)inverted=true}}
assert(r.cycles>0&&paid>0&&maxRiders>1&&inverted);
for(let rot=0;rot<4;rot++)for(let car=0;car<C.cars;car++){const b={...s.builds[0],rot},a=C.pose(b,car,0),z=C.pose(b,car,1);assert(Math.hypot(a.x-z.x,a.y-z.y,a.z-z.z)<1e-6);for(let j=0;j<=100;j++){const q=C.pose(b,car,j/100);assert([q.x,q.y,q.z,...q.side,...q.up,...q.forward].every(Number.isFinite));assert(Math.abs(Math.hypot(...q.up)-1)<1e-6)}}
r.build.open=false;for(let i=0;i<3000;i++)sim.tick(.1);assert.equal(r.riders.length,0);assert.equal(r.queue.length,0);assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);
console.log('Skyloop: connected queue extension, seats, inversion, train continuity, lifecycle, closing and saves passed.');

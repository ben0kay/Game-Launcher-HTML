'use strict';
const assert=require('node:assert/strict');
const Maps=require('../games/gpt-theme-park/maps/configuration.js'),def=require('../games/gpt-theme-park/maps/sunshine-meadows.js');
const Queue=require('../games/gpt-theme-park/simulation/visitors/virtual-waiting-zone.js');
const Art=require('../games/gpt-theme-park/assets/models/environment/transport/security/mesh.js');
const map=Maps.create(def),p=map.securityPlazas[0],contains=(b,p)=>p.x>=b.minX&&p.x<=b.maxX&&p.z>=b.minZ&&p.z<=b.maxZ;
assert.equal(p.slots.length,8);assert.equal(p.slots.filter(s=>s.installed).length,2);assert.equal(p.capacity,240);
assert.equal(map.parkingSlots.length,72);assert.equal(map.keyCount,72554);
assert(Object.isFrozen(p)&&Object.isFrozen(p.waitingPositions));
for(const pos of p.waitingPositions){assert(p.waitingSections.some(b=>contains(b,pos)));assert(!p.bypasses.some(b=>contains(b,pos)));assert(Math.abs(pos.x-map.entrances[0].x)>=1)}
for(const s of p.slots){assert(contains(p.area,s.entry)&&contains(p.area,s.exit));assert(s.entry.z>s.scan.z&&s.exit.z<s.scan.z);if(s.installed)assert(Math.abs(s.along-map.entrances[0].x)+s.dimensions.width/2<=map.entrances[0].crossingWidth/2)}
assert.equal(p.slots.filter(s=>s.installed).map(s=>s.index).join(','),'3,4');
assert.equal(p.exitPortals.length,2);assert.equal(p.exitRoutes.length,2);assert(Object.isFrozen(p.walls));assert.equal(p.exitPortals[0].along+p.exitPortals[1].along,2*map.entrances[0].x);
const row=p.slots[0].scan.z,entry=map.entrances[0];
for(const slot of p.slots){
 const covered=p.walls.some(w=>contains(w.bounds,slot.scan));
 assert.equal(covered,!slot.installed,'uninstalled slot must be solid wall');
 if(slot.installed)assert(!p.walls.some(w=>contains(w.bounds,slot.entry)||contains(w.bounds,slot.exit)));
}
for(let x=p.bypasses[0].maxX+.01;x<p.bypasses[1].minX;x+=.05){
 const isScanner=p.slots.some(s=>s.installed&&contains(s.footprint,{x,z:row}));
 assert(isScanner||p.walls.some(w=>contains(w.bounds,{x,z:row})),'no unscreened gap in checkpoint row');
}
for(const point of p.exitRoutes.flat())assert(!p.walls.some(w=>contains(w.bounds,point)));
assert(p.walls.filter(w=>w.kind==='side').every(w=>w.bounds.minZ===entry.z));
let boxes=[],shadow=false;
const box=(...a)=>{assert(a.slice(0,6).every(Number.isFinite)&&a.slice(3,6).every(n=>n>0));boxes.push(a)};
const art=Art.create({basis:s=>({box(u,y,v,w,h,d,c){box(s.along+u,y,s.edge+v,w,h,d,c)}}),box,isShadowsOnly:()=>shadow});
art.checkpoint(p.slots[0]);assert.equal(boxes.length,0,'no vacant slot crosses');art.plaza(p);const normal=boxes.length;boxes=[];shadow=true;art.plaza(p);assert(normal>boxes.length&&boxes.length>0);
const q=Queue.create(p.waitingPositions,{random:()=>.37});
const a=q.reserve('a'),b=q.reserve('b');assert.notEqual(a.position.id,b.position.id);
assert(q.arrive('b'));assert(q.arrive('a'));assert(!q.arrive('a'));
assert.equal(q.callNext('lane1').guestId,'b');assert.equal(q.callNext('lane2').guestId,'a');
assert.equal(q.callNext('lane1'),null);assert(q.leaveSpot('b'));assert(!q.leaveSpot('b'));assert(!q.finish('lane1','a'));assert(q.finish('lane1','b'));assert(q.cancel('a'));assert.equal(q.freeCount,p.capacity);
for(let round=0;round<24;round++){
 const ids=Array.from({length:p.capacity},(_,i)=>round+':'+i),spots=new Set();
 for(const id of ids){const c=q.reserve(id);assert(!spots.has(c.position.id));spots.add(c.position.id);assert(q.arrive(id))}
 assert.equal(q.reserve('overflow'),null);assert.equal(q.waitingCount,p.capacity);
 for(const id of ids){const c=q.callNext('lane');assert.equal(c.guestId,id);assert(q.leaveSpot(id));assert(q.finish('lane',id))}
 assert.equal(q.freeCount,p.capacity);assert.equal(q.claimedCount,0);
}
q.reserve(1);q.reserve(2);q.reserve(3);q.arrive(1);q.arrive(2);q.arrive(3);assert(q.cancel(2));assert.equal(q.callNext('x').guestId,1);assert.equal(q.callNext('y').guestId,3);q.clear();assert.equal(q.busyCount,0);assert.equal(q.freeCount,p.capacity);
for(const alter of [d=>d.securityPlazas[0].starterSlots=[2,2],d=>d.securityPlazas[0].waiting[0].minV=5,d=>d.securityPlazas[0].bypasses[1].maxU=80]){
 const d=structuredClone(def);alter(d);assert.throws(()=>Maps.create(d),/Invalid park map security/);
}
const legacy=structuredClone(def);delete legacy.securityPlazas;assert.deepEqual(Maps.create(legacy).securityPlazas,[]);
console.log('Security plaza descriptors, mesh primitives and 5,760 FIFO reservation cycles passed.');

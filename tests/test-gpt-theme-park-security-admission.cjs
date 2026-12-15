'use strict';
const assert=require('node:assert/strict');
const Maps=require('../games/gpt-theme-park/maps/configuration.js');
const map=Maps.create(require('../games/gpt-theme-park/maps/sunshine-meadows.js'));
const Security=require('../games/gpt-theme-park/simulation/transport/security-admission.js');
const p=map.securityPlazas[0],e=map.entrances[0],q=Security.create(p,e,{random:()=>.3});
assert(p.slots.every(s=>s.screenSeconds===1));
// Sample actual routes against the compiled wall footprints at sub-tile spacing.
const clear=(points)=>{
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.10));
  for(let j=0;j<=n;j++){
   const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n;
   assert(!p.walls.some(w=>x>w.bounds.minX+.001&&x<w.bounds.maxX-.001&&z>w.bounds.minZ+.001&&z<w.bounds.maxZ-.001),'route intersects security wall');
  }
 }
};
for(const id of [0,1])clear([{x:e.x,z:e.z+1},...q.exitRoute(e.z+31,id)]);
assert(q.exitRoute(e.z+31,0)[1].x<e.x&&q.exitRoute(e.z+31,1)[1].x>e.x);
for(const pos of p.waitingPositions)for(const lane of p.slots.filter(s=>s.installed)){
 clear([{x:e.x,z:e.z+25},pos,lane.entry,lane.scan,lane.exit,{x:e.x,z:e.z+3},{x:e.x,z:e.z-1}]);
}
const make=id=>({id,externalIndex:0,x:e.x,z:e.z+30});
const vehicle={type:'car',walk:[{x:e.x,z:e.z+45},{x:e.x,z:e.z+26},{x:e.x,z:e.z+1}]};
const a=make(1),b=make(2),c=make(3);
for(const g of [a,b,c])assert(q.reserve(g,vehicle,e.z+31));
assert.equal(q.freeCount,p.capacity-3);
q.arrive(b);q.arrive(a);q.arrive(c);q.tick(.1,true);
assert.equal(q.lanes[0].guest,b);assert.equal(q.lanes[1].guest,a);assert.equal(q.waitingCount,1);
q.started(b);q.arrive(b);assert.equal(b.screening.phase,'screening');
for(let i=0;i<9;i++)q.tick(.1,true);assert.equal(b.screening.phase,'screening');
q.tick(.1,true);assert.equal(b.screening.phase,'exiting');
q.arrive(b);assert.equal(b.screening.phase,'cleared');q.release(b);
q.tick(.1,true);assert.equal(q.lanes[0].guest,c);
for(const g of [a,c]){assert(q.cancel(g).length);assert(!g.screening)}
assert.equal(q.freeCount,p.capacity);assert.equal(q.claimedCount,0);
const familyA={...make(501),groupId:8},familyB={...make(502),groupId:8};
for(const g of [familyA,familyB]){assert(q.reserve(g,vehicle,e.z+31));clear([{x:e.x,z:e.z+1},...g.securityReturn])}
assert.deepEqual(familyA.securityReturn,familyB.securityReturn);q.cancel(familyA);q.cancel(familyB);
const coach={type:'coach',walk:[{x:e.x+13,z:e.z+26},{x:e.x,z:e.z+25.2}]};
const coachA=make(601),coachB=make(602);
for(const g of [coachA,coachB]){assert(q.reserve(g,coach,e.z+31));clear([{x:e.x,z:e.z+1},...g.securityReturn])}
assert.notEqual(coachA.securityReturn[1].x,coachB.securityReturn[1].x);
q.cancel(coachA);q.cancel(coachB);
const crowd=Array.from({length:p.capacity},(_,i)=>make(i+100));
for(const g of crowd){assert(q.reserve(g,vehicle,e.z+31));q.arrive(g)}
assert(!q.reserve(make(9999),vehicle,e.z+31));
q.tick(.1,false);assert(q.lanes.every(l=>!l.guest));
for(const g of crowd)q.cancel(g);
assert.equal(q.freeCount,p.capacity);assert.equal(q.claimedCount,0);
console.log('Security admission FIFO, screening time, cancellation, full capacity and closed-lane checks passed.');

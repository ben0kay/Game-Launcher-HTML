'use strict';
const assert=require('node:assert/strict');
const P=require('../games/gpt-theme-park/assets/tracks/presets.js');
const M=require('../games/gpt-theme-park/model.js');
const Motion=require('../games/gpt-theme-park/simulation/rides/motion.js');
const r=P.get('miniature_railway'),item=M.items.miniature_railway;
assert.strictEqual(r,require('../games/gpt-theme-park/assets/tracks/miniature-railway.js'));
assert.strictEqual(P.get('skyloop'),require('../games/gpt-theme-park/assets/tracks/coaster.js'));
assert.notEqual(r,P.get('skyloop'));
assert(!Object.hasOwn(P.get('skyloop'),'miniatureRailway'));
assert.equal(item.construction.trackPreset,'miniature_railway');
assert.equal(item.ride.slots.length,8);
assert.equal(r.cars,3);
assert.ok(r.placement.cues.length>0);
assert.ok(r.samples.every(p=>p.y===.25));
for(let rot=0;rot<4;rot++){
 const b={id:item.id,x:12,z:20,rot};
 for(let i=0;i<3;i++){
  const a=Motion.partPose(b,null,'car',i),e=r.pose(b,i,1);
  assert.ok(Math.hypot(a.x-e.x,a.z-e.z)<1e-6);
  for(let j=0;j<=100;j++){
   const q=r.localPose(i,j/100);
   for(const s of [-.82,.82])for(const f of [-1.28,1.28]){
    assert.ok(Math.abs(q.x+s*q.side[0]+f*q.forward[0])<10.15);
    assert.ok(Math.abs(q.z+s*q.side[2]+f*q.forward[2])<8);
   }
   assert.ok(Math.abs(q.y-.25)<1e-6);
  }
 }
 for(let i=0;i<item.ride.slots.length;i++){
  const slot=item.ride.slots[i];
  assert.ok(slot.car===1||slot.car===2);
  const ride={build:b,def:item.ride,phase:'running',time:13};
  const seat=Motion.seat(ride,i),expected=r.passenger(b,slot,.5);
  assert.ok(Math.hypot(seat.x-expected.x,seat.y-expected.y,seat.z-expected.z)<1e-6);
 }
}
assert.equal(P.get('skyloop').cars,3);
console.log('Miniature railway preset, flat circuit, assembly timeline, rotations and seat poses passed');

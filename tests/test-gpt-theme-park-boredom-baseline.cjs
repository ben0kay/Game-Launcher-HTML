'use strict';
const assert=require('node:assert/strict');
const B=require('../games/gpt-theme-park/simulation/visitors/behaviour-settings.js');
const Needs=require('../games/gpt-theme-park/simulation/visitors/needs.js');
const Queue=require('../games/gpt-theme-park/simulation/visitors/queue-patience.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const expected=[190,205,220,260],ages=[8,16,35,72];
const make=(boredomSeconds,patience)=>({id:1,stage:'wandering',elapsed:0,boredom:0,boredomSeconds,patience,mood:80,hunger:20,thirst:20,toilet:10,stamina:90,personality:{appetite:1,staminaUse:1,recovery:1},needPace:B.visit.needPace});
for(let i=0;i<ages.length;i++){
 const profile=V.profileForAge(ages[i],'walking',2,()=>.5);
 assert.equal(profile.boredomSeconds,expected[i]);
 for(const patience of [10,28,90]){
  const g=make(profile.boredomSeconds,patience);
  for(let t=0;t<expected[i]/2;t+=.5)Needs.tick(g,.5,'walking');
  assert.equal(g.boredom,50);
  const elapsed=g.elapsed;Needs.tick(g,12,'waiting');assert.equal(g.elapsed,elapsed);assert.equal(g.boredom,50);
  for(let t=0;t<expected[i]/2;t+=.5)Needs.tick(g,.5,'walking');
  assert.equal(g.boredom,100);
  Needs.applyEvent(g,B.events.rideEnjoyed);assert.equal(g.elapsed,0);assert.equal(g.boredom,0);
 }
}
const a=make(190,28),b=make(260,28);
assert.equal(Queue.tolerance(a,{appeal:[]}),Queue.tolerance(b,{appeal:[]}));
const g=make(undefined,10);Needs.tick(g,110,'walking');assert.equal(g.boredom,50);
assert.equal(B.normalizeTuning({ageProfiles:[{boredomSeconds:300}]}).ageProfiles[0].boredomSeconds,300);
console.log('Visitor boredom: independent age durations, waiting, ride reset and unchanged queue tolerance passed.');

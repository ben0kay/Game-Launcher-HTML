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
  const elapsed=g.elapsed;Needs.tick(g,12,'waiting');assert.equal(g.elapsed,elapsed+12);assert(Math.abs(g.boredom-(elapsed+12)/expected[i]*100)<1e-8);
  for(let t=12;t<expected[i]/2;t+=.5)Needs.tick(g,.5,'waiting');
  assert.equal(g.boredom,100);
  Needs.applyEvent(g,B.events.rideEnjoyed);assert.equal(g.elapsed,0);assert.equal(g.boredom,0);
 }
}
const a=make(190,28),b=make(260,28);
assert.equal(Queue.tolerance(a,{appeal:[]}),Queue.tolerance(b,{appeal:[]}));
const g=make(undefined,10);Needs.tick(g,110,'walking');assert.equal(g.boredom,50);
assert.equal(B.normalizeTuning({ageProfiles:[{boredomSeconds:300}]}).ageProfiles[0].boredomSeconds,300);
// Same age and elapsed time: identical boredom in either idle activity.
for(const seconds of [190,205,220,260]){
 const w=make(seconds,10),q=make(seconds,90);
 for(let t=0;t<seconds;t++){Needs.tick(w,1,'walking');Needs.tick(q,1,'waiting');assert.equal(w.boredom,q.boredom)}
}
// Queue patience remains a separate elapsed-wait clock, not a boredom threshold.
const impatient=make(220,10);impatient.stage='queue';Queue.enter(impatient,{appeal:[]});
assert.equal(impatient.boredom,0);assert.equal(Queue.tick(impatient,impatient.rideQueueTolerance,()=>0),true);
const bored=make(220,90);bored.stage='queue';bored.boredom=100;bored.elapsed=220;Queue.enter(bored,{appeal:[]});
assert.equal(Queue.tick(bored,1,()=>0),false);
const waiting={...bored,visitTime:100,visitLength:480,criticalFor:0,money:30,mood:10};
assert.equal(V.departureDecision(waiting,null,true,()=>0),null);
assert.equal(V.departureDecision({...waiting,stage:'arriving',screening:{phase:'waiting'}},null,true,()=>0),null);
assert.equal(V.departureDecision({...waiting,stage:'wandering'},null,true,()=>0),'unhappy');
assert.equal(V.departureDecision(waiting,null,false,()=>0),'parkClosed');
assert.equal(V.departureDecision({...waiting,hunger:100,criticalFor:30},null,true,()=>0),'urgentNeed');
const unhappy=make(220,28),fresh=make(220,28);
unhappy.elapsed=220;unhappy.boredom=100;
Needs.tick(unhappy,1,'walking');Needs.tick(fresh,1,'walking');
assert(unhappy.mood<fresh.mood,'boredom reduces happiness');
console.log('Visitor boredom: equal walking/waiting accumulation, independent queue patience, happiness and safety exceptions passed.');

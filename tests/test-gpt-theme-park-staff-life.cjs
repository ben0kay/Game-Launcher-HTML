'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const Staff=require('../games/gpt-theme-park/simulation/staff/staff.js');
const p=(x,z)=>({x,z});
const course={id:'fixture',roles:['mechanic'],minutes:8,cost:25};

function setup(park){
 const crew=Staff.create(park,()=>.5,{lifeSettings:{retention:{graceMinutes:2,warningMinutes:3}}});
 crew.registerCourse(course);
 const worker=crew.workers[0],entry=M.tileKey(p(19,36));
 crew.sync(park.builds,V.graph(park.builds));
 Object.assign(worker,V.center(entry),{node:entry,target:null,hidden:false});
 const until=condition=>{
  for(let i=0;i<500&&!condition();i++)crew.tick(.1);
  assert(condition(),'expected staff life transition');
 };
 return {crew,worker,until};
}
const park=M.defaults();
const lounge=M.place(park,'staff_lounge',14,33).build;
const canteen=M.place(park,'staff_canteen',21,33).build;
assert(lounge&&canteen);
assert(M.placePaths(park,'plaza',p(14,36),p(26,36)).ok);
assert(M.placePaths(park,'plaza',p(19,37),p(19,39)).ok);
park.minutes+=30;M.finishConstruction(park.builds,park.minutes);
park.staff=[{id:'sam',home:''}];
const old=M.normalize(structuredClone(park));
assert.equal(old.staff[0].stars,undefined);
assert.equal(old.staff[0].boredom,undefined);
const {crew,worker,until}=setup(park);
const initialStars=worker.stars;
assert.equal(worker.boredom,0);
worker.boredom=85;worker.hunger=90;
until(()=>worker.rest?.phase==='serving');
assert.equal(worker.rest.build,canteen,'food comes before leisure');
until(()=>!worker.rest&&worker.hunger<30);
until(()=>worker.rest?.kind==='leisure'&&worker.rest.phase==='resting');
assert.equal(worker.rest.build,lounge);
const boredom=worker.boredom,mood=worker.mood;
crew.tick(1);
assert(worker.boredom<boredom&&worker.mood>mood);
until(()=>!worker.rest);
assert.equal(crew.welfareInfo(lounge).reserved,0);

worker.mood=10;worker.boredom=95;worker.leisureCooldown=500;
crew.tick(3);
assert(crew.retentionInfo(worker).warning);
assert(worker.boredomMoodLoss>0);
worker.mood=60;crew.tick(.1);
assert(!crew.retentionInfo(worker).warning);
assert.equal(crew.retentionInfo(worker).lowMinutes,0);

const definition=M.items.staff_lounge.staffWelfare;
M.items.staff_lounge.staffWelfare={...definition,courses:[course.id]};
try{
 const training=setup(park),cash=park.cash;
 assert(training.crew.enrolTraining(training.worker,course.id));
 assert.equal(park.cash,cash-course.cost);
 assert(!training.crew.enrolTraining(training.worker,course.id));
 training.until(()=>training.worker.record.training?.minutes>0);
 const progress=training.worker.record.training.minutes;
 training.worker.hunger=97;
 training.until(()=>training.worker.rest?.build===canteen);
 assert(training.worker.record.training.minutes>=progress);
 assert(training.worker.record.training.minutes<course.minutes);
 const saved=M.normalize(structuredClone(park));
 assert.deepEqual(saved.staff[0].training,training.worker.record.training);
 const resumed=setup(saved);
 resumed.until(()=>resumed.worker.stars===initialStars+1);
 assert.equal(resumed.worker.record.training,undefined);
 assert.equal(resumed.crew.payrollInfo().daily,M.staffDailyWage('sam',initialStars+1));
 assert.equal(M.normalize(structuredClone(saved)).staff[0].stars,initialStars+1);
 assert.equal(park.cash-saved.cash,saved.payroll.paid-park.payroll.paid,'reload charges wages only');
 resumed.worker.boredom=90;resumed.worker.leisureCooldown=0;
 resumed.until(()=>resumed.worker.rest?.phase==='resting');
 assert(resumed.crew.requestExit(resumed.worker,'fixture exit'));
 assert.equal(resumed.crew.workers.length,1,'keep employee visible during egress');
 assert.equal(saved.staff.length,0);
 assert(!resumed.crew.requestExit(resumed.worker,'duplicate'));
 resumed.until(()=>resumed.crew.workers.length===0);
 assert.equal(resumed.crew.welfareInfo(saved.builds.find(b=>b.id==='staff_lounge')).reserved,0);
}finally{M.items.staff_lounge.staffWelfare=definition;}
console.log('OPS-06A: essential priority, occupied leisure, happiness recovery, saved paid training, wage progression and safe exit passed.');

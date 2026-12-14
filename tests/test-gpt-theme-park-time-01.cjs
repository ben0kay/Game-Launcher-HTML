'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park'),read=n=>fs.readFileSync(path.join(root,n),'utf8');
const C=require(path.join(root,'simulation/time-climate/calendar.js'));
assert.equal(C.MINUTES_PER_SIMULATION_SECOND,1);
for(const speed of [0,1,2,4]){
 assert.equal(C.toParkMinutes(speed),speed);
 assert.equal(C.toParkMinutes(60*speed),60*speed);
 assert.equal(C.toSimulationSeconds(C.toParkMinutes(.125*speed)),.125*speed);
}
assert.equal(C.toSimulationSeconds(C.MINUTES_PER_DAY),1440);
assert.equal(C.clock(16*60+38+C.toParkMinutes(1)).time,'16:39');
assert.equal(C.clock(1439+C.toParkMinutes(1)).time,'00:00');
const M=require(path.join(root,'model.js')),park=M.defaults();
park.minutes=998.25;assert.equal(M.normalize(park).minutes,998.25);
const app=read('app.js'),staff=read('simulation/staff/staff.js');
assert(app.includes('simSeconds=dt*state.speed,parkMinutes=ParkCalendar.toParkMinutes(simSeconds)'));
assert(app.includes('visitors.tick(simSeconds,')&&app.includes('crew.tick(simSeconds)'));
assert(app.includes('advanceResearch(parkMinutes)')&&app.includes('state.minutes+=parkMinutes'));
assert(staff.includes('target.advance(worker,Calendar.toParkMinutes(dt))'));
assert(staff.includes('const parkMinutes=Calendar.toParkMinutes(dt)')&&staff.includes('payroll.advance(parkMinutes)')&&staff.includes('localJobs.tick(parkMinutes)'));
assert(read('ui/guide/visitor-guide.js').includes('Math.round(Calendar.toParkMinutes(s))'));
assert(read('ui/hud/guest-insights-panel.js').includes('Math.round(Calendar.toParkMinutes(seconds))'));
const html=read('index.html'),sw=read('park-sw.js');
for(const file of ['simulation/time-climate/calendar.js','app.js','simulation/staff/staff.js','ui/guide/visitor-guide.js','ui/guide/park-guide.js','ui/hud/guest-insights-panel.js']){
 const url=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).find(u=>u.startsWith(file+'?v='));
 assert(url&&sw.includes(url),file);
}
assert(html.indexOf('simulation/time-climate/calendar.js?v=2')<html.indexOf('model.js?v='));
console.log('TIME-01A: one minute per simulation second, pause/speeds, rollover, save clock, shared runtime conversions and cache versions passed.');

const Needs=require(path.join(root,'simulation/visitors/needs.js'));
const Balance=require(path.join(root,'simulation/visitors/behaviour-settings.js'));
const Demand=require(path.join(root,'simulation/transport/arrival-demand.js'));
assert(app.includes('ParkCalendar.toSimulationSeconds(stage.remaining)/state.speed'));
assert.equal(C.clock(31*C.MINUTES_PER_DAY).date,'Jun 1');
assert.equal(C.clock(C.DAYS_PER_CYCLE*C.MINUTES_PER_DAY).date,'May 1');
const person=()=>({id:1,hunger:10,thirst:10,toilet:10,stamina:70,mood:80,elapsed:0,boredom:0,patience:20});
const comparable=(a,b)=>assert(Math.abs(a-b)<1e-8,`Expected ${a} to equal ${b}`);
for(const hz of Balance.routineNeedsHzOptions){
 const guest=person(),metrics={calls:0,flushes:0,deferred:0};
 for(let step=0;step<600;step++){
  if(hz)Needs.accumulateRoutine(guest,1/60,hz,0,false,metrics);
  else Needs.tick(guest,1/60,'walking');
 }
 if(hz)Needs.flushRoutine(guest);
 for(const [key,value] of Object.entries({hunger:13.4,thirst:14.75,toilet:13,stamina:69.35,boredom:25}))comparable(guest[key],value);
}
const staffWalker=person();
Needs.tick(staffWalker,10,'staffWalking');
comparable(staffWalker.stamina,69.35);
Needs.tick(staffWalker,2,'staffResting');
comparable(staffWalker.stamina,79.35);
const guestRest=person();
Needs.tick(guestRest,2,'resting');
comparable(guestRest.stamina,72.4);
const requests=Demand.create({random:()=>0});
for(let second=1;second<=C.toSimulationSeconds(60);second++){
 assert.equal(requests.advance(1,true),second%20===0?Demand.CAR|Demand.COACH:0);
}
assert.equal(requests.stats().requestedCars,3);
const Lab=require(path.join(root,'debug/visitor-lab.js'));
const Population=require(path.join(root,'debug/visitor-population.js'));
const settings=Lab.buildReport({tuning:Balance.normalizeTuning(),previewVisitor:()=>null,previewQueue:()=>null},Balance.normalizeTuning(),{},0,'coaster',60).settings;
settings.ageProfiles.forEach((profile,i)=>{profile.outing=[180,240,240,180][i]});
const legacy=Population.settingsFrom({reportVersion:1,kind:'visitor-lab-preset',settings});
assert.deepEqual(legacy.ageProfiles.map(profile=>profile.outing),[180,240,240,180]);
assert.deepEqual(legacy.queue, Balance.queue);
console.log('TIME-01B–D: calendar and construction display, four needs modes, recovery, hourly arrival requests and legacy Lab units passed.');

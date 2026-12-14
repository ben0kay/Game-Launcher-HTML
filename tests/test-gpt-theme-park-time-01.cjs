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
assert(staff.includes('payroll.advance(Calendar.toParkMinutes(dt))'));
assert(read('ui/guide/visitor-guide.js').includes('Math.round(Calendar.toParkMinutes(s))'));
assert(read('ui/hud/guest-insights-panel.js').includes('Math.round(Calendar.toParkMinutes(seconds))'));
const html=read('index.html'),sw=read('park-sw.js');
for(const url of ['simulation/time-climate/calendar.js?v=2','app.js?v=163','simulation/staff/staff.js?v=23','ui/guide/visitor-guide.js?v=4','ui/guide/park-guide.js?v=23','ui/hud/guest-insights-panel.js?v=2']){
 assert(html.includes(url)&&sw.includes(url),url);
}
assert(html.indexOf('simulation/time-climate/calendar.js?v=2')<html.indexOf('model.js?v='));
console.log('TIME-01A: one minute per simulation second, pause/speeds, rollover, save clock, shared runtime conversions and cache versions passed.');

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),C=require(path.join(dir,'simulation/time-climate/calendar.js')),M=require(path.join(dir,'model.js'));
const D=C.MINUTES_PER_DAY;
assert.equal(C.DAYS_PER_CYCLE,365);
assert.equal(M.clock,C.clock);
assert.deepEqual(M.clock(M.defaults().minutes),{day:1,time:'09:00',month:5,dayOfMonth:1,dayOfYear:121,date:'May 1'});
assert.equal(M.clock(D-.01).date,'May 1');assert.equal(M.clock(D-.01).time,'23:59');
assert.equal(M.clock(D).date,'May 2');assert.equal(M.clock(D).time,'00:00');
const expected=[];
for(let m=4;m<16;m++){const month=C.MONTHS[m%12];for(let d=1;d<=month.days;d++)expected.push([m%12+1,d,month.name+' '+d])}
assert.equal(expected.length,365);
for(let i=0;i<expected.length;i++){
 const c=M.clock(i*D),next=M.clock((i+365)*D);
 assert.deepEqual([c.month,c.dayOfMonth,c.date],expected[i]);
 assert.equal(c.dayOfYear,(120+i)%365+1);assert.equal(c.day,i+1);
 assert.deepEqual({...next,day:c.day},c);
}
for(const [day,date] of [[30,'May 31'],[31,'Jun 1'],[244,'Dec 31'],[245,'Jan 1'],[303,'Feb 28'],[304,'Mar 1'],[364,'Apr 30'],[365,'May 1']])assert.equal(M.clock(day*D).date,date);
const saved={...M.defaults(),minutes:365*D+1505,speed:2,cash:1234};
const restored=M.normalize(JSON.parse(JSON.stringify(saved)));
assert.deepEqual(restored,saved);
assert.equal(M.clock(restored.minutes).date,'May 2');assert.equal(M.clock(restored.minutes).day,367);assert.equal(M.clock(restored.minutes).time,'01:05');
const read=n=>fs.readFileSync(path.join(dir,n),'utf8'),app=read('app.js'),html=read('index.html'),sw=read('park-sw.js');
assert(app.includes('ParkMapDialogs.create('));assert(read('persistence/map-dialogs.js').includes("option.textContent=name+' · '+M.clock(park.minutes).date"));
assert(app.includes('ParkHudDisplay.create('));assert(read('ui/hud/display.js').includes("$('day').textContent=c.date+' · '+phase"));
assert(html.includes('id="day">May 1 · Preview'));
assert(html.indexOf('simulation/time-climate/calendar.js?v=2')<html.indexOf('model.js?v='));
assert(sw.includes("'simulation/time-climate/calendar.js?v=2'"));
console.log('Park calendar: all 365 dates, midnight, month and cycle rollover, elapsed time, save compatibility and HUD wiring passed.');

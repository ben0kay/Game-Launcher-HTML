'use strict';
const assert = require('node:assert/strict');
const {create} = require('../games/gpt-theme-park/runtime/frame-loop.js');

const document = {hidden:false};
const phone = {matches:false};
const settings = {menuMotion:true,quality:1};
const requests = new Map(), timers = new Map(), draws = [], parkTicks = [];
let id = 0, inPark = false, blocked = false, stopCount = 0;
const loop = create({
 document,phone,S:{available:true,draw:(...args)=>draws.push(args)},
 getSettings:()=>settings,isInPark:()=>inPark,titleBlocked:()=>blocked,
 stopParkAudio:()=>stopCount++,
 requestAnimationFrame:callback=>{requests.set(++id,callback);return id},
 cancelAnimationFrame:key=>requests.delete(key),
 setTimeout:(callback,ms)=>{timers.set(++id,{callback,ms});return id},
 clearTimeout:key=>timers.delete(key),
 frame(now,dt){
  parkTicks.push([now,dt]);
  loop.invalidate();
  assert.equal(requests.size,0,'in-frame invalidation must leave scheduling to the frame');
  loop.end();
  loop.delay(180);
 }
});
function step(now) {
 assert.equal(requests.size,1);
 const [[key,callback]]=requests;
 requests.delete(key);
 callback(now);
}

loop.ensureFrame();
loop.ensureFrame();
step(100);
assert.deepEqual(draws[0],[true,0,1,[],null,false,0,null,[],true]);
phone.matches=true;
step(900);
assert.equal(loop.angle,.35*.15);
assert.equal([...timers.values()][0].ms,33);
assert.equal(requests.size,0);
blocked=true;
loop.invalidate();
assert.equal(timers.size,0);
step(920);
assert.equal(draws.length,3);
assert.equal(requests.size,0);

inPark=true;
loop.invalidate();
step(2500);
assert.deepEqual(parkTicks,[[2500,0]]);
assert.equal([...timers.values()][0].ms,180);
loop.invalidate();
document.hidden=true;
step(2600);
assert.equal(stopCount,1);
loop.cancel();
assert.equal(timers.size+requests.size,0);
console.log('Frame loop preserves desktop and phone title cadence, idle wake, dt clamp and hidden-frame cancellation.');

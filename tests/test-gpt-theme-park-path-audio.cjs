'use strict';
const assert=require('node:assert/strict'),A=require('../games/gpt-theme-park/audio/audio.js'),F=require('../games/gpt-theme-park/rendering/path-fx.js');
const rect={left:0,top:0,width:1000,height:800},scene={project:(x,y,z)=>({x:500+x,y:400+z,span:20})};
const ids=['path_garden','path_plaza','path_queue'],samples=ids.map(id=>A.synthesize(id));
for(const sample of samples){assert(sample.every(Number.isFinite));assert(sample.some(v=>Math.abs(v)>.1));assert(sample.every(v=>Math.abs(v)<=1));assert.equal(Math.abs(sample[0]),0)}
assert.notDeepEqual(samples[0],samples[1]);assert.notDeepEqual(samples[1],samples[2]);
const f=F.create(),tiles=Array.from({length:256},(_,i)=>({id:'garden',x:i%16,z:Math.floor(i/16)}));
f.add(tiles,1000);assert.equal(f.takeCues(1034).length,0);
const first=f.takeCues(1035);assert.equal(first.length,1);assert.equal(A.pathCue(first[0],scene,rect).sound,'path_garden');
let count=1;for(let t=1040;t<=2200;t+=10)count+=f.takeCues(t).length;assert.equal(count,6,'six bounded rolling groups across a large wave');
assert.equal(f.takeCues(2250).length,0);assert.equal(f.frame(2400),null);
f.add([{id:'queue',x:1,z:2}],3000,false);assert.equal(A.pathCue(f.takeCues(3000)[0],scene,rect).sound,'path_queue');
f.add([{id:'plaza',x:1,z:2}],4000);assert.equal(f.takeCues(6000).length,0);
f.clear();f.add([{id:'garden',x:1,z:2}],7000);f.discardCues();assert.equal(f.takeCues(7490).length,0);
const group={id:'g',tiles:[{id:'plaza',x:999,z:0},{id:'plaza',x:1,z:0}]};assert.equal(A.pathCue(group,scene,rect).x,3);
assert.equal(A.pathCue({id:'g',tiles:[{id:'garden',x:999,z:0}]},scene,rect),null);
const ranked=A.selectVoices(ids.map((sound,i)=>({id:String(i),sound,gain:1,pan:0})));assert.equal(ranked.length,2);
console.log('Path audio: distinct waveforms, timed grouping, immediate feedback, stale culling and shared budget passed.');

// Path effects must remain much quieter than the primary construction cues.
for(const id of ids){assert(A.sounds[id].level<=.35);const s=A.synthesize(id);let peak=0;for(const v of s)peak=Math.max(peak,Math.abs(v));assert(peak*A.sounds[id].level<.15);assert(Math.abs(s.at(-1))<1e-6)}

// Timing stays aligned to the visual wave rather than waiting for ground contact.
const timeline=F.create(),line=Array.from({length:16},(_,x)=>({id:'plaza',x,z:0}));
timeline.add(line,0);const cueTimes=[];
for(let ms=0;ms<=1500;ms++){for(const cue of timeline.takeCues(ms))cueTimes.push(cue.at)}
assert.equal(cueTimes[0],35);assert.equal(cueTimes.length,6);
for(let i=1;i<cueTimes.length;i++)assert(cueTimes[i]-cueTimes[i-1]>=85&&cueTimes[i]-cueTimes[i-1]<=145);
assert(cueTimes.at(-1)<=1000*(F.MAX_WAVE+F.AUDIO_LEAD));
for(const sample of samples){
 assert(sample.length<=Math.round(22050*.20));
 const early=sample.slice(0,Math.round(22050*.035));
 assert(early.some(v=>Math.abs(v)>.03),'audible onset within first 35 ms');
}
console.log('Earlier path sound onset, faster rolling groups and short quiet samples passed.');

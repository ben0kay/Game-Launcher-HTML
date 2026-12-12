'use strict';
const assert=require('node:assert/strict'),A=require('../games/gpt-theme-park/audio.js');
const rect={left:0,top:0,width:1000,height:800};
const center=A.spatial({x:500,y:400,span:20},rect);
assert.equal(center.gain,1);assert.equal(center.pan,0);
assert.equal(A.spatial({x:1100,y:400,span:20},rect).gain,0);
assert.equal(A.spatial({x:500,y:400,span:85},rect).gain,0);
assert(A.spatial({x:800,y:400,span:30},rect).pan>0);
assert(A.spatial({x:500,y:400,span:60},rect).gain<center.gain);
assert.equal(A.prefs({enabled:false,volume:2}).volume,1);
const events=Array.from({length:20},(_,i)=>({id:String(i),sound:'construction_work',gain:i/20,pan:0}));
assert.equal(A.selectVoices(events).length,2);assert.equal(A.selectVoices(events)[0].id,'19');
assert.equal(A.selectVoices([{id:'x',sound:'construction_work',gain:0}]).length,0);
const sample=A.synthesize('construction_work',22050);
assert.equal(sample.length,176400);assert(sample.every(Number.isFinite));assert(sample.some(v=>Math.abs(v)>.15));assert(sample.every(v=>Math.abs(v)<=1));
assert.deepEqual(sample,A.synthesize('construction_work',22050));
const model={constructionStatus:b=>b.active,footprint:()=>({x:0,z:0,w:2,h:2}),items:{x:{height:3}},ownerKey:b=>b.key};
assert.equal(A.constructionEmitters([{id:'x',key:'a',active:true},{id:'x',key:'b',active:false}],model,{project:()=>({x:500,y:400,span:20})},rect,0).length,1);
let created=0,started=0,stopped=0;
const param=()=>({value:0,cancelScheduledValues(){},setTargetAtTime(v){this.value=v}});
const node=()=>({gain:param(),pan:param(),threshold:param(),knee:param(),ratio:param(),attack:param(),release:param(),connect(){},disconnect(){}});
class FakeContext{
 constructor(){created++;this.state='running';this.currentTime=0;this.destination={}}
 createGain(){return node()}createDynamicsCompressor(){return node()}createStereoPanner(){return node()}
 createBuffer(_ch,n){const a=new Float32Array(n);return {getChannelData:()=>a}}
 createBufferSource(){return {...node(),start(){started++},stop(){stopped++}}}
}
const mixer=A.create(FakeContext);assert.equal(created,0);mixer.update(0,events);assert.equal(started,0);mixer.unlock();assert.equal(created,1);
mixer.update(0,events);assert.equal(mixer.stats().voices,2);assert.equal(started,2);
mixer.update(120,events);assert.equal(started,2);
mixer.update(240,[]);assert.equal(mixer.stats().voices,0);assert.equal(stopped,2);
mixer.update(360,events);mixer.configure({enabled:false,volume:.55});assert.equal(mixer.stats().voices,0);
mixer.update(480,events);assert.equal(mixer.stats().voices,0);
console.log('Park audio: procedural buffer, spatial culling, voice budget, lazy unlock, reuse and mute passed.');

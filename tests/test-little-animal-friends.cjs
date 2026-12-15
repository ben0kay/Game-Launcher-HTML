'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/little-animal-friends');
const animals=require(path.join(dir,'animals.js'));
const categories=require(path.join(dir,'categories.js'));
assert.deepEqual(categories.map(c=>c.id),['animals','machinery']);assert.equal(categories[0].items,animals);assert.deepEqual(categories[1].items.map(x=>x.id),['car']);
const items=categories.flatMap(c=>c.items);assert.equal(items.length,19);assert.equal(new Set(items.map(a=>a.id)).size,19);assert.equal(animals.find(a=>a.id==='pig').recording.repeat,2);assert.match(categories[1].items[0].recording.ogg,/engine_startup_sound/);
const {createAudio}=require(path.join(dir,'audio.js'));
assert.equal(animals.length,18);
assert.equal(new Set(animals.map(a=>a.id)).size,animals.length);
for(const a of items){assert.ok(a.name&&a.call&&a.art.startsWith('<svg'));assert.match(a.color,/^#[0-9a-f]{6}$/i);assert.match(a.recording.ogg,/^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/.+\.og[ga]$/);assert.match(a.recording.mp3,/\.(?:og[ga]|wav)\.mp3$/);assert.ok(a.recording.author&&a.recording.license&&a.recording.source);assert.equal(a.voice,undefined);}
for(const id of ['donkey','owl','monkey','turkey','goose','wolf']){const a=animals.find(x=>x.id===id);assert.ok(a);assert.ok(a.recording.maxSeconds<=8&&a.recording.maxSeconds>0);}
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
for(const [name,version] of [['animals.js',5],['categories.js',4],['audio.js',5],['game.js',4]])assert.ok(html.includes('src="'+name+'?v='+version+'"'));
assert.ok(html.indexOf('animals.js')<html.indexOf('game.js')&&html.indexOf('audio.js')<html.indexOf('game.js'));
let utterances=[],cancels=0,timers=new Map(),serial=0,played=[],paused=[],volumes=[];
const speech={cancel(){cancels++;},speak(x){utterances.push(x);},getVoices(){return [{name:'Basic Canadian',lang:'en-CA',localService:true},{name:'English Enhanced',lang:'en-US',localService:true},{name:'French Enhanced',lang:'fr-CA',localService:true}];}};
let lastClip;class Audio{play(){lastClip=this;played.push(this.src);volumes.push(this.volume);return Promise.resolve();}pause(){paused.push(this.src);}}
const audio=createAudio({Audio,speechSynthesis:speech,SpeechSynthesisUtterance:class{constructor(text){this.text=text;}},setTimeout(fn){timers.set(++serial,fn);return serial;},clearTimeout(id){timers.delete(id);}});
(async()=>{
audio.play(animals[0]);assert.equal(utterances[0].text,'Dog');assert.equal(utterances[0].volume,.35);assert.equal(utterances[0].rate,.96);assert.equal(utterances[0].pitch,1);assert.equal(utterances[0].voice.name,'English Enhanced');assert.equal(utterances[0].lang,'en-US');assert.equal(played.length,0);
audio.play(animals[1]);assert.equal(utterances[1].text,'Cat');assert.equal(timers.size,1);
utterances[0].onend();assert.equal(timers.size,1);
utterances[1].onend();await Promise.resolve();assert.equal(timers.size,0);assert.deepEqual(played,[animals[1].recording.ogg]);assert.deepEqual(volumes,[.72]);
audio.setMuted(true);audio.play(animals[2]);assert.equal(utterances.length,2);assert.ok(cancels>=3);assert.deepEqual(paused,[animals[1].recording.ogg]);
audio.setMuted(false);audio.play(animals[2]);assert.equal(utterances[2].text,'Cow');audio.stop();utterances[2].onend();await Promise.resolve();assert.equal(played.length,1);assert.equal(timers.size,0);
audio.play(animals.find(a=>a.id==='pig'));utterances.at(-1).onend();await Promise.resolve();const firstPig=lastClip;firstPig.onended();assert.equal(timers.size,1);const repeatFn=[...timers.values()][0];timers.clear();repeatFn();assert.notEqual(lastClip,firstPig);assert.equal(lastClip.src,firstPig.src);lastClip.onended();assert.equal(timers.size,0);audio.stop();
audio.play(animals.find(a=>a.id==='pig'));utterances.at(-1).onend();await Promise.resolve();lastClip.onended();assert.equal(timers.size,1);audio.stop();assert.equal(timers.size,0);
let unavailable=0;createAudio({}).play(animals[0],()=>unavailable++);await Promise.resolve();assert.equal(unavailable,1);
console.log('Little Animal Friends recording registry, script order and audio cancellation checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});

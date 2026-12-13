'use strict';
const assert=require('node:assert/strict'),A=require('../games/gpt-theme-park/audio/audio.js');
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

const T=require('../games/gpt-theme-park/simulation/tracks/track-core.js'),C=require('../games/gpt-theme-park/assets/tracks/coaster.js');
const Presets=require('../games/gpt-theme-park/assets/tracks/presets.js');
const timeline=C.placement;assert.equal(timeline.cues.length,24);assert.equal(timeline.delay(0),0);assert.equal(timeline.progress(1),3.32);
assert.equal(A.crossedCues(timeline.cues,0,3.32).length,24);assert.equal(A.crossedCues(timeline.cues,1,1).length,0);
let count=0;for(let i=0;i<332;i++)count+=A.crossedCues(timeline.cues,i*.01,(i+1)*.01).length;assert.equal(count,24);
const shot=A.synthesize('track_land');assert(shot.length<6000&&shot.every(Number.isFinite)&&shot.some(v=>Math.abs(v)>.2));
const project={project:()=>({x:500,y:400,span:20})};const fx=A.create(FakeContext);fx.unlock();fx.update(0,events);const initial=started;
for(let i=0;i<8;i++)fx.enqueueCue({id:'hit'+i,sound:'track_land',x:0,y:0,z:0},10,project,rect);
fx.update(10,events);assert.equal(started-initial,2);assert.equal(fx.stats().voices,4);fx.update(20,events);assert.equal(started-initial,2);
assert.equal(fx.enqueueCue({id:'off',sound:'track_land',x:0,y:0,z:0},30,{project:()=>({x:1500,y:400,span:20})},rect),false);
fx.stopAll(true);assert.equal(fx.stats().voices,0);
const b={id:'coaster',x:6,z:12,rot:1,completesAt:16},model2={constructing:()=>true,items:{coaster:{construction:{profile:'track',trackPreset:'skyloop',finish:10}}},footprint:()=>({w:12,h:12}),ownerKey:()=> '6:12'};
const hits=A.trackCues([b],model2,Presets,6,16);assert.equal(hits.length,24);assert.equal(A.trackCues([b],model2,Presets,16,17).length,0);assert(Math.abs(hits[0].x-(24-C.placement.cues[0].z))<1e-8);assert(Math.abs(hits[0].z-(36+C.placement.cues[0].x))<1e-8);
console.log('Track placement cues: exact timeline crossings, rotated emitters, one-shot priority, culling and voice budget passed.');

// The industrial completion sound is independent of track/path animation and uses one voice.
const completion=A.synthesize('construction_complete');
assert.equal(completion.length,Math.round(22050*1.08));
assert(completion.every(Number.isFinite));assert(completion.every(v=>Math.abs(v)<=1));
assert.equal(completion[0],0);assert.equal(completion.at(-1),0);
assert(completion.some(v=>Math.abs(v)>.2));
const peak=(a,b)=>completion.slice(Math.round(a*22050),Math.round(b*22050)).reduce((m,v)=>Math.max(m,Math.abs(v)),0);
assert(peak(.46,.65)>peak(0,.43)*1.4,'final lock is the strongest impact');
assert(peak(.90,1.08)<peak(.46,.65)*.20,'short settling tail');
assert(peak(.075,.43)>.1,'audible mechanical buildup');
assert.deepEqual(completion,A.synthesize('construction_complete'));
const completed={id:'x',x:4,z:8,rot:1,completesAt:20,key:'4:8'};
const cm={TILE:2,items:{x:{height:3}},constructing:b=>Number.isFinite(b.completesAt),footprint:()=>({x:4,z:8,w:3,h:2}),ownerKey:b=>b.key};
const cues=A.completionCues([completed,{...completed,key:'old',completesAt:19},{id:'x',key:'instant'}],cm,19,20);
assert.equal(cues.length,1);assert.deepEqual(cues[0],{id:'complete:4:8:20',sound:'construction_complete',x:11,z:18,y:1.35});
assert.equal(A.completionCues([completed],cm,19,19.99).length,0);
assert.equal(A.completionCues([completed],cm,20,20).length,0);
assert.equal(A.completionCues([completed],cm,20,21).length,0);
assert.equal(A.completionCues([completed],cm,21,19).length,0);
delete completed.completesAt;assert.equal(A.completionCues([completed],cm,19,20).length,0);
const done=A.create(FakeContext);done.unlock();done.update(0,events);const beforeCompletion=started;
for(let i=0;i<8;i++)assert(done.enqueueCue({...cues[0],id:'completion'+i},10,project,rect));
done.update(10,events);assert.equal(started-beforeCompletion,1);assert.equal(done.stats().voices,3);
done.update(20,events);assert.equal(started-beforeCompletion,1);
assert.equal(done.enqueueCue({...cues[0],id:'outside'},30,{project:()=>({x:1500,y:400,span:20})},rect),false);
done.configure({enabled:false,volume:.55});assert.equal(done.enqueueCue(cues[0],40,project,rect),false);
const app=require('node:fs').readFileSync(require('node:path').join(__dirname,'../games/gpt-theme-park/app.js'),'utf8');
assert(app.includes('if(audio.ready()&&!loadDialog.open){const cues=ParkAudio.completionCues'));
assert(app.indexOf('ParkAudio.completionCues')<app.indexOf('M.finishConstruction(buildingProjects,state.minutes)'));
console.log('Construction completion: deterministic industrial finish, deadline crossing, no replay, one-voice limit, mute, spatial culling and live hook passed.');

const discovery=A.synthesize('research_discovery');assert.equal(discovery.length,Math.round(22050*1.55));assert(discovery.every(Number.isFinite));assert(discovery.some(v=>Math.abs(v)>.1));assert.equal(discovery[0],0);assert.equal(discovery.at(-1),0);
const ui=A.create(FakeContext);assert(!ui.enqueueUI({id:'r',sound:'research_discovery'},0));ui.unlock();
const beforeUI=started;assert(ui.enqueueUI({id:'r',sound:'research_discovery'},0));assert(!ui.enqueueUI({id:'r',sound:'research_discovery'},0));
ui.update(0,[]);assert.equal(started-beforeUI,1);assert.equal(ui.stats().voices,1);
ui.configure({enabled:false,volume:.55});assert(!ui.enqueueUI({id:'r2',sound:'research_discovery'},1));

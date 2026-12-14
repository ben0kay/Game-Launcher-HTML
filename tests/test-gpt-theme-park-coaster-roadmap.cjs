'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const games=JSON.parse(read('arcade/catalog/gpt-games.json'));
const bundle=vm.runInNewContext(read('arcade/catalog.js')+'\nGAMES');
const plan=games.find(g=>g.id==='gpt-theme-park').ideas.find(p=>p.id==='gpt-park-extras-v1');
const idea=plan.phases.find(p=>p.id==='gpt-park-extra-25');
assert(idea);
assert.equal(JSON.stringify(idea),JSON.stringify(bundle.find(g=>g.id==='gpt-theme-park').ideas.find(p=>p.id===plan.id).phases.find(p=>p.id===idea.id)));
assert.deepEqual(idea.subphases.map(p=>p.id),['coaster-01','coaster-01b','coaster-02','coaster-03','coaster-04','coaster-05','coaster-06']);
const roadmap=read('games/gpt-theme-park/ROADMAP.md'),section=roadmap.slice(roadmap.indexOf('## Major Plan 5'),roadmap.indexOf('## Major Plan 6'));
function verifyPhase(p){
 assert(section.includes(p.title));
 assert(new RegExp('\\*\\*[^\\n]+\\*\\* · `'+p.id+'`').test(section),p.id+' status');
 for(const item of p.items)assert(section.includes('- '+item),p.id+' prompt parity');
 for(const child of p.subphases||[])verifyPhase(child);
}
verifyPhase(idea);
const b7=idea.subphases.find(p=>p.id==='coaster-01b').subphases.find(p=>p.id==='coaster-01b7');
assert(b7&&b7.items.some(x=>x.includes('custom_coaster_station'))&&b7.items.some(x=>x.includes('synthetic second named asset')));
const refinements=idea.subphases.find(p=>p.id==='coaster-04').subphases;
assert.deepEqual(refinements.map(p=>p.id),['coaster-04a','coaster-04b','coaster-04c','coaster-04d']);
assert(refinements[0].items.some(x=>x.includes('Implemented in v0.5.328')));
assert(refinements.slice(1).every(p=>section.includes('**Planned · optional refinement after 04A** · `'+p.id+'`')));
const text=JSON.stringify(idea);
for(const key of ['CORE-12','CORE-13C/D','PERF-07A.4','revision','no graph rebuild','Skyloop','Splash','portrait mobile','1,000','docs/building-creation.md','authoring/test-time','COASTER-01B','both directions','adjacent spans'])assert(text.includes(key),key);
assert.equal(new Set(plan.phases.map(p=>p.id)).size,plan.phases.length);
console.log('Custom coaster roadmap: seven ordered phases and named-coaster subphase, source/generated parity, dependencies and performance safeguards passed.');

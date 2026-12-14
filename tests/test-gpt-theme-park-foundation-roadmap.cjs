'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const games=vm.runInNewContext(read('arcade/catalog.js')+'\nGAMES'),g=games.find(g=>g.id==='gpt-theme-park'),roadmap=read('games/gpt-theme-park/ROADMAP.md');
assert(g);assert(!g.ideas.some(p=>p.id==='gpt-park-foundation'));
assert(!roadmap.includes('## Loose roadmap'));assert(!roadmap.includes('The existing Major Plan 1 remains intact'));
assert(roadmap.includes('## Completed original foundations'));
assert.equal(g.ideas.filter(p=>p.title.startsWith('Major Plan 1 —')).length,1);
assert(g.ideas.some(p=>p.id==='gpt-park-code-organization'&&p.title.startsWith('Major Plan 1 —')));
const get=(plan,phase)=>g.ideas.find(p=>p.id===plan)?.phases.find(p=>p.id===phase);
for(const [plan,phase] of [['gpt-park-research','gpt-park-staff-08'],['gpt-park-extras-v1','gpt-park-extra-22'],['gpt-park-extras-v1','gpt-park-extra-23'],['gpt-park-graphics-overhaul','music-04']]){
 const p=get(plan,phase);assert(p,phase+' is present');assert(roadmap.includes('### '+p.title));
 for(const item of p.items)assert(roadmap.includes('- '+item),phase+' prompt parity');
}
assert(get('gpt-park-research','gpt-park-staff-08').items.some(x=>x.includes('park entrance fee')));
assert(get('gpt-park-research','gpt-park-staff-08').items.some(x=>x.includes('finances view')));
assert(get('gpt-park-extras-v1','gpt-park-extra-22').items.some(x=>x.includes('coach pickup schedules')));
assert(get('gpt-park-extras-v1','gpt-park-extra-23').items.some(x=>x.includes('fantasy, spooky and space-themed')));
assert(get('gpt-park-graphics-overhaul','music-04').items.some(x=>x.includes('soundtrack registry')));
assert.equal((roadmap.match(/^### MUSIC-04 /gm)||[]).length,1);
assert.equal(g.ideas.map(p=>p.title.match(/^Major Plan (\d+)/)?.[1]).join(','),'1,2,3,5,6,7,9');
console.log('Original foundation roadmap retired; transferred tasks, prompt parity and remaining plan numbering verified.');

const core=g.ideas.find(p=>p.id==='gpt-park-core-foundations');
assert(core);
assert.equal(core.phases.map(p=>p.id).join(','),Array.from({length:18},(_,i)=>'core-'+String(i+1).padStart(2,'0')).join(','));
for(const p of core.phases.slice(10)){
 assert(roadmap.includes('### '+p.title+'\n\n'+(p.id==='core-17'?'**Implemented foundation**':'**Planned**')+' · `'+p.id+'`'),p.id+' heading and status');
 for(const item of p.items)assert(roadmap.includes('- '+item),p.id+' prompt parity');
}

const configs=get('gpt-park-core-foundations','core-16');
assert.deepEqual(Array.from(configs.subphases,p=>p.id),['core-16a','core-16b','core-16c']);
for(const p of configs.subphases){assert(roadmap.includes('#### '+p.title+'\n\n**Implemented foundation** · `'+p.id+'`'));for(const item of p.items)assert(roadmap.includes('- '+item),p.id+' prompt parity');}
const fleet=get('gpt-park-extras-v1','gpt-park-extra-26');
assert(fleet);assert.deepEqual(Array.from(fleet.subphases,p=>p.id),['fleet-01','fleet-03','fleet-05']);
const source=JSON.parse(read('arcade/catalog/gpt-games.json')).find(g=>g.id==='gpt-theme-park');
for(const [plan,p] of [['gpt-park-core-foundations',configs],['gpt-park-extras-v1',fleet]]){assert.equal(JSON.stringify(p),JSON.stringify(source.ideas.find(x=>x.id===plan).phases.find(x=>x.id===p.id)));for(const q of [p,...p.subphases]){assert(roadmap.includes(q.title));assert(roadmap.includes((['fleet-01','fleet-03','core-16a','core-16b','core-16c'].includes(q.id)?'**Implemented foundation**':'**Planned**')+' · `'+q.id+'`'));for(const item of q.items)assert(roadmap.includes('- '+item));}}
for(const k of ['CORE-16A–C','CORE-13','1–4 boats','1–4 passengers','conflict zones','four existing physical seats','no extra public navigation rebuild','portrait mobile','cars per train','physical seat','FLEET-02','FLEET-04','Codex','ChatGPT','Steel Viper','Skyloop'])assert(JSON.stringify(fleet).includes(k),k);
assert(get('gpt-park-extras-v1','gpt-park-extra-25').subphases.find(p=>p.id==='coaster-05').items.some(x=>x.includes('FLEET-01')&&x.includes('one train')));
console.log('Shared configuration and fleet roadmap parity, ordering and dependencies verified.');

const rating=get('gpt-park-extras-v1','gpt-park-extra-24');
assert(rating);assert.deepEqual(Array.from(rating.subphases,p=>p.id),['rating-00','rating-00b','rating-01','rating-02','rating-03','rating-04','rating-05','rating-06','rating-07','rating-08','rating-09']);
const ratingSource=JSON.parse(read('arcade/catalog/gpt-games.json')).find(g=>g.id==='gpt-theme-park').ideas.find(p=>p.id==='gpt-park-extras-v1').phases.find(p=>p.id===rating.id);
assert.equal(JSON.stringify(rating),JSON.stringify(ratingSource));
for(const p of [rating,...rating.subphases]){assert(roadmap.includes(p.title));assert(roadmap.includes((['rating-00','rating-00b','rating-01'].includes(p.id)?'**Implemented foundation**':'**Planned**')+' · `'+p.id+'`'));for(const item of p.items)assert(roadmap.includes('- '+item),p.id+' prompt parity');}
for(const k of ['36 desktop / 20 portrait','one introductory coach','10–14','probabilities','VISIT-01','no predetermined population targets','debug injection','transport-limited demand'])assert(JSON.stringify(rating).includes(k),k);
assert(get('gpt-park-extras-v1','gpt-park-extra-22').items.some(x=>x.includes('RATING-00 removes fixed normal guest caps')));
console.log('Organic attendance and rating roadmap parity, order and transport dependencies verified.');

const gate=get('gpt-park-extras-v1','gpt-park-extra-18');
assert.deepEqual(Array.from(gate.subphases,p=>p.id),['gate-01','gate-02','gate-03']);
assert.equal(JSON.stringify(gate),JSON.stringify(source.ideas.find(p=>p.id==='gpt-park-extras-v1').phases.find(p=>p.id===gate.id)));
for(const p of [gate,...gate.subphases]){assert(roadmap.includes(p.title));assert(roadmap.includes((['gate-01','gate-02'].includes(p.id)?'**Implemented foundation**':'**Planned**')+' · `'+p.id+'`'));for(const item of p.items)assert(roadmap.includes('- '+item));}
for(const k of ['Overview, Tickets, Rating, Reviews and Finances','GATE-02','OPS-08','rating-HUD','no demolition'])assert(JSON.stringify(gate).toLowerCase().includes(k.toLowerCase()),k);
for(const k of ['MEM-01–03','independent seeded review RNG','CORE-16A–C','GATE-01','RATING-06','no external AI','fixed population limit'])assert(JSON.stringify(rating).toLowerCase().includes(k.toLowerCase()),k);
console.log('Gate management and review, quality, budget and rating roadmap parity verified.');


const coasterClearance=get('gpt-park-extras-v1','gpt-park-extra-25');
assert.deepEqual(Array.from(coasterClearance.subphases,p=>p.id),['coaster-01','coaster-01b','coaster-02','coaster-03','coaster-04','coaster-05','coaster-06']);
assert.equal(JSON.stringify(coasterClearance),JSON.stringify(source.ideas.find(x=>x.id==='gpt-park-extras-v1').phases.find(x=>x.id===coasterClearance.id)));
for(const p of [coasterClearance,...coasterClearance.subphases]){
 assert(roadmap.includes('**Planned** · '+String.fromCharCode(96)+p.id+String.fromCharCode(96)));
 for(const item of p.items)assert(roadmap.includes('- '+item),p.id+' prompt parity');
}
assert(coasterClearance.subphases[0].items.some(x=>x.includes('Permanent operating-box verification')&&x.includes('full X/Z as well as Y containment')));
assert(coasterClearance.subphases[1].items.some(x=>x.includes('Every intersected cell')&&x.includes('never fill the circuit interior')));
assert(coasterClearance.subphases[1].items.some(x=>x.includes('regardless of elevation')&&x.includes('bridge behavior')));
assert(coasterClearance.subphases[4].items.some(x=>x.includes('Y intervals')&&x.includes('safety margins')));

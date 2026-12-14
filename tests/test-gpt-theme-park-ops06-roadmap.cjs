'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const phase=games=>games.find(g=>g.id==='gpt-theme-park').ideas.find(p=>p.id==='gpt-park-research').phases.find(p=>p.id==='gpt-park-staff-07');
const source=phase(JSON.parse(read('arcade/catalog/gpt-games.json')));
const generated=phase(vm.runInNewContext(read('arcade/catalog.js')+'\nGAMES'));
assert.equal(JSON.stringify(source),JSON.stringify(generated));
assert.deepEqual(source.subphases.map(p=>p.id),['ops-06a','ops-06d','ops-06f','ops-06g','ops-06i']);
const road=read('games/gpt-theme-park/ROADMAP.md'),section=road.slice(road.indexOf('### '+source.title),road.indexOf('### Phase 7',road.indexOf('### '+source.title)));
for(const p of [source,...source.subphases]){
 assert(section.includes(p.title),p.id);
 assert(section.includes('**Planned** · `'+p.id+'`'),p.id+' status');
 for(const item of p.items)assert(section.includes('- '+item),p.id+' mirror');
}
assert(source.subphases[0].title.includes('Codex'));
assert(source.subphases.slice(1).every(p=>p.title.includes('ChatGPT')));
for(const term of ['Staff Lounge','qualification','safe employee exit','visitor parity','synthetic','payroll'])assert(source.subphases[0].items.join(' ').includes(term),term);
assert(read('AGENTS.md').includes('Foundation-first development plans — Codex and ChatGPT'));
assert(read('games/gpt-theme-park/AGENTS.md').includes('Foundation-first planning'));
console.log('OPS-06: five stable planned phases, foundation ownership, extension hooks and roadmap/catalogue parity passed.');

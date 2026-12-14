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
 if(p.id==='ops-06a')assert(section.includes('**Implemented in v0.5.350** · `ops-06a`'),p.id+' status');
 else if(p.id==='ops-06d')assert(section.includes('**D.1 implemented in v0.5.357 · D.2 implemented in v0.5.359** · `ops-06d`'),p.id+' status');
 else if(p.id==='ops-06f')assert(section.includes('**Implemented in v0.5.363** · `ops-06f`'),p.id+' status');
 else if(p.id==='ops-06g')assert(section.includes('**Implemented in v0.5.374** · `ops-06g`'),p.id+' status');
 else assert(section.includes('**Planned** · `'+p.id+'`'),p.id+' status');
 for(const item of p.items)assert(section.includes((item.startsWith('Implemented in ')||item.startsWith('D.1 implemented in '))?'**'+item+'**':'- '+item),p.id+' mirror');
}
assert(source.subphases[0].title.includes('Codex'));
assert(source.subphases.slice(1).every(p=>p.title.includes('ChatGPT')));
const addOns=source.subphases[1].items.join(' ');
for(const term of ['OPS-06D.1 — Linked Modular Building Foundation (Codex)','OPS-06D.2 — Staff Lounge Recreation Add-on (ChatGPT)','parent footprint remains unchanged','shared edge tile','no independent public-path requirement','highlights the whole linked group','opens the parent inspector','removes the group atomically','child-only removal','development-only'])assert(addOns.includes(term),term);
for(const term of ['Staff Lounge','qualification','safe employee exit','visitor parity','synthetic','payroll'])assert(source.subphases[0].items.join(' ').includes(term),term);
assert(read('AGENTS.md').includes('Foundation-first development plans — Codex and ChatGPT'));
assert(read('games/gpt-theme-park/AGENTS.md').includes('Foundation-first planning'));
console.log('OPS-06: five stable phase IDs, linked add-on delivery, foundation ownership and roadmap/catalogue parity passed.');

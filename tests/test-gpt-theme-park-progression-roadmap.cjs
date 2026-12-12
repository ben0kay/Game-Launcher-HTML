'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const games=vm.runInNewContext(read('arcade/catalog.js')+'\nGAMES'),g=games.find(g=>g.id==='gpt-theme-park');
const plan=g.ideas.find(p=>p.id==='gpt-park-research'),roadmap=read('games/gpt-theme-park/ROADMAP.md');
assert(plan);assert(plan.title.startsWith('Major Plan 3'));assert(roadmap.includes(plan.title));
assert(roadmap.includes('**1 of '+plan.phases.length+' phases implemented** · `gpt-park-research`'));
const ids=Array.from(plan.phases,p=>p.id);assert.equal(new Set(ids).size,ids.length);
for(let i=1;i<=6;i++)assert(ids.includes('gpt-park-research-0'+i));
for(const p of plan.phases){assert(p.items.length>=2);assert(roadmap.includes('### '+p.title));assert(roadmap.includes('**'+(p===plan.phases[0]?'Implemented':'Planned')+'** · `'+p.id+'`'));for(const item of p.items)assert(roadmap.includes('- '+item));}
const staff=g.ideas.find(p=>p.id==='gpt-park-staff').phases.find(p=>p.id==='gpt-park-staff-research');
for(const item of staff.items)assert(roadmap.includes('- '+item));
assert(plan.phases[0].items.some(s=>s.includes('unlockRequirements')&&s.includes('all')&&s.includes('any')));
assert(plan.phases.some(p=>p.items.some(s=>s.includes('1,000-concurrent-visitor example is a future stretch milestone'))));
console.log('Progression roadmap: stable phase IDs, mirrored prompts and shared staff dependencies passed.');

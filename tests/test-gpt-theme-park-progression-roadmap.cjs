'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const games=vm.runInNewContext(read('arcade/catalog.js')+'\nGAMES'),g=games.find(g=>g.id==='gpt-theme-park');
const plan=g.ideas.find(p=>p.id==='gpt-park-research'),roadmap=read('games/gpt-theme-park/ROADMAP.md');
assert(plan);assert(plan.title.startsWith('Major Plan 3'));assert(!g.ideas.some(p=>p.id==='gpt-park-staff'));
assert(!roadmap.includes('## Major Plan 4 — Staff, Facilities & Park Operations'));
const start=roadmap.indexOf('## '+plan.title),end=roadmap.indexOf('### Skyloop perimeter',start);
assert(start>=0&&end>start);const section=roadmap.slice(start,end);
const ids=Array.from(plan.phases,p=>p.id);assert.equal(new Set(ids).size,ids.length);
const headings=[...section.matchAll(/^### (.+)\n\n\*\*(Planned|Partial|Implemented)(?: in v[\d.]+)?\*\* · `([^`]+)`/gm)];
assert.equal(headings.length,plan.phases.length);
assert(section.includes('**'+headings.filter(m=>m[2]==='Implemented').length+' of '+plan.phases.length+' remaining phases implemented** · `gpt-park-research`'));
for(const [i,p] of plan.phases.entries()){assert(p.items.length>=2);assert.equal(headings[i][1],p.title);assert.equal(headings[i][3],p.id);for(const item of p.items)assert(section.includes('- '+item));}
for(const id of ['gpt-park-staff-03','gpt-park-staff-04','gpt-park-staff-05','gpt-park-staff-construction','gpt-park-staff-06','gpt-park-staff-07','gpt-park-research-04','gpt-park-staff-08','gpt-park-research-06','gpt-park-staff-shifts'])assert(ids.includes(id),id);
for(const id of ['gpt-park-staff-01','gpt-park-staff-02','gpt-park-staff-research','gpt-park-research-foundation','gpt-park-research-05','gpt-park-research-01','gpt-park-research-centre','gpt-park-research-work','gpt-park-research-02','gpt-park-research-upgrades','gpt-park-research-03'])assert(!ids.includes(id),'Retired phase '+id);
assert(section.includes('RES-01–08'));assert(section.includes('shared job dispatch'));assert(section.includes('1,000-concurrent-visitor'));assert(section.includes('one staff dispatcher'));
assert(g.ideas.some(p=>p.title.startsWith('Major Plan 5')),'Unrelated plan numbering preserved');
console.log('Merged research/operations roadmap: active phase parity, stable IDs, retired tasks and existing plan numbering passed.');

assert.equal(ids[2],'gpt-park-staff-05');assert.equal(ids.at(-1),'gpt-park-staff-shifts');
assert.equal(plan.phases.length,10);assert(plan.phases[2].items.some(x=>x.includes('no schedules')));assert(plan.phases[2].items.some(x=>x.includes('queue patience/tolerance only')));assert(plan.phases.at(-1).items.some(x=>x.includes('role-independent')));

assert.equal(headings[2][2],'Implemented','OPS-03A–H implemented');
assert.equal(plan.phases[2].items.length,8);

const maintenance=plan.phases.find(p=>p.id==='gpt-park-staff-construction');
assert.equal(maintenance.subphases.length,8);
assert.deepEqual(Array.from(maintenance.subphases,p=>p.id),['ops-04a','ops-04b','ops-04c','ops-04d','ops-04e','ops-04f','ops-04g','ops-04h']);
for(const p of maintenance.subphases){assert(new RegExp('\\n\\*\\*(?:Planned|Implemented in v[\\d.]+)\\*\\* · `'+p.id+'`').test(section.slice(section.indexOf('#### '+p.title),section.indexOf('#### '+p.title)+p.title.length+100)));for(const item of p.items)assert(section.includes('- '+item));}
assert(maintenance.items.some(x=>x.includes('no mechanic-led construction')));assert(!maintenance.subphases.some(p=>p.items.some(x=>x.includes('mechanic-led staged construction'))));
console.log('OPS-04 nested maintenance roadmap parity, scope exclusion and stable subphase IDs passed.');

const litter=plan.phases.find(p=>p.id==='gpt-park-staff-06');
assert.deepEqual(Array.from(litter.subphases,p=>p.id),['litter-00','litter-01','litter-02','litter-03','litter-04','litter-05','litter-06']);
assert(!g.ideas.find(p=>p.id==='gpt-park-extras-v1').phases.some(p=>p.id==='gpt-park-extra-01'),'Former Idea 01 retired from active Ideas');
const cleaning=litter.subphases.find(p=>p.id==='litter-04');
assert.deepEqual(Array.from(cleaning.subphases,p=>p.id),['litter-04a','litter-04b','litter-04c']);
function verifyLitter(p,depth){const status=p.id==='litter-00'?'Implemented in v0.5.302':'Planned';assert(section.includes('#'.repeat(depth)+' '+p.title+'\n\n**'+status+'** · `'+p.id+'`'));for(const item of p.items)assert(section.includes('- '+item));for(const child of p.subphases||[])verifyLitter(child,depth+1);}
verifyLitter(litter,3);
assert(cleaning.subphases[2].items.some(s=>s.includes('toilet cleaning')));
console.log('OPS-05 consolidated waste roadmap, nested cleaning jobs and retired Idea 01 parity passed.');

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
 assert(roadmap.includes('### '+p.title+'\n\n**Planned** · `'+p.id+'`'),p.id+' heading and planned status');
 for(const item of p.items)assert(roadmap.includes('- '+item),p.id+' prompt parity');
}

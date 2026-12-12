'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const games=vm.runInNewContext(read('arcade/catalog.js')+'\nGAMES'),g=games.find(g=>g.id==='gpt-theme-park');
const plan=g.ideas.find(p=>p.id==='gpt-park-renderer-modularisation');
assert(plan);assert(plan.title.startsWith('Major Plan 8'));assert.equal(plan.phases.length,7);
assert.deepEqual(Array.from(plan.phases,p=>p.id),['vis-08a','vis-08b','vis-08c','vis-08c2','vis-08d','vis-08e','vis-08f']);
const roadmap=read('games/gpt-theme-park/ROADMAP.md');
for(const p of plan.phases){assert(p.items.length>=2);assert(roadmap.includes(p.title));for(const item of p.items)assert(roadmap.includes(item))}
assert(plan.preamble.includes('Clean code and folder organization are mandatory'));assert(plan.phases[0].title.includes('implemented'));
console.log('VIS-08 Ideas path, stable phase IDs and mirrored roadmap passed.');

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const get=games=>games.find(g=>g.id==='gpt-theme-park').ideas.find(i=>i.id==='gpt-park-visitor-life');
const plan=get(JSON.parse(read('arcade/catalog/gpt-games.json'))),generated=get(vm.runInNewContext(read('arcade/catalog.js')+'\nGAMES'));
assert.equal(JSON.stringify(plan),JSON.stringify(generated));
assert.deepEqual(plan.phases.map(p=>p.id),Array.from({length:14},(_,i)=>'gpt-park-visitor-'+String(i+1).padStart(2,'0')));
const roadmap=read('games/gpt-theme-park/ROADMAP.md');
for(const p of plan.phases.slice(11)){assert(roadmap.includes('### '+p.title));assert(roadmap.includes(' · `'+p.id+'`'));for(const item of p.items)assert(roadmap.includes('- '+item),p.id+' prompt parity');}
for(const [i,terms] of [[11,['QUEUE-01','MEM-01–03','URG-01–03','RATING-08','FLEET-04','CORE-15']],[12,['ParkFacilityDemand','ParkRating','RATING-02/03','Phase 10','portrait mobile']],[13,['PERF-07','RATING-09','RATING-00/00B','1,000','forecasts']]])for(const term of terms)assert(plan.phases[i].items.join(' ').includes(term),term);
console.log('Visitor Life phases 12–14: stable IDs, source/generated parity, roadmap and ownership boundaries passed.');

assert(roadmap.includes('remaining 12A/12B deferred by owner'));
for(const term of ['happiness-toggle','happiness-window','Happiness (existing','Demographics','Activities','Departures','No additional toolbar button'])assert(plan.phases[12].items.join(' ').includes(term),term);

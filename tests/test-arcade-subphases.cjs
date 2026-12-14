'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const app=read('arcade/app.js'),part=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b));
const ctx=vm.createContext({IDEAS_PREAMBLE:'Standard',ideasDone:new Set(),ideasRefreshProgress:null,ideasProgressKey:'progress',readIdeasProgress:()=>{},localStorage:{setItem(){}}});
vm.runInContext(part('function validIdeaPhase','let ideasGame=')+part('function ideaPhaseKey','function clearIdeaCopy'),ctx);
const api=vm.runInContext('({ideaPhaseEntries,ideaPhaseKey,phaseDone,setIdeasDone,ideaProgress,ideaPrompt})',ctx);
const child={id:'same',title:'Child',items:['Do child'],subphases:[{id:'deep',title:'Deep',items:['Do deep']}]};
const a={id:'a',title:'Parent A',items:['Overview'],subphases:[child]},b={id:'b',title:'Parent B',items:['Other'],subphases:[child]},g={id:'game',title:'Game'},plan={id:'plan',title:'Plan',phases:[a,b]};
assert.equal(api.ideaPhaseKey(g,plan,a),'["game","plan","a"]');
assert.notEqual(api.ideaPhaseKey(g,plan,child,[a]),api.ideaPhaseKey(g,plan,child,[b]));
assert.equal(api.ideaPhaseEntries(plan.phases).length,6);
api.setIdeasDone(g,plan,[child],true,[a]);assert(api.phaseDone(g,plan,child,[a]));assert(!api.phaseDone(g,plan,a));assert(!api.phaseDone(g,plan,child,[b]));
assert.equal(api.ideaProgress(g,plan),1);
api.setIdeasDone(g,plan,plan.phases,true,[],true);assert.equal(api.ideaProgress(g,plan),6);
api.setIdeasDone(g,plan,plan.phases,false,[],true);assert.equal(api.ideaProgress(g,plan),0);
assert.equal(api.ideaPrompt(g,a,plan),'Standard\n\nGame: Game\nExpansion: Plan\n\nParent A\n\n- Overview');
assert(api.ideaPrompt(g,child,plan,[a]).includes('Parent phase: Parent A'));
assert(api.ideaPrompt(g,child.subphases[0],plan,[a,child]).includes('Parent phase: Parent A / Child'));
const games=vm.runInNewContext(read('arcade/catalog.js')+'\nGAMES');
const park=games.find(x=>x.id==='gpt-theme-park'),p=park.ideas.find(x=>x.id==='gpt-park-extras-v1'),idea=p.phases.find(x=>x.id==='gpt-park-extra-03');
assert.equal(idea.subphases.map(x=>x.id).join(','),'pov-01,pov-02,pov-03,pov-04,pov-05');
assert(api.ideaPrompt(park,idea.subphases[0],p,[idea]).includes(park.ideasInstructionPrefix));
assert(app.includes('el("details","ideas-subphases")')&&app.includes('renderIdeaPhaseCard(g,path,child'));
console.log('Nested phase keys, progress, prompt context and POV catalogue verified.');

const perf=park.ideas.find(x=>x.id==='gpt-park-foundational-performance');
assert(perf);assert(!park.ideas.some(x=>x.id==='gpt-park-performance'));
assert.equal(perf.phases.map(x=>x.id).join(','),'found-01,found-02,found-03,found-04,found-05');
const perfRoadmap=read('games/gpt-theme-park/ROADMAP.md');
const active=perfRoadmap.slice(perfRoadmap.indexOf('## '+perf.title),perfRoadmap.indexOf('## Former Major Plan 9'));
for(const entry of perf.phases){assert(active.includes('### '+entry.title+'\n\n'+(entry.id==='found-01'?'**Implemented foundation v0.5.243 — controlled device validation pending**':entry.id==='found-02'?'**Implemented foundation v0.5.247 — controlled device validation pending**':entry.id==='found-04'?'**In progress — A–C.1 implemented; D.1B experimental v0.5.256; D.2/E deferred or planned**':'**Planned**')+' · `'+entry.id+'`'));for(const item of entry.items)assert(active.includes('- '+item));assert(api.ideaPrompt(park,entry,perf).includes(park.ideasInstructionPrefix));assert(!api.phaseDone(park,perf,entry));}
assert(perfRoadmap.includes('## Former Major Plan 9 — Large Crowds & Rendering Performance — retired from active Ideas'));
for(const id of ['perf-07a-1','perf-07a-2','perf-07a-3','perf-07a-4'])assert(perfRoadmap.includes('`'+id+'`'));
assert(perfRoadmap.includes('deferred, not marked complete'));
console.log('Foundational performance plan, fresh phase IDs, prompt parity and historical PERF scope verified.');

const simPhase=perf.phases.find(x=>x.id==='found-04');
assert.equal(simPhase.subphases.map(x=>x.id).join(','),'found-04a,found-04b,found-04c,found-04c-1,found-04d,found-04e,found-04f');
for(const child of simPhase.subphases){assert(active.includes('#### '+child.title));for(const item of child.items)assert(active.includes(item.startsWith('Implemented experiment')?'**'+item+'**':'- '+item));assert(api.ideaPrompt(park,child,perf,[simPhase]).includes(simPhase.title));}

'use strict';
const assert=require('node:assert/strict');
const Progression=require('../games/gpt-theme-park/simulation/progression/state.js');
const View=require('../games/gpt-theme-park/simulation/progression/research-view.js');
const Panel=require('../games/gpt-theme-park/ui/progression/research-panel.js');
const real=require('../games/gpt-theme-park/assets/progression/definitions.js');
const M=require('../games/gpt-theme-park/model.js');

const catalogue={
 fields:real.fields,
 research:{
  wheel:{title:'Wheel design',field:'rides',acquisitionFee:350},
  trim:{title:'Trim retrofit',field:'engineering',kind:'upgrade',installationCost:75,prerequisites:'research:wheel'},
  seats:{title:'Seat design',field:'rides',prerequisites:{any:['research:trim','milestone:attendance']}}
 },
 milestone:{attendance:{title:'Attendance'}}
};
const items={
 tree:{id:'tree',name:'Tree',w:1,h:1,cost:350,unlockRequirements:{all:['research:wheel','milestone:attendance']}},
 bench:{id:'bench',name:'Bench',w:1,h:1,cost:50}
};
const engine=Progression.create(items,catalogue);
const model={
 items,
 assetAvailability:(park,id)=>engine.assetStatus(park.progression,id),
 progressionPrerequisites:(park,kind,id)=>engine.prerequisiteStatus(park.progression,kind,id),
 selectResearchField:engine.selectField,blueprintAvailability:engine.blueprintAvailability,acquireBlueprint:engine.acquireBlueprint
};
const park={cash:349,progression:engine.normalize()},graph=View.create(catalogue,model);
const row=(id,work)=>graph.snapshot(park,work).rows.find(n=>n.id===id);
assert.equal(row('wheel').status,'eligible');
assert.equal(row('trim').status,'blocked');
assert.equal(row('seats').depth,2);
assert.equal(row('wheel',{activeId:'wheel'}).status,'researching');
assert(!engine.selectField(park,'wheel'));
assert(!engine.selectField(park,'scenery'));
assert(engine.selectField(park,'engineering'));
assert.equal(engine.normalize(JSON.parse(JSON.stringify(park.progression))).researchField,'engineering');
assert.equal(engine.normalize({researchField:'scenery'}).researchField,undefined);
assert.deepEqual(graph.dependencies('tree'),['research:wheel','milestone:attendance']);
assert.equal(graph.describe(items.tree.unlockRequirements),'(Wheel design and Attendance)');
assert(engine.record(park,'research','wheel'));
assert.equal(row('wheel').status,'discovered');
assert.equal(row('wheel',{acquiredBlueprints:['wheel']}).status,'acquired-blocked');
assert.equal(row('trim').status,'eligible');
assert(!model.assetAvailability(park,'tree').available);
assert(engine.record(park,'milestone','attendance'));
assert.equal(row('wheel',{acquiredBlueprints:['wheel']}).status,'available');

const live=View.create(real,M).snapshot(M.defaults());
assert.equal(live.fields.length,6);
assert.deepEqual(live.fields.filter(field=>field.available).map(field=>field.id),['rides']);
assert.deepEqual(live.rows.map(row=>row.id),['unlock_ferris_wheel']);
assert(M.selectResearchField(M.defaults(),'rides'));

function element(){
 return {children:[],dataset:{},value:'',attributes:{},hidden:false,
  append(...items){this.children.push(...items)},
  replaceChildren(...items){this.children=items},
  setAttribute(key,value){this.attributes[key]=value},
  classList:{toggle(){}},querySelectorAll(){return []},focus(){}};
}
const elements=new Map(),doc={createElement:element};
const dialog={ownerDocument:doc,open:false,showModal(){this.open=true},querySelector(id){
 if(!elements.has(id))elements.set(id,element());
 return elements.get(id);
}};
const panel=Panel.create({dialog,model,view:graph,thumbnails:{get:()=>null},
 tabs:{select(){}},getPark:()=>park,showMilestones(){},onChange(){}});
panel.open();
assert(dialog.open);
const field=dialog.querySelector('#research-field');
assert.equal(field.value,'engineering');
assert(field.children.find(option=>option.value==='scenery').disabled);
field.value='rides';field.onchange();
assert.equal(park.progression.researchField,'rides');
const tree=dialog.querySelector('#research-tree-nodes');
const wheel=tree.children[0].children[0].children.find(el=>el.dataset.researchId==='wheel');
wheel.onclick();
assert.equal(park.progression.researchField,'rides','inspecting a node changes no research target');
const detail=dialog.querySelector('#research-detail');
assert(detail.children[0].children.some(el=>el.textContent==='Blueprint acquisition $350'));
assert(detail.children[0].children.some(el=>el.textContent==='Tree · Construction $350'));
assert(detail.children[0].children.find(el=>el.textContent==='Acquire blueprint · $350').disabled);
park.cash=350;panel.refresh();const buy=detail.children[0].children.find(el=>el.textContent==='Acquire blueprint · $350');assert(!buy.disabled);buy.onclick();assert.equal(park.cash,0);assert(park.progression.acquiredBlueprints.includes('wheel'));buy.onclick();assert.equal(park.cash,0);assert(detail.children[0].children.some(el=>el.textContent==='Blueprint owned · no repeat acquisition fee.'));
const discover=dialog.querySelector('#research-discoveries-nodes');
assert.equal(discover.children[0].textContent,'No blueprints awaiting acquisition.');
// Live progress updates do not rebuild field controls.
let work={activeId:'trim',progress:'12%',capacity:'2 / 3 operational posts',output:'2.00 points / park minute'};
const livePanel=Panel.create({dialog,model,view:graph,thumbnails:{get:()=>null},tabs:{select(){}},getPark:()=>park,readWork:()=>work,showMilestones(){},onChange(){}});
livePanel.open();
const fieldCards=dialog.querySelector('#research-field-status').children;
work={...work,progress:'24%'};
livePanel.live();
assert.equal(dialog.querySelector('#research-progress-bar').value,24);
assert.equal(dialog.querySelector('#research-progress-number').textContent,'24%');
assert.equal(dialog.querySelector('#research-field-status').children,fieldCards);
console.log('Research panel: field selection, dependency tiers, all six statuses, costs and purchase transaction passed.');

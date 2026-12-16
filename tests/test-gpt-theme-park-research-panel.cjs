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
 bench:{id:'bench',name:'Bench',w:1,h:1,cost:50},
 extension:{id:'extension',name:'Trim wing',w:2,h:1,cost:90,linkedAddon:{research:'trim',parents:['bench']}}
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
assert(graph.assetHidden(park,'tree'));assert(graph.assetHidden(null,'tree'));assert(!graph.assetHidden(park,'bench'));
assert.equal(graph.label('research:wheel',park),'Unknown research');
assert.equal(graph.describe({all:['research:wheel','milestone:attendance']},park),'(Unknown research and Attendance)');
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
assert(!graph.assetHidden(park,'tree'));assert.equal(graph.label('research:wheel',park),'Wheel design');
assert.equal(row('wheel').status,'discovered');
assert.equal(row('wheel',{acquiredBlueprints:['wheel']}).status,'acquired-blocked');
assert.equal(row('trim').status,'eligible');
assert.equal(row('trim').requiresBlueprint,false);
assert.deepEqual(row('trim').addons,[{id:'extension',name:'Trim wing',cost:90,w:2,h:1,parents:['bench']}]);
assert(!model.assetAvailability(park,'tree').available);
assert(engine.record(park,'milestone','attendance'));
assert.equal(row('wheel',{acquiredBlueprints:['wheel']}).status,'available');

const live=View.create(real,M).snapshot(M.defaults());
assert.equal(live.fields.length,6);
assert.deepEqual(live.fields.filter(field=>field.available).map(field=>field.id),['rides','attractions','commercial','scenery','facilities','engineering']);
assert.deepEqual(live.rows.map(row=>row.id),["unlock_ferris_wheel","engineering_rapid_loading","unlock_kraken","unlock_abyss_drop","unlock_space_science_center","unlock_garden_restaurant","unlock_premium_restroom","unlock_grand_fountain","engineering_reinforced_machinery","engineering_precision_components","engineering_improved_service_equipment","engineering_expanded_staff_seating","engineering_premium_staff_furnishings","engineering_staff_recreation"]);
assert(live.rows.filter(row=>row.kind==='upgrade').every(row=>!row.requiresBlueprint),'all engineering upgrades and add-ons are discovery-only');
assert.equal(live.rows.find(row=>row.id==='engineering_precision_components').dependencies[0],'research:engineering_reinforced_machinery');
assert(live.rows.filter(row=>row.requiresBlueprint).every(row=>row.assets.length>0),'only public asset designs have fees');
assert(M.selectResearchField(M.defaults(),'rides'));

function element(){
 return {children:[],dataset:{},style:{},value:'',attributes:{},hidden:false,
  append(...items){this.children.push(...items)},
  replaceChildren(...items){this.children=items},
  setAttribute(key,value){this.attributes[key]=value},
  classList:{toggle(){}},querySelectorAll(){return []},focus(){}};
}
const elements=new Map(),doc={createElement:element,createElementNS:element};
const dialog={ownerDocument:doc,open:false,showModal(){this.open=true},querySelector(id){
 if(!elements.has(id)){const el=element();el.ownerDocument=doc;elements.set(id,el);}
 return elements.get(id);
}};
let activeTab=-1;
const panel=Panel.create({dialog,model,view:graph,thumbnails:{get:()=>null},
 tabs:{select(i){activeTab=i;}},getPark:()=>park,showMilestones(){},onChange(){}});
panel.open();
assert(dialog.open);assert.equal(activeTab,0,'Research overview opens first');
const field=dialog.querySelector('#research-field');
assert.equal(field.value,'engineering');
assert(field.children.find(option=>option.value==='scenery').disabled);
field.value='rides';field.onchange();
assert.equal(park.progression.researchField,'rides');
const tree=dialog.querySelector('#research-tree-nodes');
const wheel=tree.children[0].children[0].children.find(el=>el.dataset.researchId==='wheel');
wheel.onclick();assert.equal(activeTab,1,'tree card opens read-only inspection');
assert.equal(park.progression.researchField,'rides','inspecting a node changes no research target');
const detail=dialog.querySelector('#research-detail');
const overlay=dialog.querySelector('#research-detail-overlay');
assert.equal(overlay.hidden,false,'card details overlay is visible');
assert.equal(dialog.querySelector('#research-body').inert,true,'tree is inert while details open');
dialog.querySelector('#research-detail-close').onclick();
assert.equal(overlay.hidden,true,'closing details does not close research window');
assert.equal(dialog.querySelector('#research-body').inert,false,'tree interaction restored');
assert(dialog.open);wheel.onclick();
assert(!detail.children[0].children.some(el=>el.textContent?.startsWith('Blueprint acquisition')));
assert.equal(detail.dataset.state,'blueprint');
const purchaseButton=()=>detail.children[0].children.find(el=>el.className?.includes('research-acquire'));
assert.equal(purchaseButton().attributes['aria-label'],'Acquire blueprint · $350');
assert(purchaseButton().children.some(el=>el.className==='research-acquire-price'&&el.textContent==='$350'));
assert(purchaseButton().children.some(icon=>icon.children.some(use=>use.attributes.href==='#i-blueprint')));
assert(detail.children.some(el=>el.className==='research-detail-art'),'fallback blueprint art');
assert(!detail.children[0].children.some(el=>el.textContent?.includes('Construction 
assert(purchaseButton().disabled);assert.equal(activeTab,1,'purchase is available directly in tree details');
park.cash=350;panel.refresh();const buy=purchaseButton();assert(!buy.disabled);buy.onclick();assert.equal(park.cash,0);assert(park.progression.acquiredBlueprints.includes('wheel'));buy.onclick();assert.equal(park.cash,0);assert(detail.children[0].children.some(el=>el.textContent==='Blueprint owned · no repeat acquisition fee.'));
assert(!purchaseButton(),'acquired blueprint has no repeat purchase');
assert(!detail.children[0].children.some(el=>el.textContent?.includes('Construction 
assert.equal(detail.dataset.state,'owned');
assert(detail.children[0].children.some(el=>el.className?.includes('research-detail-owned')));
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

let counts=[];
const unread=Panel.createUnread({getPark:()=>park,paint:n=>counts.push(n)});
unread.refresh();unread.add('wheel');unread.add('wheel');unread.add('invalid');
assert.deepEqual(counts,[0,1]);assert.deepEqual(park.progression.unreadResearch,['wheel']);
assert.deepEqual(engine.normalize({...park.progression,unreadResearch:['wheel','wheel','invalid']}).unreadResearch,['wheel']);
unread.viewed();assert.equal(counts.at(-1),0);assert.equal(park.progression.unreadResearch,undefined);
// Exercise the notification lifecycle, fee formatting and no sound replay on clear.
const noticeElements=new Map(),body=element(),noticeRoot=element();
body.append=function(el){el.parentNode=this;};noticeRoot.parentNode=body;noticeRoot.ownerDocument={createElement:element,body};
noticeRoot.querySelector=id=>{if(!noticeElements.has(id))noticeElements.set(id,element());return noticeElements.get(id);};
let reveal=[],opened=[],timeout;
const notice=Panel.createNotice({root:noticeRoot,dialog:{open:false},getRow:id=>row(id),thumbnails:{get:()=>null},openDiscovery:id=>opened.push(id),onReveal:id=>reveal.push(id),motion:()=>false,clock:{setTimeout(fn){timeout=fn;return 1;},clearTimeout(){}}});
notice.show('wheel');notice.show('wheel');assert.deepEqual(reveal,['wheel']);assert.equal(noticeRoot.dataset.motion,'off');
assert.equal(noticeRoot.querySelector('#research-notice-fee').textContent,'$350 blueprint · one-time purchase');
noticeRoot.querySelector('#research-notice-view').onclick();assert.deepEqual(opened,['wheel']);assert(noticeRoot.hidden);
notice.clear();assert.deepEqual(reveal,['wheel']);

const secretPark={cash:1000,progression:engine.normalize()};
let previewRequests=[],secretWork={activeId:'wheel',progress:'42%'};
assert(engine.selectField(secretPark,'rides'));
const secretPanel=Panel.create({dialog,model,view:graph,thumbnails:{get:id=>{previewRequests.push(id);return null;},observe:(root,entries)=>previewRequests.push(...entries.map(e=>e.id))},tabs:{select(){}},getPark:()=>secretPark,readWork:()=>secretWork,showMilestones(){},onChange(){}});
dialog.open=false;secretPanel.open();
const flatten=n=>[n,...n.children.flatMap(flatten)];
const secretNodes=flatten(dialog.querySelector('#research-tree-nodes'));
assert(secretNodes.some(n=>n.textContent==='Unknown research'));
assert(!secretNodes.some(n=>n.textContent?.includes('Wheel design')||n.dataset.researchId==='wheel'));
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown Rides research');
assert.equal(previewRequests.length,0);
assert(engine.selectField(secretPark,'all'));
secretWork={activeId:'trim',progress:'5%'};secretPanel.live();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown research');
assert(engine.selectField(secretPark,'engineering'));secretPanel.refresh();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown Engineering & Upgrades research');
secretWork={activeId:undefined,progress:'0%'};secretPanel.live();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Awaiting research');
secretWork={activeId:'wheel',progress:'42%'};secretPanel.live();
secretPanel.openAsset('tree');assert(dialog.querySelector('#research-detail').hidden);
assert(engine.record(secretPark,'research','wheel'));secretPanel.refresh();
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.textContent==='Wheel design'));

assert(engine.selectField(park,'all'));panel.refresh();
assert.equal(field.value,'all');
assert(field.children.some(option=>option.value==='all'&&option.textContent==='All Fields — Random'));
assert(dialog.querySelector('#research-field-status').children.some(tile=>tile.className.includes('research-field-random')&&tile.attributes['aria-pressed']==='true'));

const Tree=require('../games/gpt-theme-park/ui/progression/research-tree.js');
const full=Tree.layout(graph.snapshot(park).rows),filtered=Tree.layout(graph.snapshot(park).rows,'rides');
assert.equal(full.links.length,2);assert.equal(filtered.links.length,2,'cross-field prerequisite remains visible');
assert(filtered.visible.some(r=>r.id==='trim'));
const liveTree=Tree.layout(live.rows,'rides');assert.equal(liveTree.links.length,2);assert(liveTree.links.every(l=>l.kind==='blueprint'));
assert(liveTree.visible.every(r=>r.field==='rides'));
assert(liveTree.links.every(l=>/^M [\d.]+ [\d.]+ H [\d.]+ V [\d.]+ H [\d.]+$/.test(l.d)));
const upgradeTree=Tree.layout(live.rows,'','upgrade');
assert(upgradeTree.visible.length>0);
assert(upgradeTree.visible.every(r=>r.kind==='upgrade'),'current engineering chain stays in upgrade filter');
const assetTree=Tree.layout(live.rows,'','asset');
assert(assetTree.visible.every(r=>r.kind!=='upgrade'));
const mixed=Tree.layout([{id:'a',depth:0,field:'rides',dependencies:[]},{id:'u',kind:'upgrade',depth:1,field:'engineering',dependencies:['research:a']}],'','upgrade');
assert.deepEqual(mixed.visible.map(r=>r.id),['a','u'],'cross-type prerequisites stay visible');
const kindFilter=dialog.querySelector('#research-kind-filter');
kindFilter.value='upgrade';kindFilter.onchange();
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.dataset.kind==='upgrade'));
kindFilter.value='';kindFilter.onchange();
const statusFilter=dialog.querySelector('#research-status-filter');
statusFilter.value='pending';statusFilter.onchange();
assert(!flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.dataset.researchId==='wheel'),'owned blueprint excluded from pending filter');
statusFilter.value='';statusFilter.onchange();
const pendingGraph=Tree.layout([{id:'a',depth:0,field:'rides',discovered:true,status:'available',dependencies:[]},{id:'b',depth:1,field:'rides',discovered:true,status:'discovered',dependencies:['blueprint:a']},{id:'c',depth:0,field:'rides',status:'eligible',dependencies:[]}],'','','pending');
assert.deepEqual(pendingGraph.visible.map(r=>r.id),['a','b'],'pending includes prerequisite context only');
const viewport=Tree.createViewport();
for(let i=0;i<20;i++)viewport.zoomBy(1);
assert.equal(viewport.zoom,2);
for(let i=0;i<20;i++)viewport.zoomBy(-1);
assert.equal(viewport.zoom,.5);
viewport.reset();assert.equal(viewport.zoom,1);
const layoutButton=dialog.querySelector('#research-layout');layoutButton.onclick();assert.equal(layoutButton.attributes['aria-pressed'],'true');layoutButton.onclick();assert.equal(layoutButton.attributes['aria-pressed'],'false');
// Direct discovery presentation: no blueprint button, including old purchase history.
assert(engine.record(park,'research','trim'));
park.progression.acquiredBlueprints.push('trim');
assert.equal(row('trim').status,'available');assert.equal(row('trim').acquired,false);
assert.equal(row('trim',{upgradeRequirements:{trim:'milestone:attendance'}}).status,'research-complete-blocked');
panel.refresh();panel.openDiscovery('trim');
const trimDetail=flatten(dialog.querySelector('#research-detail'));
assert(trimDetail.some(el=>el.textContent==='Research complete · no blueprint required.'));
assert(trimDetail.some(el=>el.textContent==='Trim wing · 2 × 1 tiles · Construction $90 · Compatible with Bench'));
assert(!trimDetail.some(el=>el.textContent?.startsWith('Acquire blueprint')));
assert(!trimDetail.some(el=>el.textContent?.startsWith('Blueprint acquisition')));
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(el=>el.dataset.researchId==='trim'));
assert.equal(park.cash,0);
notice.show('trim');assert.equal(noticeRoot.querySelector('#research-notice-fee').textContent,'Research complete · no blueprint required');
notice.clear();
console.log('RES-09B: unified tree, cross-field links, blueprint acquisition, filters, zoom bounds and list toggle.');
)));
assert(detail.children[0].children.find(el=>el.textContent==='Acquire blueprint · $350').disabled);assert.equal(activeTab,1,'purchase is available directly in tree details');
park.cash=350;panel.refresh();const buy=detail.children[0].children.find(el=>el.textContent==='Acquire blueprint · $350');assert(!buy.disabled);buy.onclick();assert.equal(park.cash,0);assert(park.progression.acquiredBlueprints.includes('wheel'));buy.onclick();assert.equal(park.cash,0);assert(detail.children[0].children.some(el=>el.textContent==='Blueprint owned · no repeat acquisition fee.'));
assert(!detail.children[0].children.some(el=>el.textContent?.startsWith('Acquire blueprint')),'acquired blueprint has no repeat purchase');
assert.equal(detail.dataset.state,'owned');
assert(detail.children[0].children.some(el=>el.className?.includes('research-detail-owned')));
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

let counts=[];
const unread=Panel.createUnread({getPark:()=>park,paint:n=>counts.push(n)});
unread.refresh();unread.add('wheel');unread.add('wheel');unread.add('invalid');
assert.deepEqual(counts,[0,1]);assert.deepEqual(park.progression.unreadResearch,['wheel']);
assert.deepEqual(engine.normalize({...park.progression,unreadResearch:['wheel','wheel','invalid']}).unreadResearch,['wheel']);
unread.viewed();assert.equal(counts.at(-1),0);assert.equal(park.progression.unreadResearch,undefined);
// Exercise the notification lifecycle, fee formatting and no sound replay on clear.
const noticeElements=new Map(),body=element(),noticeRoot=element();
body.append=function(el){el.parentNode=this;};noticeRoot.parentNode=body;noticeRoot.ownerDocument={createElement:element,body};
noticeRoot.querySelector=id=>{if(!noticeElements.has(id))noticeElements.set(id,element());return noticeElements.get(id);};
let reveal=[],opened=[],timeout;
const notice=Panel.createNotice({root:noticeRoot,dialog:{open:false},getRow:id=>row(id),thumbnails:{get:()=>null},openDiscovery:id=>opened.push(id),onReveal:id=>reveal.push(id),motion:()=>false,clock:{setTimeout(fn){timeout=fn;return 1;},clearTimeout(){}}});
notice.show('wheel');notice.show('wheel');assert.deepEqual(reveal,['wheel']);assert.equal(noticeRoot.dataset.motion,'off');
assert.equal(noticeRoot.querySelector('#research-notice-fee').textContent,'$350 blueprint · one-time purchase');
noticeRoot.querySelector('#research-notice-view').onclick();assert.deepEqual(opened,['wheel']);assert(noticeRoot.hidden);
notice.clear();assert.deepEqual(reveal,['wheel']);

const secretPark={cash:1000,progression:engine.normalize()};
let previewRequests=[],secretWork={activeId:'wheel',progress:'42%'};
assert(engine.selectField(secretPark,'rides'));
const secretPanel=Panel.create({dialog,model,view:graph,thumbnails:{get:id=>{previewRequests.push(id);return null;},observe:(root,entries)=>previewRequests.push(...entries.map(e=>e.id))},tabs:{select(){}},getPark:()=>secretPark,readWork:()=>secretWork,showMilestones(){},onChange(){}});
dialog.open=false;secretPanel.open();
const flatten=n=>[n,...n.children.flatMap(flatten)];
const secretNodes=flatten(dialog.querySelector('#research-tree-nodes'));
assert(secretNodes.some(n=>n.textContent==='Unknown research'));
assert(!secretNodes.some(n=>n.textContent?.includes('Wheel design')||n.dataset.researchId==='wheel'));
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown Rides research');
assert.equal(previewRequests.length,0);
assert(engine.selectField(secretPark,'all'));
secretWork={activeId:'trim',progress:'5%'};secretPanel.live();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown research');
assert(engine.selectField(secretPark,'engineering'));secretPanel.refresh();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown Engineering & Upgrades research');
secretWork={activeId:undefined,progress:'0%'};secretPanel.live();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Awaiting research');
secretWork={activeId:'wheel',progress:'42%'};secretPanel.live();
secretPanel.openAsset('tree');assert(dialog.querySelector('#research-detail').hidden);
assert(engine.record(secretPark,'research','wheel'));secretPanel.refresh();
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.textContent==='Wheel design'));

assert(engine.selectField(park,'all'));panel.refresh();
assert.equal(field.value,'all');
assert(field.children.some(option=>option.value==='all'&&option.textContent==='All Fields — Random'));
assert(dialog.querySelector('#research-field-status').children.some(tile=>tile.className.includes('research-field-random')&&tile.attributes['aria-pressed']==='true'));

const Tree=require('../games/gpt-theme-park/ui/progression/research-tree.js');
const full=Tree.layout(graph.snapshot(park).rows),filtered=Tree.layout(graph.snapshot(park).rows,'rides');
assert.equal(full.links.length,2);assert.equal(filtered.links.length,2,'cross-field prerequisite remains visible');
assert(filtered.visible.some(r=>r.id==='trim'));
const liveTree=Tree.layout(live.rows,'rides');assert.equal(liveTree.links.length,2);assert(liveTree.links.every(l=>l.kind==='blueprint'));
assert(liveTree.visible.every(r=>r.field==='rides'));
assert(liveTree.links.every(l=>/^M [\d.]+ [\d.]+ H [\d.]+ V [\d.]+ H [\d.]+$/.test(l.d)));
const upgradeTree=Tree.layout(live.rows,'','upgrade');
assert(upgradeTree.visible.length>0);
assert(upgradeTree.visible.every(r=>r.kind==='upgrade'),'current engineering chain stays in upgrade filter');
const assetTree=Tree.layout(live.rows,'','asset');
assert(assetTree.visible.every(r=>r.kind!=='upgrade'));
const mixed=Tree.layout([{id:'a',depth:0,field:'rides',dependencies:[]},{id:'u',kind:'upgrade',depth:1,field:'engineering',dependencies:['research:a']}],'','upgrade');
assert.deepEqual(mixed.visible.map(r=>r.id),['a','u'],'cross-type prerequisites stay visible');
const kindFilter=dialog.querySelector('#research-kind-filter');
kindFilter.value='upgrade';kindFilter.onchange();
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.dataset.kind==='upgrade'));
kindFilter.value='';kindFilter.onchange();
const statusFilter=dialog.querySelector('#research-status-filter');
statusFilter.value='pending';statusFilter.onchange();
assert(!flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.dataset.researchId==='wheel'),'owned blueprint excluded from pending filter');
statusFilter.value='';statusFilter.onchange();
const pendingGraph=Tree.layout([{id:'a',depth:0,field:'rides',discovered:true,status:'available',dependencies:[]},{id:'b',depth:1,field:'rides',discovered:true,status:'discovered',dependencies:['blueprint:a']},{id:'c',depth:0,field:'rides',status:'eligible',dependencies:[]}],'','','pending');
assert.deepEqual(pendingGraph.visible.map(r=>r.id),['a','b'],'pending includes prerequisite context only');
const viewport=Tree.createViewport();
for(let i=0;i<20;i++)viewport.zoomBy(1);
assert.equal(viewport.zoom,2);
for(let i=0;i<20;i++)viewport.zoomBy(-1);
assert.equal(viewport.zoom,.5);
viewport.reset();assert.equal(viewport.zoom,1);
const layoutButton=dialog.querySelector('#research-layout');layoutButton.onclick();assert.equal(layoutButton.attributes['aria-pressed'],'true');layoutButton.onclick();assert.equal(layoutButton.attributes['aria-pressed'],'false');
// Direct discovery presentation: no blueprint button, including old purchase history.
assert(engine.record(park,'research','trim'));
park.progression.acquiredBlueprints.push('trim');
assert.equal(row('trim').status,'available');assert.equal(row('trim').acquired,false);
assert.equal(row('trim',{upgradeRequirements:{trim:'milestone:attendance'}}).status,'research-complete-blocked');
panel.refresh();panel.openDiscovery('trim');
const trimDetail=flatten(dialog.querySelector('#research-detail'));
assert(trimDetail.some(el=>el.textContent==='Research complete · no blueprint required.'));
assert(trimDetail.some(el=>el.textContent==='Trim wing · 2 × 1 tiles · Construction $90 · Compatible with Bench'));
assert(!trimDetail.some(el=>el.textContent?.startsWith('Acquire blueprint')));
assert(!trimDetail.some(el=>el.textContent?.startsWith('Blueprint acquisition')));
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(el=>el.dataset.researchId==='trim'));
assert.equal(park.cash,0);
notice.show('trim');assert.equal(noticeRoot.querySelector('#research-notice-fee').textContent,'Research complete · no blueprint required');
notice.clear();
console.log('RES-09B: unified tree, cross-field links, blueprint acquisition, filters, zoom bounds and list toggle.');
)));
assert.equal(detail.dataset.state,'owned');
assert(detail.children[0].children.some(el=>el.className?.includes('research-detail-owned')));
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

let counts=[];
const unread=Panel.createUnread({getPark:()=>park,paint:n=>counts.push(n)});
unread.refresh();unread.add('wheel');unread.add('wheel');unread.add('invalid');
assert.deepEqual(counts,[0,1]);assert.deepEqual(park.progression.unreadResearch,['wheel']);
assert.deepEqual(engine.normalize({...park.progression,unreadResearch:['wheel','wheel','invalid']}).unreadResearch,['wheel']);
unread.viewed();assert.equal(counts.at(-1),0);assert.equal(park.progression.unreadResearch,undefined);
// Exercise the notification lifecycle, fee formatting and no sound replay on clear.
const noticeElements=new Map(),body=element(),noticeRoot=element();
body.append=function(el){el.parentNode=this;};noticeRoot.parentNode=body;noticeRoot.ownerDocument={createElement:element,body};
noticeRoot.querySelector=id=>{if(!noticeElements.has(id))noticeElements.set(id,element());return noticeElements.get(id);};
let reveal=[],opened=[],timeout;
const notice=Panel.createNotice({root:noticeRoot,dialog:{open:false},getRow:id=>row(id),thumbnails:{get:()=>null},openDiscovery:id=>opened.push(id),onReveal:id=>reveal.push(id),motion:()=>false,clock:{setTimeout(fn){timeout=fn;return 1;},clearTimeout(){}}});
notice.show('wheel');notice.show('wheel');assert.deepEqual(reveal,['wheel']);assert.equal(noticeRoot.dataset.motion,'off');
assert.equal(noticeRoot.querySelector('#research-notice-fee').textContent,'$350 blueprint · one-time purchase');
noticeRoot.querySelector('#research-notice-view').onclick();assert.deepEqual(opened,['wheel']);assert(noticeRoot.hidden);
notice.clear();assert.deepEqual(reveal,['wheel']);

const secretPark={cash:1000,progression:engine.normalize()};
let previewRequests=[],secretWork={activeId:'wheel',progress:'42%'};
assert(engine.selectField(secretPark,'rides'));
const secretPanel=Panel.create({dialog,model,view:graph,thumbnails:{get:id=>{previewRequests.push(id);return null;},observe:(root,entries)=>previewRequests.push(...entries.map(e=>e.id))},tabs:{select(){}},getPark:()=>secretPark,readWork:()=>secretWork,showMilestones(){},onChange(){}});
dialog.open=false;secretPanel.open();
const flatten=n=>[n,...n.children.flatMap(flatten)];
const secretNodes=flatten(dialog.querySelector('#research-tree-nodes'));
assert(secretNodes.some(n=>n.textContent==='Unknown research'));
assert(!secretNodes.some(n=>n.textContent?.includes('Wheel design')||n.dataset.researchId==='wheel'));
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown Rides research');
assert.equal(previewRequests.length,0);
assert(engine.selectField(secretPark,'all'));
secretWork={activeId:'trim',progress:'5%'};secretPanel.live();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown research');
assert(engine.selectField(secretPark,'engineering'));secretPanel.refresh();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown Engineering & Upgrades research');
secretWork={activeId:undefined,progress:'0%'};secretPanel.live();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Awaiting research');
secretWork={activeId:'wheel',progress:'42%'};secretPanel.live();
secretPanel.openAsset('tree');assert(dialog.querySelector('#research-detail').hidden);
assert(engine.record(secretPark,'research','wheel'));secretPanel.refresh();
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.textContent==='Wheel design'));

assert(engine.selectField(park,'all'));panel.refresh();
assert.equal(field.value,'all');
assert(field.children.some(option=>option.value==='all'&&option.textContent==='All Fields — Random'));
assert(dialog.querySelector('#research-field-status').children.some(tile=>tile.className.includes('research-field-random')&&tile.attributes['aria-pressed']==='true'));

const Tree=require('../games/gpt-theme-park/ui/progression/research-tree.js');
const full=Tree.layout(graph.snapshot(park).rows),filtered=Tree.layout(graph.snapshot(park).rows,'rides');
assert.equal(full.links.length,2);assert.equal(filtered.links.length,2,'cross-field prerequisite remains visible');
assert(filtered.visible.some(r=>r.id==='trim'));
const liveTree=Tree.layout(live.rows,'rides');assert.equal(liveTree.links.length,2);assert(liveTree.links.every(l=>l.kind==='blueprint'));
assert(liveTree.visible.every(r=>r.field==='rides'));
assert(liveTree.links.every(l=>/^M [\d.]+ [\d.]+ H [\d.]+ V [\d.]+ H [\d.]+$/.test(l.d)));
const upgradeTree=Tree.layout(live.rows,'','upgrade');
assert(upgradeTree.visible.length>0);
assert(upgradeTree.visible.every(r=>r.kind==='upgrade'),'current engineering chain stays in upgrade filter');
const assetTree=Tree.layout(live.rows,'','asset');
assert(assetTree.visible.every(r=>r.kind!=='upgrade'));
const mixed=Tree.layout([{id:'a',depth:0,field:'rides',dependencies:[]},{id:'u',kind:'upgrade',depth:1,field:'engineering',dependencies:['research:a']}],'','upgrade');
assert.deepEqual(mixed.visible.map(r=>r.id),['a','u'],'cross-type prerequisites stay visible');
const kindFilter=dialog.querySelector('#research-kind-filter');
kindFilter.value='upgrade';kindFilter.onchange();
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.dataset.kind==='upgrade'));
kindFilter.value='';kindFilter.onchange();
const statusFilter=dialog.querySelector('#research-status-filter');
statusFilter.value='pending';statusFilter.onchange();
assert(!flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.dataset.researchId==='wheel'),'owned blueprint excluded from pending filter');
statusFilter.value='';statusFilter.onchange();
const pendingGraph=Tree.layout([{id:'a',depth:0,field:'rides',discovered:true,status:'available',dependencies:[]},{id:'b',depth:1,field:'rides',discovered:true,status:'discovered',dependencies:['blueprint:a']},{id:'c',depth:0,field:'rides',status:'eligible',dependencies:[]}],'','','pending');
assert.deepEqual(pendingGraph.visible.map(r=>r.id),['a','b'],'pending includes prerequisite context only');
const viewport=Tree.createViewport();
for(let i=0;i<20;i++)viewport.zoomBy(1);
assert.equal(viewport.zoom,2);
for(let i=0;i<20;i++)viewport.zoomBy(-1);
assert.equal(viewport.zoom,.5);
viewport.reset();assert.equal(viewport.zoom,1);
const layoutButton=dialog.querySelector('#research-layout');layoutButton.onclick();assert.equal(layoutButton.attributes['aria-pressed'],'true');layoutButton.onclick();assert.equal(layoutButton.attributes['aria-pressed'],'false');
// Direct discovery presentation: no blueprint button, including old purchase history.
assert(engine.record(park,'research','trim'));
park.progression.acquiredBlueprints.push('trim');
assert.equal(row('trim').status,'available');assert.equal(row('trim').acquired,false);
assert.equal(row('trim',{upgradeRequirements:{trim:'milestone:attendance'}}).status,'research-complete-blocked');
panel.refresh();panel.openDiscovery('trim');
const trimDetail=flatten(dialog.querySelector('#research-detail'));
assert(trimDetail.some(el=>el.textContent==='Research complete · no blueprint required.'));
assert(trimDetail.some(el=>el.textContent==='Trim wing · 2 × 1 tiles · Construction $90 · Compatible with Bench'));
assert(!trimDetail.some(el=>el.textContent?.startsWith('Acquire blueprint')));
assert(!trimDetail.some(el=>el.textContent?.startsWith('Blueprint acquisition')));
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(el=>el.dataset.researchId==='trim'));
assert.equal(park.cash,0);
notice.show('trim');assert.equal(noticeRoot.querySelector('#research-notice-fee').textContent,'Research complete · no blueprint required');
notice.clear();
console.log('RES-09B: unified tree, cross-field links, blueprint acquisition, filters, zoom bounds and list toggle.');
)));
assert(detail.children[0].children.find(el=>el.textContent==='Acquire blueprint · $350').disabled);assert.equal(activeTab,1,'purchase is available directly in tree details');
park.cash=350;panel.refresh();const buy=detail.children[0].children.find(el=>el.textContent==='Acquire blueprint · $350');assert(!buy.disabled);buy.onclick();assert.equal(park.cash,0);assert(park.progression.acquiredBlueprints.includes('wheel'));buy.onclick();assert.equal(park.cash,0);assert(detail.children[0].children.some(el=>el.textContent==='Blueprint owned · no repeat acquisition fee.'));
assert(!detail.children[0].children.some(el=>el.textContent?.startsWith('Acquire blueprint')),'acquired blueprint has no repeat purchase');
assert.equal(detail.dataset.state,'owned');
assert(detail.children[0].children.some(el=>el.className?.includes('research-detail-owned')));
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

let counts=[];
const unread=Panel.createUnread({getPark:()=>park,paint:n=>counts.push(n)});
unread.refresh();unread.add('wheel');unread.add('wheel');unread.add('invalid');
assert.deepEqual(counts,[0,1]);assert.deepEqual(park.progression.unreadResearch,['wheel']);
assert.deepEqual(engine.normalize({...park.progression,unreadResearch:['wheel','wheel','invalid']}).unreadResearch,['wheel']);
unread.viewed();assert.equal(counts.at(-1),0);assert.equal(park.progression.unreadResearch,undefined);
// Exercise the notification lifecycle, fee formatting and no sound replay on clear.
const noticeElements=new Map(),body=element(),noticeRoot=element();
body.append=function(el){el.parentNode=this;};noticeRoot.parentNode=body;noticeRoot.ownerDocument={createElement:element,body};
noticeRoot.querySelector=id=>{if(!noticeElements.has(id))noticeElements.set(id,element());return noticeElements.get(id);};
let reveal=[],opened=[],timeout;
const notice=Panel.createNotice({root:noticeRoot,dialog:{open:false},getRow:id=>row(id),thumbnails:{get:()=>null},openDiscovery:id=>opened.push(id),onReveal:id=>reveal.push(id),motion:()=>false,clock:{setTimeout(fn){timeout=fn;return 1;},clearTimeout(){}}});
notice.show('wheel');notice.show('wheel');assert.deepEqual(reveal,['wheel']);assert.equal(noticeRoot.dataset.motion,'off');
assert.equal(noticeRoot.querySelector('#research-notice-fee').textContent,'$350 blueprint · one-time purchase');
noticeRoot.querySelector('#research-notice-view').onclick();assert.deepEqual(opened,['wheel']);assert(noticeRoot.hidden);
notice.clear();assert.deepEqual(reveal,['wheel']);

const secretPark={cash:1000,progression:engine.normalize()};
let previewRequests=[],secretWork={activeId:'wheel',progress:'42%'};
assert(engine.selectField(secretPark,'rides'));
const secretPanel=Panel.create({dialog,model,view:graph,thumbnails:{get:id=>{previewRequests.push(id);return null;},observe:(root,entries)=>previewRequests.push(...entries.map(e=>e.id))},tabs:{select(){}},getPark:()=>secretPark,readWork:()=>secretWork,showMilestones(){},onChange(){}});
dialog.open=false;secretPanel.open();
const flatten=n=>[n,...n.children.flatMap(flatten)];
const secretNodes=flatten(dialog.querySelector('#research-tree-nodes'));
assert(secretNodes.some(n=>n.textContent==='Unknown research'));
assert(!secretNodes.some(n=>n.textContent?.includes('Wheel design')||n.dataset.researchId==='wheel'));
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown Rides research');
assert.equal(previewRequests.length,0);
assert(engine.selectField(secretPark,'all'));
secretWork={activeId:'trim',progress:'5%'};secretPanel.live();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown research');
assert(engine.selectField(secretPark,'engineering'));secretPanel.refresh();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Unknown Engineering & Upgrades research');
secretWork={activeId:undefined,progress:'0%'};secretPanel.live();
assert.equal(dialog.querySelector('#research-current-title').textContent,'Awaiting research');
secretWork={activeId:'wheel',progress:'42%'};secretPanel.live();
secretPanel.openAsset('tree');assert(dialog.querySelector('#research-detail').hidden);
assert(engine.record(secretPark,'research','wheel'));secretPanel.refresh();
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.textContent==='Wheel design'));

assert(engine.selectField(park,'all'));panel.refresh();
assert.equal(field.value,'all');
assert(field.children.some(option=>option.value==='all'&&option.textContent==='All Fields — Random'));
assert(dialog.querySelector('#research-field-status').children.some(tile=>tile.className.includes('research-field-random')&&tile.attributes['aria-pressed']==='true'));

const Tree=require('../games/gpt-theme-park/ui/progression/research-tree.js');
const full=Tree.layout(graph.snapshot(park).rows),filtered=Tree.layout(graph.snapshot(park).rows,'rides');
assert.equal(full.links.length,2);assert.equal(filtered.links.length,2,'cross-field prerequisite remains visible');
assert(filtered.visible.some(r=>r.id==='trim'));
const liveTree=Tree.layout(live.rows,'rides');assert.equal(liveTree.links.length,2);assert(liveTree.links.every(l=>l.kind==='blueprint'));
assert(liveTree.visible.every(r=>r.field==='rides'));
assert(liveTree.links.every(l=>/^M [\d.]+ [\d.]+ H [\d.]+ V [\d.]+ H [\d.]+$/.test(l.d)));
const upgradeTree=Tree.layout(live.rows,'','upgrade');
assert(upgradeTree.visible.length>0);
assert(upgradeTree.visible.every(r=>r.kind==='upgrade'),'current engineering chain stays in upgrade filter');
const assetTree=Tree.layout(live.rows,'','asset');
assert(assetTree.visible.every(r=>r.kind!=='upgrade'));
const mixed=Tree.layout([{id:'a',depth:0,field:'rides',dependencies:[]},{id:'u',kind:'upgrade',depth:1,field:'engineering',dependencies:['research:a']}],'','upgrade');
assert.deepEqual(mixed.visible.map(r=>r.id),['a','u'],'cross-type prerequisites stay visible');
const kindFilter=dialog.querySelector('#research-kind-filter');
kindFilter.value='upgrade';kindFilter.onchange();
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.dataset.kind==='upgrade'));
kindFilter.value='';kindFilter.onchange();
const statusFilter=dialog.querySelector('#research-status-filter');
statusFilter.value='pending';statusFilter.onchange();
assert(!flatten(dialog.querySelector('#research-tree-nodes')).some(n=>n.dataset.researchId==='wheel'),'owned blueprint excluded from pending filter');
statusFilter.value='';statusFilter.onchange();
const pendingGraph=Tree.layout([{id:'a',depth:0,field:'rides',discovered:true,status:'available',dependencies:[]},{id:'b',depth:1,field:'rides',discovered:true,status:'discovered',dependencies:['blueprint:a']},{id:'c',depth:0,field:'rides',status:'eligible',dependencies:[]}],'','','pending');
assert.deepEqual(pendingGraph.visible.map(r=>r.id),['a','b'],'pending includes prerequisite context only');
const viewport=Tree.createViewport();
for(let i=0;i<20;i++)viewport.zoomBy(1);
assert.equal(viewport.zoom,2);
for(let i=0;i<20;i++)viewport.zoomBy(-1);
assert.equal(viewport.zoom,.5);
viewport.reset();assert.equal(viewport.zoom,1);
const layoutButton=dialog.querySelector('#research-layout');layoutButton.onclick();assert.equal(layoutButton.attributes['aria-pressed'],'true');layoutButton.onclick();assert.equal(layoutButton.attributes['aria-pressed'],'false');
// Direct discovery presentation: no blueprint button, including old purchase history.
assert(engine.record(park,'research','trim'));
park.progression.acquiredBlueprints.push('trim');
assert.equal(row('trim').status,'available');assert.equal(row('trim').acquired,false);
assert.equal(row('trim',{upgradeRequirements:{trim:'milestone:attendance'}}).status,'research-complete-blocked');
panel.refresh();panel.openDiscovery('trim');
const trimDetail=flatten(dialog.querySelector('#research-detail'));
assert(trimDetail.some(el=>el.textContent==='Research complete · no blueprint required.'));
assert(trimDetail.some(el=>el.textContent==='Trim wing · 2 × 1 tiles · Construction $90 · Compatible with Bench'));
assert(!trimDetail.some(el=>el.textContent?.startsWith('Acquire blueprint')));
assert(!trimDetail.some(el=>el.textContent?.startsWith('Blueprint acquisition')));
assert(flatten(dialog.querySelector('#research-tree-nodes')).some(el=>el.dataset.researchId==='trim'));
assert.equal(park.cash,0);
notice.show('trim');assert.equal(noticeRoot.querySelector('#research-notice-fee').textContent,'Research complete · no blueprint required');
notice.clear();
console.log('RES-09B: unified tree, cross-field links, blueprint acquisition, filters, zoom bounds and list toggle.');

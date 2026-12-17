'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const G=require('../games/gpt-theme-park/ui/guide/park-guide.js');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const html=read('index.html'),app=read('app.js'),sw=read('park-sw.js');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const data=G.content(M,V);
assert.deepEqual(M.buildingTags('restroom').slice(0,3),['Facility','Hygiene','Toilet']);
assert.deepEqual(M.buildingTags('bin'),['Facility','Waste','Waste disposal']);
assert(M.buildingTags('staff_lounge').includes('Facility'));
assert(M.buildingTags('staff_lounge_legacy').includes('Facility'));
assert(M.buildingTags('mini_roundabout').includes('Children'));
assert(M.buildingTags('mini_roundabout').includes('Ride'));
assert(M.buildingTags('coaster').includes('Thrill'));
assert(M.buildingTags('bench').includes('Rest'));
assert.equal(M.items.restroom.cat,'shops');assert.equal(M.items.bin.cat,'scenery');
assert.equal(data.tags.length,M.buildingTagGuide().length);
const tags=new Map(data.tags.map(tag=>[tag.id,tag]));
assert(!tags.has('flat-ride'));
for(const id of Object.keys(M.items))assert(!M.buildingTagIds(id).includes('flat-ride'),id);
for(const id of ['ferris_wheel','ferris_wheel_legacy','carousel','mini_roundabout']){
 assert(M.buildingTags(id).includes('Gentle'),id);
 assert(M.buildingTags(id).includes('Family'),id);
}
assert(M.buildingTags('coaster').includes('Coaster'));
assert(M.buildingTags('splash').includes('Water ride'));
for(const c of Object.values(M.catalogue))for(const id of c.ids)for(const tag of M.buildingTagIds(id)){
 assert(tags.has(tag));assert(tags.get(tag).description);assert(tags.get(tag).examples.includes(M.items[id].name));
}
assert(tags.get('hygiene').examples.includes(M.items.restroom.name));
assert(!tags.get('shop').examples.includes(M.items.restroom.name));
assert.equal(tags.get('scenic').examples.length,0);
assert(tags.get('drinks').examples.includes(M.items.lemonade.name));
for(const id of ['sweet','clothing','photoshops','premium_luxury'])assert(tags.has(id));
assert.equal(data.thoughts.filter(t=>!t.id.startsWith('memory-')).length,Object.values(V.thoughts).filter(t=>t.overhead).length);
assert(data.thoughts.some(t=>t.id==='memory-rest'));assert(!data.thoughts.some(t=>t.id==='queue'));
assert.equal(data.buildings.length,Object.keys(M.catalogue).length);
for(const category of data.buildings){assert(category.examples.length);assert(category.description.length>20)}
for(const [prefix,keys] of [['settings',['graphics','motion','audio']],['guide',['thoughts','buildings','tags','mechanics','controls','assets']]]){
 for(const key of keys){assert(html.includes('id="'+prefix+'-tab-'+key+'"'));assert(html.includes('id="'+prefix+'-panel-'+key+'"'))}
}
const buttons=Array.from({length:3},(_,i)=>({attrs:{'aria-controls':'p'+i},events:{},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this.events[k]=fn},focus(){this.focused=true}}));
const panels=buttons.map(()=>({hidden:false})),bar={events:{},querySelectorAll:()=>buttons,addEventListener(k,fn){this.events[k]=fn}};
const root={querySelector:s=>s==='[role="tablist"]'?bar:panels[Number(s.slice(2))]};
G.tabs(root);assert.equal(buttons[0].attrs['aria-selected'],'true');assert(panels[1].hidden);
buttons[1].events.click();assert(!panels[1].hidden&&panels[0].hidden);
bar.events.keydown({target:buttons[1],key:'ArrowRight',preventDefault(){}});assert(!panels[2].hidden&&buttons[2].focused);
bar.events.keydown({target:buttons[2],key:'Home',preventDefault(){}});assert(!panels[0].hidden&&buttons[0].focused);
assert(app.includes(" $('pause-settings').onclick=openSettings"));assert(app.includes(" $('park-guide-button').onclick=openGuide"));
const toolbar=html.match(/<div class="actions">([\s\S]*?)<\/div>/)?.[1];assert(toolbar&&/id="park-guide-button"[^>]*aria-label="Park guide"[^>]*aria-controls="guide-dialog"/.test(toolbar));assert(toolbar.includes('href="#i-book-open"'));assert.equal((html.match(/<symbol id="i-book-open"/g)||[]).length,1);assert(/<button id="title-guide"[^>]*>\s*<svg[^>]*>\s*<use href="#i-book-open"\/>/.test(html));assert(!html.includes('id="pause-guide"'));assert(!app.includes("$('pause-guide')"));assert(/const paused=[^;]*guideDialog\.open[^;]*leaveDialog\.open/.test(app));assert(read('persistence/map-dialogs.js').includes("if(saveAndLeave){menuDialog.close();showTitle()}"));
const guideScript=html.match(/src="(ui\/guide\/park-guide\.js\?v=\d+)"/)?.[1];assert(guideScript&&sw.includes("'"+guideScript+"'"));
console.log('Guide registry, tabs, keyboard and pause/save wiring passed.');

assert(tags.get('attraction').examples.includes(M.items.carnival_water_blaster.name));
assert(tags.get('carnival-game').examples.includes(M.items.carnival_water_blaster.name));
for(const [id,asset] of [['shows','open_air_stage'],['exhibitions','space_science_center'],['experiences','hedge_maze'],['sports','tennis_court']])assert(tags.get(id).examples.includes(M.items[asset].name));
assert.equal(tags.get('events').examples.length,0);

for(const id of ['lighting','water','fences','structures','theming'])assert(tags.has(id));
assert.deepEqual(M.buildingTags('lantern').slice(0,2),['Scenery','Lighting']);
assert.deepEqual(M.buildingTags('fountain').slice(0,2),['Scenery','Water']);
assert.deepEqual(M.buildingTags('garden_gazebo').slice(0,4),['Scenery','Structures','Seating','Shelter']);
assert(tags.get('fences').examples.length===0&&tags.get('theming').examples.length===0);

assert(app.includes(" $('title-guide').onclick=openGuide"));
assert(html.includes('id="title-guide"'));
assert(app.includes("ParkAssetCodex.render($('guide-assets'),M,document,sceneryThumbs"));

const visitorCards=data.subcategories.thoughts.flatMap(group=>group.entries??[]),allCards=[...data.mechanics,...visitorCards];
const mechanics=new Map(allCards.map(card=>[card.title,card.description]));
assert.equal(mechanics.size,allCards.length,'unique mechanics headings across guide topics');
assert(!data.mechanics.some(c=>['Queues & patience','Walking & scenery','Arrivals & departures','Thought bubbles'].includes(c.title)));
for(const title of ['Queues & patience','Ride loading & dispatch','Walking & scenery','Breakdowns & repairs','Staff recruitment & rest','Park research','Discoveries & blueprints','Ride upgrades & retrofits','Milestones & unlocks','Calendar & lighting','Visitor & staff POV','Thought bubbles']){
 assert(mechanics.has(title),title);assert(mechanics.get(title).length>50,title);
}
assert.match(mechanics.get('Queues & patience'),/simulation seconds/);
assert.match(mechanics.get('Breakdowns & repairs'),/mechanic.*automatically/);
assert.match(mechanics.get('Discoveries & blueprints'),/once per park/);
assert.match(mechanics.get('Ride upgrades & retrofits'),/Rapid loading controls.*20%/);
assert.match(mechanics.get('Calendar & lighting'),/Sunny and Light rain/);
assert.match(mechanics.get('Thought bubbles'),/3 real-time seconds/);
console.log('Current mechanics coverage, unique guide cards and offline script alignment passed.');

const Research=require('../games/gpt-theme-park/assets/progression/research.js');
const Upgrade=require('../games/gpt-theme-park/assets/progression/upgrades.js').rapid_loading;
const retrofit=mechanics.get('Ride upgrades & retrofits');
assert(retrofit.includes('$'+Upgrade.installation.cost));
assert(retrofit.includes(Upgrade.installation.duration+' park minutes'));
assert(Research.technologies[Upgrade.research]);assert.match(retrofit,/do not require a separate blueprint fee/);
assert(retrofit.includes(Math.round((Upgrade.effects.stats.boardingSpeedMultiplier-1)*100)+'%'));
assert.equal(M.items.research_centre.researchPosts,3);
assert(mechanics.get('Park research').includes(M.items.research_centre.researchPosts+' lab posts'));
assert.equal(M.items.carnival_water_blaster.capabilities.access,'plazaFrontage');
assert.equal(M.items.carnival_water_blaster.carnival.capacity,4);
assert.match(mechanics.get('Carnival games'),/plaza frontage/);
assert.match(mechanics.get('Walking & scenery'),/does not reduce boredom itself/);
assert.match(mechanics.get('Breakdowns & repairs'),/refunded/);
assert(mechanics.has('Indoor services')&&mechanics.has('Closing & reopening')&&mechanics.has('Park clock & speed'));
assert(!M.staffRoles.scientist.description.includes('future update'));
console.log('Mechanics cross-check against live research, retrofit, staff and attraction definitions passed.');

const VG=require('../games/gpt-theme-park/ui/guide/visitor-guide.js'),B=require('../games/gpt-theme-park/simulation/visitors/behaviour-settings.js'),U=require('../games/gpt-theme-park/simulation/visitors/urgency.js'),Q=require('../games/gpt-theme-park/simulation/visitors/queue-patience.js');
const sections=data.subcategories.thoughts;
assert.deepEqual(sections.map(s=>s.id),['behaviour','needs','age','queues','memories','visits','icons']);
assert.equal(sections.at(-1).mountId,'guide-thoughts');
assert(!data.mechanics.some(c=>c.description.includes('prioritize essential services and rest')));
for(const title of ['Rain & umbrellas','Rubbish & bins','Takeaway food & seating','Cleanliness','Security waiting','Boredom by age','Closing the park','Inspecting a visitor','Attractions beyond rides'])assert(visitorCards.some(c=>c.title===title),title);
assert.match(mechanics.get('Rain & umbrellas'),/20%.*10 simulation seconds/);
assert.match(mechanics.get('Choosing a destination'),/straight-line distance.*no fixed search radius/i);
assert.match(mechanics.get('Arrival baselines'),/patience .* simulation seconds/);
const graphs=VG.graphs();
assert.equal(Object.keys(graphs).length,13);
for(const chart of Object.values(graphs)){assert(chart.title&&chart.description&&chart.x.length>1);for(const series of chart.series){assert.equal(series.values.length,chart.x.length);assert(series.values.every(n=>Number.isFinite(n)&&n>=(chart.yMin??0)&&n<=chart.yMax))}}
assert.equal(graphs.urgency.series[0].values[graphs.urgency.x.indexOf(60)],U.chance({hunger:60},'hunger')*100);
assert(Math.abs(graphs.preferences.series[0].values[2]-B.ageProfiles[2].thrill*100)<1e-9);
assert.equal(graphs.queue.series[0].values.at(-1),Q.probability(3,1)*100);
assert.equal(graphs.duration.series[2].values.at(-1),B.ageProfiles[2].outing+B.visit.plannedExtension);
assert(html.includes('>Visitors</button>'));
for(const name of ['ui/guide/guide-charts.js','ui/guide/visitor-guide.js','ui/guide/guide.css']){const url=html.match(new RegExp(name.replaceAll('.','\\.')+'\\?v=\\d+'))?.[0];assert(url&&sw.includes("'"+url+"'"),name)}
// Minimal DOM supports arbitrary groups and reuses externally owned content mounts.
class Node{
 constructor(tag,doc){this.tagName=tag;this.ownerDocument=doc;this.children=[];this.attrs={};this.events={};this.style={};this.id='';this.hidden=false}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]}
 append(...nodes){for(const node of nodes){if(node.parent){const i=node.parent.children.indexOf(node);if(i>=0)node.parent.children.splice(i,1)}node.parent=this;this.children.push(node)}}
 replaceChildren(...nodes){for(const node of this.children)node.parent=null;this.children=[];this.append(...nodes)}
 matches(s){return s.startsWith('#')?this.id===s.slice(1):s==='[role="tablist"]'?this.attrs.role==='tablist':s==='[role="tab"]'?this.attrs.role==='tab':this.tagName===s}
 querySelectorAll(s){return this.children.flatMap(n=>[...(n.matches(s)?[n]:[]),...n.querySelectorAll(s)])}
 querySelector(s){return this.querySelectorAll(s)[0]??null}
 addEventListener(k,v){this.events[k]=v}
 focus(){this.focused=true}
}
const doc={createElement:t=>new Node(t,doc),createElementNS:(_ns,t)=>new Node(t,doc)};
const panel=doc.createElement('section');panel.id='guide-panel-future';const existing=doc.createElement('div');existing.id='guide-assets';panel.append(existing);
const selected=G.mountSubcategories(panel,[{id:'one',label:'One',entries:[{title:'Test'}],charts:[graphs.urgency]},{id:'two',label:'Two',mountId:'guide-assets'}],(list,entries)=>{for(const e of entries){const item=doc.createElement('article');item.textContent=e.title;list.append(item)}},doc);
const topicButtons=panel.querySelectorAll('[role="tab"]');
assert.equal(topicButtons.length,2);assert.equal(topicButtons[0].getAttribute('aria-selected'),'true');
assert.equal(panel.querySelector('svg').getAttribute('role'),'img');
assert(panel.querySelector('table'));
selected.select(1,true);assert.equal(topicButtons[1].getAttribute('aria-selected'),'true');assert(topicButtons[1].focused);
assert.equal(panel.querySelector('#guide-assets'),existing);
assert(panel.querySelector('#guide-panel-future-topic-one').hidden);
assert(!panel.querySelector('#guide-panel-future-topic-two').hidden);
console.log('Visitor guide topics, graph balance parity, accessible nested tabs, reusable existing mounts and precache passed.');

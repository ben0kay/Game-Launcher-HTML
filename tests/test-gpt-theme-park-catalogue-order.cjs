'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),css=fs.readFileSync(path.join(dir,'ui/styles/navy.css'),'utf8');
const panel=html.match(/<section id="category-panel"[^>]*>[\s\S]*?<\/section>/)?.[0];assert(panel);
assert(panel.indexOf('id="catalogue"')>=0);
assert(panel.indexOf('id="catalogue"')<panel.indexOf('id="scenery-tabs"'));
assert(html.indexOf(panel)<html.indexOf('<nav class="bottom-tools"'));
assert.match(css,/\.scenery-tabs\{display:flex;gap:4px;margin:6px 0 0;/);
assert.match(css,/\.scenery-tabs\[hidden\]\{display:none!important\}/);
console.log('Grouped build catalogue: assets above subcategory tabs and main toolbar, with hidden tabs for ungrouped categories.');

const M=require(path.join(dir,'model.js'));
const groups=M.catalogue.rides.groups;
assert.deepEqual(groups.map(g=>g.key),['scenic','thrill','gentle','children']);
assert.deepEqual(groups.map(g=>g.ids),[[],['coaster','splash','kraken'],['carousel','ferris_wheel'],['mini_roundabout']]);
assert.equal(M.catalogue.rides.defaultGroup,'gentle');
assert.deepEqual(M.catalogue.rides.ids,groups.flatMap(g=>g.ids));
assert.equal(new Set(M.catalogue.rides.ids).size,6);
assert(!M.catalogue.play);assert(!html.includes('data-cat="play"'));
assert.equal(M.items.mini_roundabout.cat,'play');assert(M.items.mini_roundabout.ride.walkUp);
for(const g of groups){assert(html.includes('id="'+g.symbol+'"'));for(const id of g.ids){assert(M.items[id].ride);assert(M.canFavorite(id))}}
const app=fs.readFileSync(path.join(dir,'app.js'),'utf8');
const source=app.slice(app.indexOf(' const sceneryThumbs='),app.indexOf(' function setCategory('));
const harness=new Function('M',`
 let category='rides';const nodes={};function node(tag){return {tag,children:[],dataset:{},attrs:{},addEventListener(k,f){this[k]=f},setAttribute(k,v){this.attrs[k]=v},append(...v){this.children.push(...v)},replaceChildren(){this.children=[]},focus(){}}}
 const $=id=>nodes[id]??(nodes[id]=node('div')),document={createElement:node,createElementNS:(_ns,t)=>node(t)};
 const state=M.defaults(),researchView={},ParkLockedCards={create:()=>({hide(){},decorate(_row,art){return art}})},ParkAssetThumbnails={create:()=>({get:()=>null})},S={},store={getItem:()=>null},choose=()=>{},toast=()=>{},clearTool=()=>{},updateGhost=()=>{},syncViewport=()=>{},invalidate=()=>{};
 ${source}
 return {open(key){category=key;renderCategory()},tab(i){$('scenery-tabs').children[i].click()},ids:()=>$('catalogue').children.map(c=>c.children[0]?.dataset.build).filter(Boolean),cards:()=>$('catalogue').children,note:()=>$('category-note').textContent,active:()=>$('scenery-tabs').children.find(c=>c.attrs['aria-pressed']==='true')?.children[1].textContent};
`);
const h=harness(M);h.open('rides');assert.deepEqual(h.ids(),['carousel','ferris_wheel']);assert.equal(h.active(),'Gentle');
h.tab(0);assert.deepEqual(h.ids(),[]);assert.match(h.note(),/future update/);h.tab(1);assert.deepEqual(h.ids(),['coaster','splash','kraken']);
h.open('scenery');h.tab(1);assert.equal(h.active(),'Flowers');h.open('rides');assert.equal(h.active(),'Thrill');h.tab(3);assert.deepEqual(h.ids(),['mini_roundabout']);h.open('scenery');assert.equal(h.active(),'Flowers');
console.log('Ride groups, empty Scenic state, children, favorite IDs and independent selection passed.');

const facilities=M.catalogue.facilities,facilityGroups=facilities.groups;
assert.deepEqual(facilityGroups.map(g=>g.key),['staff','hygiene','medical','waste','utilities','security']);
assert.deepEqual(facilityGroups.map(g=>g.ids),[['recruitment','staff_lounge','research_centre','staff_canteen','staff_restroom','maintenance_depot'],['restroom'],[],['bin'],[],[]]);
assert.deepEqual(facilityGroups.map(g=>g.future),[['Information booth'],['Showers'],['First aid stall','Medical building'],['Recycling building'],['Power','Water'],['CCTV station','Security cameras']]);
assert(!M.catalogue.staff);assert(!html.includes('data-cat="staff"'));assert(html.includes('data-cat="facilities"'));
assert(!M.catalogue.shops.ids.includes('restroom'));assert(!M.catalogue.scenery.ids.includes('bin'));
assert.equal(M.items.restroom.cat,'shops');assert.equal(M.items.bin.cat,'scenery');assert.equal(M.items.recruitment.cat,'staff');
for(const id of facilities.ids)assert(M.canFavorite(id));
for(const g of facilityGroups){assert(html.includes('id="'+g.symbol+'"'));for(const name of g.future){assert(!M.items[name]);assert(!M.canFavorite(name))}}
h.open('facilities');assert.equal(h.active(),'Staff');assert.deepEqual(h.ids(),['recruitment','staff_lounge','research_centre','staff_canteen','staff_restroom','maintenance_depot']);assert.equal(h.cards().length,facilityGroups[0].ids.length+facilityGroups[0].future.length);
for(let i=0;i<facilityGroups.length;i++){const g=facilityGroups[i];h.tab(i);assert.deepEqual(h.ids(),g.ids);const placeholders=h.cards().slice(g.ids.length);assert.equal(placeholders.length,g.future.length);for(let j=0;j<placeholders.length;j++){const p=placeholders[j];assert(p.disabled);assert.equal(p.children[1].children[0].textContent,g.future[j]);assert.equal(p.children[1].children[1].textContent,'Coming later');assert(!p.dataset.build);assert(!p.click);assert.equal(p.children[0].children[0].attrs.href,'#i-planned')}}
h.open('rides');assert.equal(h.active(),'Children');h.open('facilities');assert.equal(h.active(),'Security');
console.log('Facilities grouping, existing IDs, reusable disabled placeholders, favorites and group memory passed.');

const shopGroups=M.catalogue.shops.groups;
assert.deepEqual(shopGroups.map(g=>g.key),['food','drink','sweet','clothing','gifts','photoshops','premium_luxury']);
assert.deepEqual(shopGroups.map(g=>g.ids),[['burger','restaurant'],['lemonade'],[],[],['balloon_shop'],[],[]]);
assert.equal(M.catalogue.shops.defaultGroup,'food');
assert.deepEqual(M.catalogue.shops.ids,shopGroups.flatMap(g=>g.ids));
for(const g of shopGroups){assert(html.includes('id="'+g.symbol+'"'));for(const id of g.ids){assert.equal(M.items[id].cat,'shops');assert(M.items[id].service);assert(M.canFavorite(id))}}
h.open('shops');assert.equal(h.active(),'Food');assert.deepEqual(h.ids(),['burger','restaurant']);
for(let i=0;i<shopGroups.length;i++){const g=shopGroups[i];h.tab(i);assert.deepEqual(h.ids(),g.ids);if(!g.ids.length){assert.match(h.note(),/future update/);assert.equal(h.cards()[0].className,'favorites-empty')}}
h.tab(4);h.open('facilities');assert.equal(h.active(),'Security');h.open('shops');assert.equal(h.active(),'Gifts');assert.deepEqual(h.ids(),['balloon_shop']);
console.log('Shop groups, empty future categories, stable IDs, favorites and selection memory passed.');

const attractionGroups=M.catalogue.attractions.groups;
assert.deepEqual(attractionGroups.map(g=>g.key),['carnival','shows','exhibitions','experiences','events','sports']);
assert.deepEqual(attractionGroups.map(g=>g.ids),[['carnival_water_blaster'],[],[],[],[],[]]);
assert.deepEqual(attractionGroups.map(g=>g.future||[]),[[],['Theatre','Magic show','Musical'],['Museum','Science centre','Aquarium'],['Hedge maze','Gardens'],['Parade','Fireworks'],['Crazy golf','Rock climbing','Bowling']]);
assert.equal(M.catalogue.attractions.defaultGroup,'carnival');
assert(!M.catalogue.carnival);assert(!html.includes('data-cat="carnival"'));assert(html.includes('data-cat="attractions"'));
assert.equal(M.items.carnival_water_blaster.cat,'carnival');assert(M.items.carnival_water_blaster.carnival);assert(M.canFavorite('carnival_water_blaster'));
for(const g of attractionGroups){assert(html.includes('id="'+g.symbol+'"'));for(const name of g.future||[]){assert(!M.items[name]);assert(!M.canFavorite(name))}}
h.open('attractions');assert.equal(h.active(),'Carnival');assert.deepEqual(h.ids(),['carnival_water_blaster']);
for(let i=1;i<attractionGroups.length;i++){const g=attractionGroups[i];h.tab(i);assert.deepEqual(h.ids(),[]);assert.equal(h.cards().length,g.future.length);for(let j=0;j<g.future.length;j++){const p=h.cards()[j];assert(p.disabled);assert(!p.dataset.build);assert(!p.click);assert.equal(p.children[1].children[0].textContent,g.future[j]);assert.equal(p.children[1].children[1].textContent,'Coming later');assert.equal(p.children[0].children[0].attrs.href,'#i-planned')}}
h.open('shops');assert.equal(h.active(),'Gifts');h.open('attractions');assert.equal(h.active(),'Sports');
console.log('Attractions groups, carnival compatibility, planned cards and selection memory passed.');

const sceneryGroups=M.catalogue.scenery.groups;
assert.deepEqual(sceneryGroups.map(g=>g.key),['trees','flowers','shrubs','furniture','lighting','water','fences','structures','decor','theming']);
assert.deepEqual(sceneryGroups.map(g=>g.ids),[['tree','pine','birch','maple','palm'],['flower','roses','tulips','sunflowers','flower_island'],['shrub','hedge','topiary','ornamental_grass','hedge_row'],['bench','iron_bench','picnic'],['lantern','tall_lamp'],['fountain','grand_fountain','lily_pond'],[],['garden_gazebo'],['statue'],[]]);
assert.equal(M.catalogue.scenery.ids.length,25);assert.equal(new Set(M.catalogue.scenery.ids).size,25);
assert.equal(M.catalogue.scenery.defaultGroup,'trees');assert.match(css,/#category-panel\[data-category=scenery\] \.scenery-tab\{flex:1 0 auto;min-width:84px\}/);
h.open('scenery');assert.equal(h.active(),'Flowers');
for(let i=0;i<sceneryGroups.length;i++){
 const g=sceneryGroups[i];h.tab(i);assert.deepEqual(h.ids(),g.ids);assert(html.includes('id="scenery-'+g.icon+'"'));
 for(const id of g.ids){assert(M.canFavorite(id));assert.equal(M.items[id].cat,'scenery');}
 const planned=g.future||[];assert.equal(h.cards().length,g.ids.length+planned.length);
 for(let j=0;j<planned.length;j++){const p=h.cards()[g.ids.length+j];assert(p.disabled);assert(!p.dataset.build);assert(!p.click);assert.equal(p.children[1].children[0].textContent,planned[j]);assert.equal(p.children[1].children[1].textContent,'Coming later');assert.equal(p.children[0].children[0].attrs.href,'#i-planned');assert(!M.items[planned[j]]);}
}
h.open('facilities');assert.equal(h.active(),'Security');h.open('scenery');assert.equal(h.active(),'Theming');
console.log('Scenery ten groups, 25 stable assets, planned cards, icons, horizontal tab sizing and group memory passed.');

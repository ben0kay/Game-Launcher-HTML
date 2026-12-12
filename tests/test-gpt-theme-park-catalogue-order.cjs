'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),css=fs.readFileSync(path.join(dir,'navy.css'),'utf8');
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
assert.deepEqual(groups.map(g=>g.ids),[[],['coaster','splash'],['carousel','ferris_wheel'],['mini_roundabout']]);
assert.equal(M.catalogue.rides.defaultGroup,'gentle');
assert.deepEqual(M.catalogue.rides.ids,groups.flatMap(g=>g.ids));
assert.equal(new Set(M.catalogue.rides.ids).size,5);
assert(!M.catalogue.play);assert(!html.includes('data-cat="play"'));
assert.equal(M.items.mini_roundabout.cat,'play');assert(M.items.mini_roundabout.ride.walkUp);
for(const g of groups){assert(html.includes('id="'+g.symbol+'"'));for(const id of g.ids){assert(M.items[id].ride);assert(M.canFavorite(id))}}
const app=fs.readFileSync(path.join(dir,'app.js'),'utf8');
const source=app.slice(app.indexOf(' const sceneryThumbs='),app.indexOf(' function setCategory('));
const harness=new Function('M',`
 let category='rides';const nodes={};function node(tag){return {tag,children:[],dataset:{},attrs:{},addEventListener(k,f){this[k]=f},setAttribute(k,v){this.attrs[k]=v},append(...v){this.children.push(...v)},replaceChildren(){this.children=[]},focus(){}}}
 const $=id=>nodes[id]??(nodes[id]=node('div')),document={createElement:node,createElementNS:(_ns,t)=>node(t)};
 const S={},store={getItem:()=>null},choose=()=>{},toast=()=>{},clearTool=()=>{},updateGhost=()=>{},syncViewport=()=>{},invalidate=()=>{};
 ${source}
 return {open(key){category=key;renderCategory()},tab(i){$('scenery-tabs').children[i].click()},ids:()=>$('catalogue').children.map(c=>c.children[0]?.dataset.build).filter(Boolean),note:()=>$('category-note').textContent,active:()=>$('scenery-tabs').children.find(c=>c.attrs['aria-pressed']==='true')?.children[1].textContent};
`);
const h=harness(M);h.open('rides');assert.deepEqual(h.ids(),['carousel','ferris_wheel']);assert.equal(h.active(),'Gentle');
h.tab(0);assert.deepEqual(h.ids(),[]);assert.match(h.note(),/future update/);h.tab(1);assert.deepEqual(h.ids(),['coaster','splash']);
h.open('scenery');h.tab(1);assert.equal(h.active(),'Flowers');h.open('rides');assert.equal(h.active(),'Thrill');h.tab(3);assert.deepEqual(h.ids(),['mini_roundabout']);h.open('scenery');assert.equal(h.active(),'Flowers');
console.log('Ride groups, empty Scenic state, children, favorite IDs and independent selection passed.');

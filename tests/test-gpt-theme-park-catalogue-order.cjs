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
const app=fs.readFileSync(path.join(dir,'app.js'),'utf8');
const source=app.slice(app.indexOf(' const sceneryThumbs='),app.indexOf(' function setCategory('));
const harness=new Function('M',`
 let category='rides';const nodes={};function node(tag){return {tag,children:[],dataset:{},attrs:{},addEventListener(k,f){this[k]=f},setAttribute(k,v){this.attrs[k]=v},append(...v){this.children.push(...v)},replaceChildren(){this.children=[]},focus(){}}}
 const $=id=>nodes[id]??(nodes[id]=node('div')),document={createElement:node,createElementNS:(_ns,t)=>node(t)};
 const glowGroups=[];const catalogueGlow={group(category,key,button){glowGroups.push({category,key,button})}};
 const state=M.defaults(),researchView={assetHidden:()=>false},structureAt=()=>null,ParkBuildShortcuts={create:()=>({category:()=>null})},ParkLockedCards={create:()=>({hide(){},decorate(_row,art){return art}})},ParkAssetThumbnails={create:()=>({get:()=>null})},S={},store={getItem:()=>null},choose=()=>{},toast=()=>{},clearTool=()=>{},updateGhost=()=>{},syncViewport=()=>{},invalidate=()=>{};
 ${source}
 return {open(key){category=key;glowGroups.length=0;renderCategory()},glowGroups:()=>glowGroups.map(({category,key})=>[category,key]),tab(i){$('scenery-tabs').children[i].click()},ids:()=>$('catalogue').children.map(c=>c.children[0]?.dataset.build).filter(Boolean),cards:()=>$('catalogue').children,note:()=>$('category-note').textContent,active:()=>$('scenery-tabs').children.find(c=>c.attrs['aria-pressed']==='true')?.children[1].textContent};
`);

const expectedGroups={
 rides:['scenic','thrill','gentle','children'],
 facilities:['staff','hygiene','medical','waste','utilities','security','transport','logistics','hospitality','guest_services'],
 shops:['food','drink','sweet','clothing','gifts','photoshops','premium_luxury'],
 attractions:['carnival','shows','exhibitions','experiences','events','sports'],
 scenery:['trees','flowers','shrubs','furniture','lighting','water','fences','structures','decor','theming']
};
function verifyMenus(model){
 const h=harness(model);
 for(const [category,keys] of Object.entries(expectedGroups)){
  const menu=model.catalogue[category];
  assert.deepEqual(menu.groups.map(group=>group.key),keys);
  assert.deepEqual(menu.ids,menu.groups.flatMap(group=>group.ids));
  h.open(category);
  assert.deepEqual(h.glowGroups(),keys.map(key=>[category,key]));
  for(const [index,group] of menu.groups.entries()){
   h.tab(index);
   assert.equal(h.active(),group.title);
   assert.deepEqual(h.ids(),group.ids);
   assert(html.includes('id="'+(group.symbol??'scenery-'+group.icon)+'"'));
   for(const id of group.ids)assert(model.canFavorite(id));
   const planned=group.future??[];
   for(const [offset,name] of planned.entries()){
    const card=h.cards()[group.ids.length+offset];
    assert(card.disabled);
    assert(!card.dataset.build&&!card.click);
    assert.equal(card.children[1].children[0].textContent,name);
    assert.equal(card.children[1].children[1].textContent,'Coming later');
    assert.equal(card.children[0].children[0].attrs.href,'#i-planned');
   }
  }
 }
 return h;
}
const h=verifyMenus(M);
for(const [category,group] of Object.entries({rides:'gentle',shops:'food',attractions:'carnival',scenery:'trees'})){
 assert.equal(M.catalogue[category].defaultGroup,group);
}
for(const asset of Object.values(M.items)){
 const art=asset.capabilities?.catalogueArt;
 if(art)assert(html.includes('id="'+art+'"'),asset.id+' catalogue art');
}
const relativeOrder=(category,group,ids)=>{
 const registered=M.catalogue[category].groups.find(entry=>entry.key===group).ids;
 assert.deepEqual(registered.filter(id=>ids.includes(id)),ids);
};
relativeOrder('rides','thrill',['coaster','splash','kraken']);
relativeOrder('rides','gentle',['carousel','ferris_wheel']);
relativeOrder('facilities','staff',['recruitment','staff_lounge','research_centre','maintenance_depot']);
relativeOrder('shops','food',['burger','restaurant']);
relativeOrder('scenery','furniture',['bench','iron_bench','picnic']);
for(const key of ['play','staff','carnival']){
 assert(!M.catalogue[key]);
 assert(!html.includes('data-cat="'+key+'"'));
}
h.open('rides');h.tab(3);h.open('scenery');h.tab(1);
h.open('rides');assert.equal(h.active(),'Children');
h.open('scenery');assert.equal(h.active(),'Flowers');

const templates=require(path.join(dir,'assets/definitions/templates.js'));
const extension=templates.kiosk({id:'test_juice_kiosk',name:'Test juice kiosk',description:'A synthetic kiosk.',
 catalogueGroup:'drink',catalogueOrder:10000,cost:450,height:4.52,capabilities:{model:'lemonadeKiosk'},
 service:{price:3,seconds:1.5,effects:{thirst:{threshold:60,relief:50}}}});
const expanded=M.createForMap(undefined,{additionalAssets:[extension]});
const menu=harness(expanded);
menu.open('shops');menu.tab(1);
assert.deepEqual(menu.ids(),[...M.catalogue.shops.groups[1].ids,extension.id]);
console.log('Catalogue group order, card registration, placeholders, group memory and asset extension passed.');

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),M=require(path.join(dir,'model.js'));
const assets=Object.values(M.catalogue).flatMap(c=>c.ids||[]).filter(M.canFavorite);
assert(assets.length>10);assert(!M.canFavorite('land'));assert(!M.canFavorite('ferris_wheel_legacy'));
let ids=[];
for(const id of assets.slice(0,10)){const r=M.toggleFavorite(ids,id);assert(r.ok);ids=r.ids}
assert.equal(ids.length,10);assert(!M.toggleFavorite(ids,assets[10]).ok);
assert.deepEqual(M.toggleFavorite(ids,assets[10]).ids,ids);
ids=M.toggleFavorite(ids,assets[0]).ids;assert.equal(ids.length,9);
ids=M.toggleFavorite(ids,assets[10]).ids;assert.equal(ids.at(-1),assets[10]);
assert.deepEqual(M.normalizeFavorites([null,'unknown','land',assets[0],assets[0],...assets]),assets.slice(0,10));
assert.deepEqual(M.normalizeFavorites({ids}),[]);
const store={value:null,setItem(k,v){assert.equal(k,M.FAVORITES);this.value=v},getItem(k){assert.equal(k,M.FAVORITES);return this.value}};
assert(M.write(store,M.FAVORITES,ids));assert.deepEqual(M.normalizeFavorites(M.read(store,M.FAVORITES)),ids);
const app=fs.readFileSync(path.join(dir,'app.js'),'utf8'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const source=app.slice(app.indexOf(' const sceneryThumbs='),app.indexOf(' function setCategory('));
const harness=new Function('M',`
 let category='shops',chosen=[],toasts=[],saved=null;
 const nodes={};function node(tag){return {tag,children:[],dataset:{},attrs:{},addEventListener(k,f){this[k]=f},setAttribute(k,v){this.attrs[k]=v},append(...v){this.children.push(...v)},replaceChildren(){this.children=[]},querySelector(){return this.children.find(n=>n.children?.[1]?.className==='item-favorite')?.children[1]},focus(){}}}
 const $=id=>nodes[id]??(nodes[id]=node('div')),document={createElement:node,createElementNS:(_ns,t)=>node(t)};
 const state=M.defaults(),researchView={},ParkLockedCards={create:()=>({hide(){},decorate(_row,art){return art}})},ParkAssetThumbnails={create:()=>({get:()=>null})},S={},store={getItem:()=>saved,setItem:(_k,v)=>saved=v},choose=id=>chosen.push(id),toast=t=>toasts.push(t),syncViewport=()=>{},invalidate=()=>{},clearTool=()=>{},updateGhost=()=>{};
 ${source}
 return {open(key){category=key;renderCategory();return $('catalogue').children},tab(key){$('scenery-tabs').children.find(b=>b.children[1].textContent===key).click();return $('catalogue').children},chosen,toasts,saved:()=>saved,favorites:()=>favorites}
`);
const h=harness(M);h.open('shops');const cards=h.tab('Gifts'),gift=cards.find(c=>c.children[0]?.dataset.build==='balloon_shop');
assert(gift);const [place,star]=gift.children;assert.equal(star.tag,'button');assert.equal(place.tag,'button');
star.click();assert.deepEqual(h.chosen,[]);assert.equal(star.attrs['aria-pressed'],'true');assert.deepEqual(h.favorites(),['balloon_shop']);
let fav=h.open('favorites');assert.equal(fav.length,1);assert.equal(fav[0].children[1].textContent,'−');
fav[0].children[0].click();assert.deepEqual(h.chosen,['balloon_shop']);
fav[0].children[1].click();assert.deepEqual(h.favorites(),[]);assert.deepEqual(JSON.parse(h.saved()),[]);assert.equal(h.chosen.length,1);
assert(h.open('favorites')[0].className==='favorites-empty');
assert(html.indexOf('id="favorites-tool"')<html.indexOf('id="bulldoze"'));
console.log('Favorites: limits, stable IDs, local persistence, independent star/remove controls and shared placement passed.');

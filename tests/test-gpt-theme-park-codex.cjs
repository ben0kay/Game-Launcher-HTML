'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park');
const M=require('../games/gpt-theme-park/model.js'),Codex=require('../games/gpt-theme-park/ui/codex/asset-codex.js');
const defs=require('../games/gpt-theme-park/assets/definitions.js'),registry=require('../games/gpt-theme-park/assets/registry.js');
const result=Codex.content(M),all=result.categories.flatMap(c=>c.groups.flatMap(g=>g.assets));
const expected=Object.values(M.catalogue).flatMap(c=>c.ids);
assert.deepEqual(all.map(a=>a.id),expected);
assert.equal(result.total,expected.length);assert.equal(new Set(expected).size,expected.length);
assert.deepEqual(result.categories.map(c=>c.id),Object.keys(M.catalogue));
for(const category of result.categories){
 const c=M.catalogue[category.id];
 assert.equal(category.count,c.ids.length);
 if(c.groups)assert.deepEqual(category.groups.map(g=>g.id),c.groups.map(g=>g.key));
 for(const group of category.groups)for(const a of group.assets){
  const def=M.items[a.id];
  assert.deepEqual([a.name,a.w,a.h,a.cost,a.description,a.height],[def.name,def.w,def.h,def.cost,def.description,def.height]);
  assert(a.description.trim());assert.deepEqual(a.tags,M.buildingTags(a.id));
 }
}
assert(!all.some(a=>a.id.endsWith('_legacy')));
assert(!all.some(a=>a.name==='Wooden fence'));
assert(result.categories.find(c=>c.id==='scenery').groups.find(g=>g.id==='fences').assets.length===0);
assert(result.categories.find(c=>c.id==='facilities').groups.find(g=>g.id==='hygiene').assets.some(a=>a.id==='restroom'));
assert(result.categories.find(c=>c.id==='facilities').groups.find(g=>g.id==='waste').assets.some(a=>a.id==='bin'));
const synthetic={...M.items.tree,id:'test_codex_tree',name:'Test tree',description:'A test-only larger tree.',height:5.5,catalogueOrder:99,w:2,h:2,cost:345};
const expanded=registry.create([...defs,synthetic]),added=Codex.content(expanded);
assert.equal(added.total,result.total+1);
assert.deepEqual(added.categories.find(c=>c.id==='scenery').groups.find(g=>g.id==='trees').assets.at(-1),{id:synthetic.id,name:synthetic.name,w:2,h:2,cost:345,art:synthetic.capabilities.catalogueArt,description:synthetic.description,height:5.5,tags:[]});
const newCategory={...expanded.catalogue,synthetic:{title:'Test category',icon:'tree',groups:[{key:'test',title:'Test subgroup',ids:[synthetic.id]}],ids:[synthetic.id]}};
// A new category/subgroup is also read automatically; move the synthetic item to it.
const catalogue={...newCategory,scenery:{...newCategory.scenery,ids:newCategory.scenery.ids.filter(id=>id!==synthetic.id),groups:newCategory.scenery.groups.map(g=>({...g,ids:g.ids.filter(id=>id!==synthetic.id)}))}};
assert.equal(Codex.content({...expanded,catalogue}).categories.at(-1).groups[0].assets[0].id,synthetic.id);
function node(tag){
 return {tag,children:[],dataset:{},attrs:{},append(...children){for(const child of children){if(child.parent)child.parent.children=child.parent.children.filter(c=>c!==child);child.parent=this;this.children.push(child);}},replaceChildren(...children){for(const child of this.children)child.parent=null;this.children=[];this.append(...children);},setAttribute(k,v){this.attrs[k]=v},querySelector(s){return this.children.find(c=>'.'+c.className===s)}};
}
const document={createElement:node,createElementNS:(_ns,tag)=>node(tag)},root=node('div');
const state=M.defaults(),before=JSON.stringify(state);
Codex.render(root,M,document);assert.equal(root.children.length,result.categories.length+1);assert(root.children[1].open);
const flatten=n=>[n,...n.children.flatMap(flatten)];
const cards=flatten(root).filter(n=>n.dataset.assetId);
assert.equal(cards.length,result.total);
const coasterCard=cards.find(n=>n.dataset.assetId==='coaster');
const badge=coasterCard.children.find(n=>n.className==='codex-prestige-emblem');
assert.equal(badge.textContent,'III');
assert.equal(badge.dataset.prestige,'3');
assert.equal(badge.title,'Prestige III — Major');
assert.equal(badge.attrs['aria-label'],badge.title);
assert.equal(badge.attrs.role,'img');
assert(coasterCard.className.includes('has-prestige'));
assert(!flatten(coasterCard).some(n=>n.className==='asset-prestige'));
assert(!flatten(cards.find(n=>n.dataset.assetId==='tree')).some(n=>n.className==='codex-prestige-emblem'));
assert.equal(cards.find(n=>n.dataset.assetId==='tree').children[1].children[1].textContent,'1 × 1 tiles · $90');
const treeBody=cards.find(n=>n.dataset.assetId==='tree').children[1];
assert.equal(treeBody.children.find(n=>n.className==='codex-description').textContent,M.items.tree.description);
assert(Number.isFinite(M.items.tree.height)&&M.items.tree.height>0);
assert.equal(treeBody.children.find(n=>n.className==='codex-height').textContent,'Height: '+M.items.tree.height+' world units');
const pineBody=cards.find(n=>n.dataset.assetId==='pine').children[1];
assert.equal(pineBody.children.find(n=>n.className==='codex-height').textContent,'Height: 3.7 world units');
assert.deepEqual(pineBody.children.find(n=>n.className==='structure-tags codex-tags').children.map(n=>n.textContent),M.buildingTags('pine'));
const {description:missing,...withoutDescription}=M.items.tree;
const optional={...M,items:{...M.items,tree:withoutDescription}};
Codex.render(root,optional,document);assert(!flatten(root).find(n=>n.dataset.assetId==='tree').children[1].children.some(n=>n.className==='codex-description'));
assert.equal(JSON.stringify(state),before);
Codex.render(root,M,document);assert.equal(flatten(root).filter(n=>n.dataset.assetId).length,result.total);
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),app=fs.readFileSync(path.join(dir,'app.js'),'utf8'),sw=fs.readFileSync(path.join(dir,'park-sw.js'),'utf8');
assert(html.indexOf('id="title-guide"')<html.indexOf('id="park-screen"'));
assert.equal((html.match(/id="guide-dialog"/g)||[]).length,1);
assert(html.includes('id="guide-tab-assets" aria-controls="guide-panel-assets"'));
assert(html.includes('id="guide-panel-assets" aria-labelledby="guide-tab-assets" hidden'));
assert(html.indexOf('ui/codex/asset-codex.js?v=10')<html.indexOf('<script src="app.js?v='));
assert(app.includes("$('title-guide').onclick=openGuide")&&app.includes("$('park-guide-button').onclick=openGuide"));
assert(app.includes("ParkAssetCodex.render($('guide-assets'),M,document,sceneryThumbs,{hidden:id=>researchView.assetHidden(park,id)},assetViewer.open)"));
for(const file of ['ui/codex/asset-codex.js','ui/codex/codex.css']){
 const url=html.match(new RegExp(file.replaceAll('.','\\.')+'\\?v=\\d+'))?.[0];
 assert(url&&sw.includes("'"+url+"'"),file);
}
console.log('Asset Codex: '+result.total+' registered entries, dynamic extension, category/group membership, safe read-only rendering, shared Guide and cache passed.');

assert(html.indexOf('ui/asset-thumbnails.js?v=3')<html.indexOf('ui/codex/asset-codex.js?v=10'));
assert(sw.includes("'ui/asset-thumbnails.js?v=3'"));

const View=require('../games/gpt-theme-park/simulation/progression/research-view.js'),Defs=require('../games/gpt-theme-park/assets/progression/definitions.js');
const view=View.create(Defs,M);
const hiddenIds=expected.filter(id=>view.assetHidden(state,id));assert(hiddenIds.length>0);
let thumbnailIds=[],thumbnailEntries=[];
Codex.render(root,M,document,{observe(_root,entries){thumbnailIds=entries.map(e=>e.id);thumbnailEntries=entries;}}, {hidden:id=>view.assetHidden(state,id)});
const redacted=flatten(root);
for(const id of hiddenIds){assert(!redacted.some(n=>n.dataset.assetId===id||n.textContent===M.items[id].name));assert(!thumbnailIds.includes(id));}
assert.equal(redacted.filter(n=>n.className==='guide-card codex-card research-secret').length,hiddenIds.length);
for(const card of redacted.filter(n=>n.className==='guide-card codex-card research-secret'))assert(!flatten(card).some(n=>n.className==='codex-prestige-emblem'));

const disclosedTree=redacted.find(n=>n.dataset.assetId==='tree'),treeCount=flatten(disclosedTree).find(n=>n.className==='codex-triangles');
assert.equal(treeCount.textContent,'Triangles: —');thumbnailEntries.find(e=>e.id==='tree').applyTriangles(1234);assert.equal(treeCount.textContent,'Triangles: 1,234');
thumbnailEntries.find(e=>e.id==='tree').applyTriangles(null);assert.equal(treeCount.textContent,'Triangles: Unavailable');
for(const card of redacted.filter(n=>n.className==='guide-card codex-card research-secret'))assert(!flatten(card).some(n=>n.className==='codex-triangles'));
const landCard=redacted.find(n=>n.dataset.assetId==='land');if(landCard)assert.equal(flatten(landCard).find(n=>n.className==='codex-triangles').textContent,'Triangles: 0');

const fixture=[{id:'z',name:'Zulu',w:1,h:4},{id:'a',name:'Alpha',w:2,h:2},{id:'b',name:'Beta',w:1,h:1},{id:'c',name:'Charlie',w:3,h:3}];
const ids=(mode,count)=>Codex.sortedAssets(fixture,mode,count).map(a=>a.id);
assert.deepEqual(ids('name'),['a','b','c','z']);assert.deepEqual(ids('size-desc'),['c','a','z','b']);assert.deepEqual(ids('size-asc'),['b','a','z','c']);
const count=id=>({a:10,b:5,z:10,c:null})[id];assert.deepEqual(ids('triangles-desc',count),['a','z','b','c']);assert.deepEqual(ids('triangles-asc',count),['b','a','z','c']);
let measured=[];const sorted=Codex.render(root,M,document,{observe(){},triangleCount(id){measured.push(id);return 42;}},{hidden:id=>view.assetHidden(state,id)});
const originalCards=flatten(root).filter(n=>n.dataset.assetId),originalSections=root.children.slice(1);originalSections[0].open=false;
sorted.setSort('triangles-desc');assert.equal(root.children.length,2);assert(measured.length>0);assert(hiddenIds.every(id=>!measured.includes(id)));assert.equal(flatten(root).filter(n=>n.dataset.assetId).length,originalCards.length);
sorted.setSort('categories');assert.equal(root.children.length,result.categories.length+1);assert.equal(root.children[1],originalSections[0]);assert.equal(root.children[1].open,false);assert(originalCards.every(n=>flatten(root).includes(n)));

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const M=require('../games/gpt-theme-park/model.js');
const G=require('../games/gpt-theme-park/ui/guide/park-guide.js');
const cards=G.buildingCards(M),byId=new Map(cards.map(c=>[c.id,c]));
assert.equal(cards.length,Object.keys(M.catalogue).length);
for(const c of cards){
 const actual=M.catalogue[c.id];
 assert.equal(c.count,new Set(actual.ids).size,c.id);
 assert.deepEqual(c.assets.map(a=>a.id),[...new Set(actual.ids)]);
 assert.deepEqual(c.examples,c.assets.map(a=>M.items[a.id].name));
 for(const a of c.assets)assert.equal(a.requiresUnlock,M.items[a.id].unlockRequirements!==undefined,a.id);
 assert.deepEqual(c.groups.map(g=>[g.id,g.title,g.assets.map(a=>a.id)]),(actual.groups??[]).map(g=>[g.key,g.title,g.ids]));
 assert(!c.assets.some(a=>a.id.endsWith('_legacy')||M.items[a.id].linkedAddon));
}
const asset=id=>cards.flatMap(c=>c.assets).find(a=>a.id===id);
assert.equal(asset('mini_roundabout').access,'Direct public access');
assert.equal(asset('miniature_railway').access,'Dedicated queue + public exit');
assert.equal(asset('open_air_stage').access,'Dedicated queue + public exit');
assert.equal(asset('carnival_water_blaster').access,'Plaza frontage');
assert.equal(asset('balloon_shop').access,'Public frontage');
assert(asset('space_science_center').requiresUnlock);
assert(byId.get('facilities').groups.some(g=>g.id==='transport'&&!g.assets.length));
assert(!M.items.security_office.description.includes('future CCTV'));
const synthetic=G.buildingCards({buildingAccessLabel:M.buildingAccessLabel,catalogue:{new:{title:'New',groups:[{key:'a',title:'A',ids:['x','x']},{key:'b',title:'B',ids:[]}]}},items:{x:{name:'New asset',access:{queue:false},unlockRequirements:'blueprint:x'}}})[0];
assert.equal(synthetic.count,1);assert.equal(synthetic.groups[0].assets.length,1);assert.equal(synthetic.groups[1].assets.length,0);
assert.equal(synthetic.assets[0].access,'Direct public access');assert(synthetic.assets[0].requiresUnlock);
const dir=path.join(__dirname,'../games/gpt-theme-park'),html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),sw=fs.readFileSync(path.join(dir,'park-sw.js'),'utf8');
for(const name of ['ui/guide/park-guide.js','ui/guide/guide.css','assets/buildings/facilities/security/security-office/definition.js']){
 const url=html.match(new RegExp(name.replaceAll('.','\\.')+'\\?v=\\d+'))?.[0];assert(url&&sw.includes("'"+url+"'"),name);
}
console.log('Buildings guide catalogue membership, access, unlocks, empty groups and cache alignment passed.');

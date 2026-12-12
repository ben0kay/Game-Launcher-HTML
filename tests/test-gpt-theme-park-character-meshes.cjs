'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const scripts=[...read('index.html').matchAll(/<script src="(assets\/models\/(?:geometry\.js|model-detail\.js|detail-primitives\.js|characters\/[^"?]+\.js))\?v=\d+"/g)].map(([,name])=>read(name));
const api=vm.runInNewContext(scripts.join('\n')+'\nParkCharacterTemplates.create(ParkGeometry)');
function fixtures(){
 const rows=[];let id=0;
 const base={shirt:'#3a9cc2',skin:'#e0a77d',hair:'#4d392f',mobility:'walking',stage:'wandering'};
 for(const [scale,head,shoulder,waist,torso] of [[.72,1.10,.91,.94,.95],[.88,1.02,.96,.79,1],[1,1,1.12,.94,1],[1,1,.95,.79,1.02]])
 for(const style of ["crop","side_part","messy","bob","ponytail","bun","shoulder","pigtails"])for(const [top,bottom] of [["tee","shorts"],["tee","trousers"],["polo","trousers"],["hoodie","trousers"],["blouse","skirt"],["dress","skirt"],["cardigan","trousers"],["cardigan","skirt"],["blouse","shorts"],["jacket","trousers"]])
 for(const mobility of ['walking','wheelchair','cane']){
  rows.push({...base,id:++id,scale,mobility,appearance:{style,top,bottom,head,shoulder,waist,torso,hairColor:'#777b81',topColor:'#3a9cc2',bottomColor:'#405474',shoes:'#343e46',accent:'#eee3ce'}});
 }
 for(const uniform of [undefined,{hatStyle:'helmet',hat:'#e4c65d',pouch:'#405474',trousers:'#405474'},{hatStyle:'cap',hat:'#366c64',bib:'#366c64',tool:'mop',trousers:'#405474'}])
 for(const mobility of ['walking','wheelchair','cane'])rows.push({...base,id:++id,scale:1,role:'Staff',uniform,mobility});
 return rows;
}
let hash=2166136261,total=0;function add(n){hash=Math.imul(hash^Math.round(n*1e6),16777619)}
const rows=fixtures();
for(const g of rows){
 let standing,seated;
 for(const stage of ['wandering','riding','resting','wandering']){
  g.stage=stage;const mesh=api.guestTemplate(g);
  assert(mesh.every(Number.isFinite));assert.equal(mesh.length%30,0);
  if(stage==='wandering'){if(standing)assert.equal(mesh,standing);standing=mesh}
  if(stage==='riding')seated=mesh;
  if(stage==='resting')assert.equal(mesh,seated);
  if(stage==='wandering'||stage==='riding'){total+=mesh.length/10;add(mesh.length);for(const v of mesh)add(v)}
 }
 api.clear();
}
assert.equal(total,3957228);assert.equal(hash>>>0,1978139109);
const g=rows[0],h=rows[1];g.stage=h.stage='wandering';
const standing=api.guestTemplate(g);api.guestTemplate(h);
api.prune(new Set([g.id]));assert.equal(api.cache.size,1);assert.equal(api.guestTemplate(g),standing);
assert.notEqual(api.guestTemplate({...g}),standing,'reused id replaces previous guest');
api.clear();assert.equal(api.cache.size,0);
console.log('Character baseline mesh parity and cache lifecycle: '+rows.length+' appearance/mobility fixtures passed.');

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park');
const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const html=read('index.html'),sw=read('park-sw.js');
const urls=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const definitions=require(path.join(dir,'assets/definitions/scenery.js'));
const models=require(path.join(dir,'assets/models/decor.js'));
const tools=require(path.join(dir,'assets/models/scenery-tools.js'));
const M=require(path.join(dir,'model.js'));
const capture=require(path.join(dir,'tools/audit-asset-heights.cjs')).createModelCapture(M);
for(const [id,slug] of [["fountain","stone-fountain"],["grand_fountain","grand-fountain"],["lily_pond","lily-pond"]]){
 const folder='assets/buildings/scenery/water/'+slug+'/';
 const definition=require(path.join(dir,folder,'definition.js'));
 assert.strictEqual(definitions.decor.find(d=>d.id===id),definition);
 assert.equal(definition.catalogueGroup,'water');
 assert.equal(typeof require(path.join(dir,folder,'model.js')).build,'function');
 for(const [local,consumer] of [['definition','assets/definitions/scenery.js'],['model','assets/models/decor.js']]){
  const i=urls.findIndex(u=>u.startsWith(folder+local+'.js?'));
  assert(i>=0&&urls.findIndex(u=>u.startsWith(consumer+'?'))>i);
  assert(sw.includes("'"+urls[i]+"'"));
 }
 const calls=[];
 const geo=new Proxy({palette:{}},{get:(o,k)=>o[k]??((...args)=>{calls.push([k,...args]);return undefined})});
 const local=require(path.join(dir,folder,'model.js'));
 models.create(geo,tools).variants[id](id,3,5);
 const facadeCalls=calls.splice(0);
 local.build(geo,3,5,tools.create(geo,3,5));
 assert.deepEqual(calls,facadeCalls);
 for(const rot of [0,1,2,3]){
  const mesh=capture({b:{id,x:8,z:8,rot},level:1,smooth:true});
  assert(mesh.verts.length>0&&mesh.verts.every(Number.isFinite));
 }
}
assert.deepEqual(definitions.decor.map(d=>d.id),['lantern','tall_lamp','fountain','statue','grand_fountain','flower_island','garden_gazebo','hedge_row','lily_pond']);
console.log('Water scenery local definitions, model dispatch, loader order and finite CPU geometry passed.');

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const M=require(path.join(dir,'model.js'));
const html=read('index.html'),sw=read('park-sw.js');
const urls=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]),names=urls.map(u=>u.split('?')[0]);
assert.equal(new Set(names).size,names.length,'each runtime script loads once');
const folders=[];
function walk(rel){
 for(const e of fs.readdirSync(path.join(dir,rel),{withFileTypes:true})){
  const name=rel+'/'+e.name;
  if(e.isDirectory())walk(name);
  else if(e.name.endsWith('.js')){
   const i=names.indexOf(name);
   assert(i>=0&&sw.includes("'"+urls[i]+"'"),name+' script and precache');
   if(e.name==='definition.js')folders.push(rel);
  }
 }
}
walk('assets/buildings');
for(const folder of folders){
 assert(fs.existsSync(path.join(dir,folder,'model.js')),folder+' model');
 const category=folder.split('/')[2],aggregator='assets/definitions/'+category+'.js';
 assert(read(aggregator).includes("'../"+folder.slice('assets/'.length)+"/definition.js'"),folder+' registered through category');
 assert(names.indexOf(folder+'/definition.js')<names.indexOf(aggregator),folder+' definition before aggregator');
 assert(names.indexOf(folder+'/model.js')<names.indexOf('rendering/scene.js'),folder+' model before scene');
}
for(const category of ['shops','attractions','facilities','rides','scenery']){
 const cat=M.catalogue[category],local=folders.filter(f=>f.startsWith('assets/buildings/'+category+'/'));
 assert.equal(local.length,cat.ids.length,category+' public asset ownership');
 for(const group of cat.groups||[])assert.equal(local.filter(f=>f.startsWith('assets/buildings/'+category+'/'+group.key+'/')).length,group.ids.length,category+'/'+group.key+' ownership');
}
console.log('Catalogue-aligned public asset ownership, registration and script/cache coverage passed.');

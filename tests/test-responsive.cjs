'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {registry,query,render,renderFile}=require('../core/responsive-renderer.cjs');
const ui=require('../core/ui-renderer.cjs'),nav=require('../core/navigation-renderer.cjs'),{routes}=require('../core/navigation-registry.cjs');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
assert.equal(new Set(registry.bindings.map(b=>b.id)).size,registry.bindings.length);
for(const file of new Set(registry.bindings.map(b=>b.path))){
 const source=read(file);assert.equal(renderFile(file,source),source,file+' stale responsive slots');
 const binding=registry.bindings.find(b=>b.path===file),marker='/* nexus-responsive:'+binding.id+':start */',rule=render(binding);
 const stale=source.replace(marker+rule,marker+'/* stale */');
 assert.notEqual(stale,source);assert.equal(renderFile(file,stale),source,file+' regeneration');
 assert.throws(()=>renderFile(file,source.replace(marker,'')),/missing responsive/);
}
for(const file of new Set(ui.registry.bindings.map(b=>b.path)))assert.equal(ui.renderFile(file,read(file)),read(file),file+' CORE-03 conflict');
for(const file of Object.keys(routes))assert.equal(nav.renderPage(file,read(file)),read(file),file+' navigation drift');
for(const b of registry.bindings.filter(b=>b.kind==='media'))assert(render(b).startsWith('@media'));
function linkedBoundary(mobile,desktop){
 const width=Number(query(mobile).match(/max-width:(\d+)px/)[1]);
 assert(query(desktop).includes('min-width:'+(width+1)+'px'));
}
linkedBoundary('library-kitchen-mobile','library-desktop');
linkedBoundary('studio-mobile','studio-desktop-short');
const phone=registry.bindings.find(b=>b.kind==='matchMedia'),terrain=registry.bindings.find(b=>b.kind==='maxWidthCheck');
assert.equal(phone.key,'library-kitchen-mobile');assert.equal(terrain.key,'studio-mobile');
// Mutating a profile must update CSS and its corresponding JS expression together.
const original=registry.queries[phone.key];
try{registry.queries[phone.key]='(max-width:720px)';assert.equal(render(phone),'window.matchMedia("(max-width:720px)")');assert(query('library-desktop').includes('721px'));assert.equal(render(registry.bindings.find(b=>b.kind==='media'&&b.key===phone.key)),'@media(max-width:720px)')}finally{registry.queries[phone.key]=original}
const studio=registry.queries[terrain.key];
try{registry.queries[terrain.key]='(max-width:870px)';assert.equal(render(terrain),'innerWidth<=870');assert(query('studio-desktop-short').includes('871px'))}finally{registry.queries[terrain.key]=studio}
for(const file of Object.keys(routes)){
 const html=read(file);
 for(const m of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g))assert.equal([...m[1].matchAll(/@media\b/g)].length,[...m[1].matchAll(/\/\* nexus-responsive:[\w-]+:start \*\/@media\b/g)].length,file+' unregistered inline media');
}
for(const file of new Set(registry.bindings.filter(b=>b.path.endsWith('.css')).map(b=>b.path))){
 const css=read(file);assert.equal([...css.matchAll(/@media\b/g)].length,[...css.matchAll(/\/\* nexus-responsive:[\w-]+:start \*\/@media\b/g)].length,file+' unregistered media');
}
console.log('Responsive generation, all media slots, paired breakpoints, linked JS checks and CORE-01/03 integration verified');

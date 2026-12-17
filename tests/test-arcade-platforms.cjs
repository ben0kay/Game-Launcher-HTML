'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const {compile}=require('../arcade/sync-catalog.cjs');
assert.equal(read('arcade/catalog.js'),compile(),'Generated catalogue must match sources');
const {games,development}=vm.runInNewContext(read('arcade/catalog.js')+'\n({games:GAMES,development:DEVELOPMENT})');
assert.equal(new Set(games.map(g=>g.id)).size,games.length);
for(const g of games){
 assert(['gpt','perchance','unclassified'].includes(g.platform),g.id);
 if(g.planned)assert.equal(g.file,null);
 if(g.protectedGamePath){assert(g.planned&&!g.editorAccess);assert(/^games\/[a-z0-9-]+\/index\.html$/.test(g.protectedGamePath));const gate=read(g.protectedGamePath);assert(gate.includes('crypto.subtle.decrypt'));assert(!read('arcade.html').includes('href="'+g.protectedGamePath+'"'));}
 else assert(fs.existsSync(path.join(root,g.file)),g.file);
 if(g.platform==='gpt')assert(!Object.hasOwn(development,g.id),g.id+' must not have a Perchance editor');
 for(const key of ['sourcePath','roadmapPath','guidePath'])if(g[key])assert(fs.existsSync(path.join(root,g[key])),g[key]);
}
for(const id of Object.keys(development))assert.equal(games.find(g=>g.id===id)?.platform,'perchance');
for(const id of ['gpt-theme-park','gpt-theme-hospital','deadgrid-gpt'])assert.equal(games.find(g=>g.id===id)?.platform,'gpt');
const app=read('arcade/app.js'),helper=app.slice(app.indexOf('const ARCADE_PLATFORMS='),app.indexOf('// Developer mode'));
const filter=vm.runInNewContext(helper+'\n(matchesPlatform)');
for(const g of games){assert(filter(g,'all'));for(const p of ['gpt','perchance'])assert.equal(filter(g,p),g.platform===p)}
assert(read('arcade.html').includes('id="platform-filters"'));
console.log('Arcade platform classification, stable unique IDs, generated catalogue, source paths and filters verified.');

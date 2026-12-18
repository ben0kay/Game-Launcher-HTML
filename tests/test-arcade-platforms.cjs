'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const {compile}=require('../arcade/sync-catalog.cjs');
assert.equal(read('arcade/catalog.js'),compile(),'Generated catalogue must match sources');
const {games,development}=vm.runInNewContext(read('arcade/catalog.js')+'\n({games:GAMES,development:DEVELOPMENT})');
assert.equal(new Set(games.map(g=>g.id)).size,games.length);
for(const g of games){
 assert(['gpt','perchance','spawn','unclassified'].includes(g.platform),g.id);
 if(g.planned)assert.equal(g.file,null);
 else assert(fs.existsSync(path.join(root,g.file)),g.file);
 if(g.platform==='gpt')assert(!Object.hasOwn(development,g.id),g.id+' must not have a Perchance editor');
 for(const key of ['sourcePath','roadmapPath','guidePath'])if(g[key])assert(fs.existsSync(path.join(root,g[key])),g[key]);
}
for(const id of Object.keys(development))assert.equal(games.find(g=>g.id===id)?.platform,'perchance');
for(const id of ['gpt-theme-park','gpt-theme-hospital','deadgrid-gpt'])assert.equal(games.find(g=>g.id===id)?.platform,'gpt');
const app=read('arcade/app.js'),helper=app.slice(app.indexOf('const ARCADE_PLATFORMS='),app.indexOf('// Developer mode'));
const filter=vm.runInNewContext(helper+'\n(matchesPlatform)');
for(const g of games){assert(filter(g,'all'));for(const p of ['gpt','perchance','spawn'])assert.equal(filter(g,p),g.platform===p)}
assert(read('arcade.html').includes('id="platform-filters"'));
console.log('Arcade platform classification, stable unique IDs, generated catalogue, source paths and filters verified.');

const spawn=games.find(g=>g.id==='blackwater-case-files');
assert(spawn&&spawn.platform==='spawn'&&spawn.planned&&spawn.file===null);
assert(!Object.hasOwn(development,spawn.id),'Spawn projects cannot inherit Perchance links');
assert(!read('arcade.html').includes('games/blackwater-case-files'));
const plan=spawn.ideas.find(x=>x.id==='main-expansion');
assert(plan&&plan.title.startsWith('Major Plan 1'));
assert.equal(plan.phases.length,36,'Expanded detective roadmap must provide 36 independently copyable phases');
const originalIds=['detective-03b',...Array.from({length:17},(_,i)=>'detective-'+String(i+4).padStart(2,'0'))];
assert.equal(plan.phases.filter(p=>originalIds.includes(p.id)).map(p=>p.id).join(','),originalIds.join(','),'Preserve original phase IDs and order for existing progress');

assert.equal(new Set(plan.phases.map(p=>p.id)).size,plan.phases.length);
assert(plan.phases.every(p=>p.items.length>=6));
const art=vm.runInNewContext(read('arcade/art.js')+'\nART');
assert(art[spawn.theme],'Unlinked project must have distinct concept art');
const vis=vm.createContext({GAMES:games,developerMode:false});
vm.runInContext(app.match(/function visibleCatalogue\(\)\{[^\n]+/)[0],vis);
assert(!vm.runInContext('visibleCatalogue().some(g=>g.id==="blackwater-case-files")',vis));
vis.developerMode=true;
assert(vm.runInContext('visibleCatalogue().some(g=>g.id==="blackwater-case-files")',vis));
console.log('Spawn Co filter, developer-only unlinked card and detailed roadmap verified.');

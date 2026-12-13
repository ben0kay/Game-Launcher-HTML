'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {createFixture,read}=require('./helpers/org-03-fixture.cjs');
const {createRegistry,records}=require('../core/application-registry.cjs');
const {syncNavigation}=require('../core/sync-navigation.cjs');
const {relativeLink,escape}=require('../core/portal-paths.cjs');
const {renderStaticLink}=require('../core/sync-config.cjs');
const config=require('../core/site-config.json');
assert.equal(relativeLink('games/studio/index.html','home/My file.html?q=1&t=2#phase'),'../../home/My%20file.html?q=1&t=2#phase');
assert.equal(escape(relativeLink('index.html','recipes.html?a=1&b=2#groceries')),'recipes.html?a=1&amp;b=2#groceries');
for(const unsafe of ['x/CON.html','x/trailing./index.html','x/a<bad>.html','x/e\u0301.html','gps.html?x=\n1','../gps.html','/gps.html','https://a.test/path','foo/%2f.html','foo\\bar.html','foo//bar.html','foo/./bar.html']){
 assert.throws(()=>relativeLink('index.html',unsafe),/Invalid portal file/);
}
for(const aliases of [['Arcade.html'],['older.html','older.html'],['creation-dungeon.html'],['../legacy.html'],[{from:'a.html',to:'b.html'}]]){
 assert.throws(()=>createRegistry(records.map(entry=>entry.id==='dungeon'?{...entry,aliases}:entry)));
}
const fixture=createFixture();
try{
 const {directory,registry,write}=fixture;
 const get=file=>fs.readFileSync(path.join(directory,file),'utf8');
 const studio=get(registry.app('dungeon').file);
 assert(studio.includes('href="../../../index.html"'));
 assert(studio.includes('href="../../../portal-header.css?v=core05"'));
 assert(studio.includes('href="../../../nexus-icon.svg" type="image/svg+xml"'));
 assert.equal((studio.match(/href="[^"]*portal-header\.css[^"]*"/g)||[]).length,1);
 assert(studio.includes('href="index.html" aria-current="page"'));
 assert(studio.includes('data-nexus-path-parent="games"'));
 assert(get('recipes.html').includes('href="recipes.html#groceries" id="groceryTab"'));
 assert(get(registry.app('core-roadmap').file).includes('href="../../games/creation-studio/dungeon/roadmap/index.html"'));
 assert.match(renderStaticLink(registry.app('core-roadmap').file,'<a data-nexus-url="contributor-guide" href="">Guide</a>',config,registry),/\/blob\/main\/AGENTS.md/);
 assert.equal(syncNavigation(directory,{registry,check:true}).pending.length,0);
 const file=registry.app('dungeon').file;
 const duplicate=studio.match(/<script src="[^"]*core\/performance\.js[^>]*><\/script>/)[0];
 write(file,studio.replace(duplicate,duplicate+duplicate));
 assert.throws(()=>syncNavigation(directory,{registry,check:true}),/duplicate managed asset/);
 write(file,studio.replace(duplicate,duplicate+duplicate.replace(/src="([^"]+)"/,"src='$1'")));
 assert.throws(()=>syncNavigation(directory,{registry,check:true}),/duplicate managed asset/);
 write(file,studio);
 write('games/creation-studio/unregistered/deep/index.html','<header class="portal-header"></header>');
 assert.throws(()=>syncNavigation(directory,{registry,check:true}),/Register new portal page/);
 const base='https://example.test/deep/local/';
 const host={URL,document:{currentScript:{src:base+'core/applications.js?v=3'}}};
 vm.runInNewContext(get('core/applications.js'),host);
 const A=host.NexusApps;
 assert.equal(A.byLocation(base+'games/creation-studio/dungeon/').id,'dungeon');
 assert.equal(A.byLocation(base+file+'?local=1#details').id,'dungeon');
 assert.equal(A.byLocation(base+'creation-dungeon.html').id,'dungeon');
 for(const bad of ['games/creation-studio/Dungeon/','other/index.html','%2e/gps.html','foo/../gps.html','foo%5C/gps.html','games%2Farcade/index.html','%ff/gps.html'])assert.equal(A.byLocation(base+bad),null,bad);
 const sample=[{path:file,time:8},{path:'creation-dungeon.html',time:3},{path:'life-planner/index.html',time:7},{path:'gps.html?hidden=1',time:10}];
 const entries=A.recentEntries(sample,12);
 assert.equal(JSON.stringify(entries.map(e=>e.path)),JSON.stringify(['creation-dungeon.html','planner.html']));
 assert.equal(entries[0].href,base+file);
 const key='nexus-recent-pages-v1',stored=new Map([[key,JSON.stringify(sample)]]),events=new Map();
 vm.runInNewContext(read('nexus-history.js'),{URL,document:host.document,location:{href:base+file},
  window:{NexusApps:A,addEventListener:(name,fn)=>events.set(name,fn)},
  localStorage:{getItem:key=>stored.get(key),setItem:(key,value)=>stored.set(key,value)}});
 events.get('pageshow')({persisted:true});
 assert.deepEqual(JSON.parse(stored.get(key)).map(e=>e.path),['creation-dungeon.html','planner.html']);
 for(const type of ['ui','responsive']){
  const renderer=require('../core/'+type+'-renderer.cjs'),binding=renderer.registry.bindings[0];
  const nested={...binding,path:'nested/'+binding.path};
  const marker=type==='ui'?'nexus-ui':'nexus-responsive';
  const source='/* '+marker+':'+binding.id+':start */OLD/* '+marker+':'+binding.id+':end */';
  assert(!renderer.renderFile(nested.path,source,[nested]).includes('OLD'));
 }
}finally{fixture.close()}
console.log('ORG-03 nested generation, path validation, discovery, history and binding fixtures passed');

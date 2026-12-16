'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {apps,app,links,quick,directory,menus}=require('../core/application-registry.cjs'),{routes,groups}=require('../core/navigation-registry.cjs'),{browserSource}=require('../core/application-renderer.cjs'),{renderPage}=require('../core/navigation-renderer.cjs'),A=require('../core/applications.js');
const {filePath}=require('../core/portal-paths.cjs');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
assert.equal(new Set(apps.map(a=>a.id)).size,apps.length);assert.equal(new Set(apps.map(a=>a.href)).size,apps.length);
assert.deepEqual(apps.filter(a=>!a.href.includes('#')).map(a=>a.href).sort(),Object.keys(routes).sort());
for(const a of apps){assert(/^[a-z][a-z0-9-]*$/.test(a.id));assert.equal(filePath(a.file),a.file);assert(a.file.endsWith('.html'));const [file,fragment]=a.href.split('#');assert.equal(file,a.file);if(fragment!==undefined)assert(/^[a-z][a-z0-9-]*$/.test(fragment));for(const key of ['name','icon','category','description'])assert(typeof a[key]==='string'&&a[key].trim());assert(typeof a.recent==='boolean');assert(Object.hasOwn(routes,a.href.split('#')[0]));if(a.parent){const seen=new Set([a.id]);let parent=a.parent;while(parent){assert(!seen.has(parent),'Parent cycle');seen.add(parent);parent=app(parent).parent}}if(a.roadmap)assert(apps.some(r=>r.href===a.roadmap&&r.parent===a.id));if(a.href.includes('#'))assert(!a.recent)}
for(const key of Object.keys(menus))assert.deepEqual(groups[key].links,links(key));assert.throws(()=>app('not-an-app'));assert.equal(app('city').roadmap,'creation-city-roadmap.html');assert.equal(routes['creation-city-roadmap.html'][2].active,'creation-city.html');
for(const [list,key] of [[quick(),'quickOrder'],[directory(),'roadmapOrder']])assert.equal(new Set(list.map(a=>a[key])).size,list.length);
assert.deepEqual(quick().map(a=>a.href),['arcade.html','prompt-toolbox.html','science-lab.html','recipes.html#groceries','planner.html','news-space.html','gps.html','service-monitor/index.html','home/web-explorer/index.html']);
assert.equal(read('core/applications.js'),browserSource());assert.deepEqual(A.entries,apps);assert.equal(A.recentLabel('arcade.html'),'Games');assert.equal(A.recentLabel('creation-assets.html'),'Asset Tools');assert.equal(A.recentLabel('gps.html'),'GPS Navigator');assert.equal(A.recentLabel('index.html'),null);assert.equal(A.recentLabel('recipes.html#groceries'),null);assert.equal(A.recentLabel('https://example.com'),null);
for(const file of Object.keys(routes)){const h=read(file);assert.equal(renderPage(file,h),h);const track=!!A.recentLabel(file);assert.equal(h.includes('nexus-history.js?v=3'),track);if(track)assert(h.indexOf('core/applications.js?v=3')<h.indexOf('nexus-history.js?v=3'))}
const home=read('index.html');const dashboard=home.indexOf('src="nexus-dashboard.js?');assert(dashboard>=0&&home.indexOf('core/applications.js?v=3')<dashboard);assert.equal([...home.matchAll(/class="launch-icon"/g)].length,quick().length);
const history=read('nexus-history.js'),key='nexus-recent-pages-v1',store=new Map([[key,JSON.stringify([{path:'arcade.html',time:100},{path:'https://evil.example',time:200},{path:'creation-assets.html',time:300}])],['game-save','keep']]),events={};
const location={href:'https://test.example/Game-Launcher-HTML/gps.html?private=1'};
const runtime={URL,document:{currentScript:{src:'https://test.example/Game-Launcher-HTML/core/applications.js?v=3'}}};
vm.runInNewContext(browserSource(),runtime);
vm.runInNewContext(history,{window:{NexusApps:runtime.NexusApps,addEventListener:(n,f)=>events[n]=f},location,localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
assert.equal(runtime.NexusApps.byLocation(location.href).id,'gps');
assert.equal(runtime.NexusApps.byLocation('https://evil.example/Game-Launcher-HTML/gps.html'),null);
const list=JSON.parse(store.get(key));assert.deepEqual(list.map(e=>e.path),['gps.html','creation-assets.html','arcade.html']);assert.equal(store.get('game-save'),'keep');assert(!store.get(key).includes('private'));const before=store.get(key);events.pageshow({persisted:false});assert.equal(store.get(key),before);
const sw=read('kitchen-sw.js'),shell=JSON.parse(sw.match(/const shell=(\[[^\n]+\])\.map/)[1]);for(const f of ['core/applications.js?v=3','nexus-history.js?v=3'])assert(shell.indexOf(f)>=0&&shell.indexOf(f)<18);assert(sw.includes('bens-kitchen-offline-v21'));
console.log('Application IDs, metadata, hierarchy, generated nav/shortcuts/roadmaps, local history compatibility and offline assets verified');

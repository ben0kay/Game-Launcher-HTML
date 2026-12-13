'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const pages=[
 ['arcade.html','arcade/arcade.css',['arcade/catalog.js','arcade/art.js','arcade/app.js']],
 ['recipes.html','kitchen/kitchen.css',['kitchen/data.js','kitchen/app.js']],
 ['gps.html','gps/gps.css',['gps/app.js']],
 ['watchlist.html','watchlist/watchlist.css',['watchlist/app.js']],
 ['prompt-toolbox.html','toolbox/toolbox.css',['toolbox/templates.js','toolbox/app.js']]
];
for(const [page,css,files] of pages){
 const h=read(page);assert(!/<style\b[^>]*>/.test(h),page+' inline CSS');assert(!/<script\s*>/.test(h),page+' inline script');
 const cssLink=h.indexOf('href="'+css+'?v='+(page==='arcade.html'?'platforms01':page==='recipes.html'?'nav09':'core06')+'"');assert(cssLink>h.indexOf('href="core/themes.css?v=1"'),page+' CSS order');
 assert(read(css).length>100);
 const deferred=page==='arcade.html';let previous=h.indexOf(deferred?'<head>':'<body');for(const file of files){const version=file==='arcade/catalog.js'?'gpt-starfall01':file==='arcade/art.js'?'gpt-starfall01':file==='arcade/app.js'?'mig03':file==='gps/app.js'?'route7':file==='kitchen/app.js'?'nav09':'core06';const tag='<script src="'+file+'?v='+version+'"'+(deferred?' defer':'')+'></script>',next=h.indexOf(tag);assert(next>previous,page+' script order '+file);assert.equal(h.split(tag).length,2);previous=next;new vm.Script(read(file),{filename:file});}
 assert(previous<h.indexOf(deferred?'</head>':'</body>'),page+' script placement');
}
const ctx=vm.createContext({});for(const f of ['arcade/catalog.js','arcade/art.js'])new vm.Script(read(f)).runInContext(ctx);
assert(new vm.Script('Array.isArray(GAMES)&&GAMES.length>0&&typeof DEVELOPMENT==="object"&&typeof ART==="object"&&typeof IDEAS_PREAMBLE==="string"').runInContext(ctx));
assert(new vm.Script('new Set(GAMES.map(g=>g.id)).size===GAMES.length').runInContext(ctx));
const kitchen=vm.createContext({});new vm.Script(read('kitchen/data.js')).runInContext(kitchen);
assert(new vm.Script('Array.isArray(recipes)&&recipes.length>0&&typeof art==="object"').runInContext(kitchen));
const toolbox=vm.createContext({});new vm.Script(read('toolbox/templates.js')).runInContext(toolbox);
assert(new vm.Script('Array.isArray(TEMPLATES)&&TEMPLATES.length>0').runInContext(toolbox));
assert(read('watchlist.html').indexOf('src="nexus-data.js?v=1"')<read('watchlist.html').indexOf('src="watchlist/app.js?v=core06"'));
const gps=read('gps.html'),maplibre=gps.indexOf('maplibre-gl.js'),matcher=gps.indexOf('src="gps/route-matcher.js?'),gpsApp=gps.indexOf('src="gps/app.js?');assert(maplibre>=0&&maplibre<matcher&&matcher<gpsApp,'GPS dependency order');new vm.Script(read('gps/route-matcher.js'));
const sw=read('kitchen-sw.js');new vm.Script(sw);
const list=JSON.parse(sw.match(/const shell=(\[[^\n]+\])\.map/)[1]);
for(const f of ['kitchen/kitchen.css','kitchen/data.js','kitchen/app.js','core/navigation-path.css','core/navigation-path.js']){const n=list.indexOf(f+'?v='+(f==='kitchen/data.js'?'core06':f.startsWith('core/')?'2':'nav09'));assert(n>=0&&n<18,f+' must be in required offline precache');}
assert(sw.includes('bens-kitchen-offline-v15')&&sw.includes('shell.slice(0,18)')&&sw.includes('shell.slice(18)'));
for(const f of ['core/ui-components.json','core/responsive-registry.json'])for(const b of JSON.parse(read(f)).bindings){assert(!pages.some(([p])=>p===b.path),'Stale inline binding '+b.id);}
const {app}=require('../core/application-registry.cjs');
for(const [id,css] of [['utility-toolbox','utility/utility.css'],['stock-market','markets/markets.css']]){
 const a=app(id),h=read(a.href),version=id==='stock-market'?'3':'2',footer=h.match(/<footer class="portal-app-footer">[\s\S]*?<\/footer>/);
 assert(footer&&footer[0].includes('class="portal-roadmap-button" href="'+a.roadmap+'"'),id+' standard roadmap footer');
 assert(footer[0].includes('Development Roadmap')&&footer[0].includes("Ben's Nexus · "+a.name),id+' footer label');
 assert(h.includes('href="'+css+'?v='+version+'"')&&h.includes('href="core/portal-footer.css?v=1"'),id+' modular CSS');
 assert(h.indexOf('href="'+css+'?v='+version+'"')<h.indexOf('href="core/portal-footer.css?v=1"'),id+' shared footer CSS cascade');
 assert(!/<style\b[^>]*>/.test(h)&&!/<script\s*>/.test(h),id+' no inline CSS or JS');
 assert(read(css).length>100&&read(a.roadmap).includes('roadmap/roadmap.css'));
}
assert(read('core/portal-footer.css').includes('.portal-app-footer .portal-roadmap-button'));
assert(read('core/check.cjs').includes("'utility','markets'"));
console.log('Seven modular portal shells, script syntax and ordering, catalogue data, registry paths and kitchen required precache verified');

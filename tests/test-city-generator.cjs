'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const {app,links,directory}=require('../core/application-registry.cjs'),{routes}=require('../core/navigation-registry.cjs'),{renderPage}=require('../core/navigation-renderer.cjs');
const tool=app('city'),road=app('city-roadmap');
assert.equal(tool.parent,'terrain');assert.equal(road.parent,tool.id);assert.equal(tool.roadmap,road.href);
assert(links('studio').some(([href])=>href===tool.href));assert(directory().some(a=>a.id===tool.id));
for(const file of [tool.href,road.href]){const h=read(file);assert.equal(renderPage(file,h),h);assert.equal(routes[file][2].active,tool.href);}
const page=read(tool.href),plan=read(road.href);
assert(page.includes('PLANNED TOOL'));assert(page.includes('href="'+road.href+'"'));assert(page.includes('No generation engine'));
const ids=[...plan.matchAll(/<details class="road-phase" id="(city-\d+)"/g)].map(m=>m[1]);
assert.deepEqual(ids,Array.from({length:12},(_,i)=>'city-'+String(i+1).padStart(2,'0')));
for(const id of ids)assert(plan.includes('href="#'+id+'"'));
assert.equal([...plan.matchAll(/class="road-status planned"/g)].length,12);
assert(plan.includes('data-road-stat="planned">12</strong>'));assert(plan.includes('data-road-stat="implemented">0</strong>'));
assert(read('nexus-roadmap.html').includes('href="'+road.href+'"'));
console.log('City Generator route, active parent, planned workspace and 12-phase roadmap verified.');

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {groups,routes}=require('../core/navigation-registry.cjs'),{renderPage,nav}=require('../core/navigation-renderer.cjs');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
for(const group of Object.values(groups)){assert(group.links.length>0);assert.equal(new Set(group.links.map(l=>l[0])).size,group.links.length);for(const [href] of group.links)assert(Object.hasOwn(routes,href),'Unregistered navigation target: '+href)}
assert(Object.keys(routes).length>=23);
for(const [file,specs] of Object.entries(routes)){
 const html=read(file);
 assert.equal(renderPage(file,html),html,file+' navigation must be generated');
 for(const spec of specs){
  const g=groups[spec.group];assert(g.links.every(([href])=>fs.existsSync(path.join(root,href))),file);
  const markup=nav(spec);assert.equal([...markup.matchAll(/aria-current=/g)].length,spec.active===null?0:1,file);
 }
 const mutated=html.replace(/(<nav class="portal-nav"[^>]*><a[^>]*>)[^<]+(<\/a>)/,'$1STALE$2');
 assert.notEqual(mutated,html);assert.equal(renderPage(file,mutated),html,file+' stale nav should regenerate');
}
assert.equal(routes['science-lab.html'][2].active,'science-lab.html');
assert.equal(routes['creation-terrain-roadmap.html'][2].active,'creation-studio.html');
assert.equal(routes['news-roadmap.html'][1].active,null);
assert(read('recipes.html').includes('<header class="portal-header"'));
assert(read('kitchen-sw.js').includes('"recipes.html"'));
assert(!read('recipes.html').includes('core/navigation-renderer.cjs'));
assert.throws(()=>renderPage('unknown.html',''));
console.log('Central navigation parity, active states, targets, regeneration and offline HTML verified');

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const Path=require('../core/navigation-path.js');
const {groups,routes}=require('../core/navigation-registry.cjs'),{renderPage,nav}=require('../core/navigation-renderer.cjs');
const {relativeLink}=require('../core/portal-paths.cjs');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
for(const group of Object.values(groups)){assert(group.links.length>0);assert.equal(new Set(group.links.map(l=>l[0])).size,group.links.length);for(const [href] of group.links)assert(Object.hasOwn(routes,href.split('#')[0]),'Unregistered navigation target: '+href)}
assert(Object.keys(routes).length>=23);
for(const [file,specs] of Object.entries(routes)){
 const html=read(file);
 assert.equal(renderPage(file,html),html,file+' navigation must be generated');
 const pathGroups=[...html.matchAll(/data-nexus-path-group="([^"]+)" data-nexus-path-parent="([^"]+)"/g)];
 assert.equal(pathGroups.length,specs.length-1,file+' branch groups');
 for(let i=1;i<specs.length;i++){assert.equal(pathGroups[i-1][1],specs[i].group);assert.equal(pathGroups[i-1][2],specs.slice(0,i).reverse().find(s=>s.active!==null).group);}
 assert.equal(html.includes('core/navigation-path.css?v=2'),specs.length>1);assert.equal(html.includes('core/navigation-path.js?v=2'),specs.length>1);
 if(specs.length>1){const scripts=[...html.matchAll(/<script src="([^"]+)" (?:data-nexus-page="[^"]+" )?defer><\/script>/g)].map(m=>m[1]);assert.equal(scripts[0],relativeLink(file,'core/performance.js?v=2'));assert.equal(scripts[1],relativeLink(file,'core/navigation-path.js?v=2'));}
 for(const spec of specs){
  const g=groups[spec.group];assert(g.links.every(([href])=>fs.existsSync(path.join(root,href.split('#')[0]))),file);
  const markup=nav(spec);assert.equal([...markup.matchAll(/aria-current=/g)].length,spec.active===null?0:1,file);
 }
 const mutated=html.replace(/(<nav class="portal-nav"[^>]*><a[^>]*>)[^<]+(<\/a>)/,'$1STALE$2');
 assert.notEqual(mutated,html);assert.equal(renderPage(file,mutated),html,file+' stale nav should regenerate');
}
assert.equal(routes['science-lab.html'][2].active,'science-lab.html');
assert.equal(routes['creation-terrain-roadmap.html'][2].active,'creation-studio.html');
assert.equal(routes['news-roadmap.html'][1].active,null);
assert.equal(routes['recipes.html'][1].group,'recipes');
assert.deepEqual(groups.tools.links.map(([href,label])=>[href,label]),[['utility-toolbox.html','Utility Toolbox'],['techdesk/index.html','TechDesk'],['gps.html','GPS']]);
assert(groups.main.links.some(([href,label])=>href==='utility-toolbox.html'&&label==='Tools'));assert(!groups.main.links.some(([href])=>['gps.html','techdesk/index.html'].includes(href)));
for(const [file,active,local] of [['utility-toolbox.html','utility-toolbox.html','utilities'],['utility-toolbox-roadmap.html','utility-toolbox.html','utilities'],['techdesk/index.html','techdesk/index.html','techdesk'],['techdesk/roadmap.html','techdesk/index.html','techdesk'],['gps.html','gps.html',null]]){const specs=routes[file];assert.equal(specs[0].active,'utility-toolbox.html');assert.equal(specs[1].group,'tools');assert.equal(specs[1].active,active);assert.equal(specs[2]?.group,local||undefined);}
const kitchen=read('recipes.html'),app=read('kitchen/app.js');
assert(kitchen.includes('href="recipes.html#recipes" id="recipeTab" aria-controls="recipeView" aria-current="page"'));
assert(kitchen.includes('href="recipes.html#groceries" id="groceryTab" aria-controls="groceryView"'));
assert(kitchen.includes('id="groceryBadge"')&&!kitchen.includes('class="kitchen-nav"'));
assert(app.includes('history.pushState(null,"",hash)')&&app.includes('window.addEventListener("hashchange",syncKitchenLocation)')&&app.includes('active.setAttribute("aria-current","page")'));
assert(read('recipes.html').includes('<header class="portal-header"'));
assert(read('kitchen-sw.js').includes('"recipes.html"'));
assert(!read('recipes.html').includes('core/navigation-renderer.cjs'));
assert.throws(()=>renderPage('unknown.html',''));
assert.deepEqual(Path.placement(200,300,800),{offset:50,pointer:150});
assert.deepEqual(Path.placement(25,300,800),{offset:0,pointer:25});
assert.deepEqual(Path.placement(790,300,800),{offset:500,pointer:286});
assert.deepEqual(Path.placement(70,400,400),{offset:0,pointer:70});
console.log('Central navigation parity, active states, targets, regeneration and offline HTML verified');

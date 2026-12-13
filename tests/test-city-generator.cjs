'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const {app,links,directory}=require('../core/application-registry.cjs'),{routes}=require('../core/navigation-registry.cjs'),{renderPage}=require('../core/navigation-renderer.cjs');
const tool=app('city'),road=app('city-roadmap');
assert.equal(tool.parent,'terrain');assert.equal(road.parent,tool.id);assert.equal(tool.roadmap,road.href);
assert(links('studio').some(([href])=>href===tool.href));assert(directory().some(a=>a.id===tool.id));
for(const file of [tool.href,road.href]){const h=read(file);assert.equal(renderPage(file,h),h);assert.equal(routes[file][2].active,tool.href);}
const page=read(tool.href),plan=read(road.href);
assert(page.includes('CREATION STUDIO · CITY-01'));assert(page.includes('href="'+road.href+'"'));assert(page.includes('id="city-canvas"'));
const ids=[...plan.matchAll(/<details class="road-phase" id="(city-\d+)"/g)].map(m=>m[1]);
assert.deepEqual(ids,Array.from({length:12},(_,i)=>'city-'+String(i+1).padStart(2,'0')));
for(const id of ids)assert(plan.includes('href="#'+id+'"'));
assert(/id="city-01"[\s\S]*?class="road-status implemented"/.test(plan));
const summaries=[...plan.matchAll(/<details class="road-phase"[^>]*><summary>([\s\S]*?)<\/summary>/g)];
for(const status of ['planned','implemented','partial'])assert(plan.includes('data-road-stat="'+status+'">'+summaries.filter(m=>m[1].includes('road-status '+status)).length+'</strong>'));
assert(read('nexus-roadmap.html').includes('href="'+road.href+'"'));
const D=require('../creation/city-data.js'),C=require('../creation/city-core.js'),R=require('../creation/city-renderer.js');
assert.equal(Object.keys(D.presets).length,5);
assert.deepEqual(C.normalize({seed:'',width:-10,depth:99999,spacing:0}),{...D.defaults,width:500,depth:4000,spacing:60});
assert.deepEqual(C.normalize({preset:'downtown'}).width,D.presets.downtown.width);
function validate(m){
 const nodes=new Map(m.nodes.map(n=>[n.id,n])),edges=new Set(),adj=new Map(m.nodes.map(n=>[n.id,[]]));
 assert.equal(nodes.size,m.nodes.length);
 for(const r of m.roads){assert(nodes.has(r.from)&&nodes.has(r.to));const k=[r.from,r.to].sort().join(':');assert(!edges.has(k));edges.add(k);adj.get(r.from).push(r.to);adj.get(r.to).push(r.from);const a=nodes.get(r.from),b=nodes.get(r.to);assert(r.length>0&&Math.abs(r.length-Math.hypot(a.x-b.x,a.z-b.z))<1e-8);}
 const seen=new Set([m.nodes[0].id]),queue=[m.nodes[0].id];for(let i=0;i<queue.length;i++)for(const n of adj.get(queue[i]))if(!seen.has(n)){seen.add(n);queue.push(n)}assert.equal(seen.size,m.nodes.length);
 assert.equal(new Set(m.blocks.map(b=>b.id)).size,m.blocks.length);
 for(const b of m.blocks){assert(b.width>0&&b.depth>0&&b.x>=0&&b.z>=0&&b.x+b.width<=m.bounds.maxX&&b.z+b.depth<=m.bounds.maxZ);assert(D.uses.some(u=>u.id===b.use));}
 assert.equal(Object.values(m.stats.useCounts).reduce((a,b)=>a+b,0),m.blocks.length);
 assert(Math.abs(m.stats.blockArea+m.stats.roadArea-m.stats.area)<1e-6);
}
for(const preset of Object.keys(D.presets)){const m=C.generate({preset,seed:'repeatable'});assert.deepEqual(m,C.generate({preset,seed:'repeatable'}));assert.notEqual(m.signature,C.generate({preset,seed:'different'}).signature);validate(m);}
const large=C.generate({width:4000,depth:4000,spacing:60,roadWidth:30,variation:60});validate(large);assert(large.blocks.length<5000);
const a={zoom:1,x:0,z:0},p=R.worldAt(R.camera(large,700,500,a),150,240),next=R.zoomAt(large,700,500,a,2,150,240),q=R.worldAt(R.camera(large,700,500,next),150,240);assert(Math.abs(p.x-q.x)<1e-8&&Math.abs(p.z-q.z)<1e-8);
for(const id of ['layout','roads','districts','display']){assert(page.includes('id="city-tab-'+id+'"'));assert(page.includes('id="city-pane-'+id+'"'));}
const scripts=['city-data','city-core','city-renderer','city-app'];let last=-1;for(const f of scripts){const n=page.indexOf('creation/'+f+'.js?v=city01');assert(n>last);last=n}
assert(page.includes('id="city-auto" checked'));assert(page.includes('Detailed statistics'));assert.equal([...page.matchAll(/data-city-size="\d+"/g)].length,3);
console.log('City routes, roadmap, presets, deterministic graph, bounds, statistics and camera verified.');

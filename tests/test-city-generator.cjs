'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const {app,links,directory}=require('../core/application-registry.cjs'),{routes}=require('../core/navigation-registry.cjs'),{renderPage}=require('../core/navigation-renderer.cjs');
const tool=app('city'),road=app('city-roadmap');
assert.equal(tool.parent,'terrain');assert.equal(road.parent,tool.id);assert.equal(tool.roadmap,road.href);
assert(links('studio').some(([href])=>href===tool.href));assert(directory().some(a=>a.id===tool.id));
for(const file of [tool.href,road.href]){const h=read(file);assert.equal(renderPage(file,h),h);assert.equal(routes[file][2].active,tool.href);}
const page=read(tool.href),plan=read(road.href);
assert(page.includes('CREATION STUDIO · CITY-02'));assert(page.includes('href="'+road.href+'"'));assert(page.includes('id="city-canvas"'));
const ids=[...plan.matchAll(/<details class="road-phase" id="(city-\d+)"/g)].map(m=>m[1]);
assert.deepEqual(ids,Array.from({length:12},(_,i)=>'city-'+String(i+1).padStart(2,'0')));
for(const id of ids)assert(plan.includes('href="#'+id+'"'));
assert(/id="city-01"[^>]*>[\s\S]*?<summary>[\s\S]*?class="road-status implemented"/.test(plan));assert(/id="city-02"[^>]*>[\s\S]*?<summary>[\s\S]*?class="road-status implemented"/.test(plan));
const traffic=plan.match(/<details class="road-phase" id="city-08"[\s\S]*?<\/details>/)[0];
for(const suffix of ['a','b','c','d','e'])assert(traffic.includes('id="city-08'+suffix+'"'));
assert(traffic.includes('road-status planned'));assert(traffic.includes('OFF by default'));assert(traffic.includes('No vehicle simulation or vehicle draw work while off'));assert(traffic.includes('independently of the simulation'));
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
 for(const r of m.roads){assert(nodes.has(r.from)&&nodes.has(r.to));const k=[r.from,r.to].sort().join(':');assert(!edges.has(k));edges.add(k);adj.get(r.from).push(r.to);adj.get(r.to).push(r.from);const a=nodes.get(r.from),b=nodes.get(r.to);assert(r.length>0&&Math.abs(r.length-r.points.slice(1).reduce((sum,p,i)=>sum+Math.hypot(p[0]-r.points[i][0],p[1]-r.points[i][1]),0))<1e-8);assert.deepEqual(r.points[0],[a.x,a.z]);assert.deepEqual(r.points.at(-1),[b.x,b.z]);assert(D.roadClasses[r.kind]);assert(r.lanes>=2&&r.width>0);}
 const seen=new Set([m.nodes[0].id]),queue=[m.nodes[0].id];for(let i=0;i<queue.length;i++)for(const n of adj.get(queue[i]))if(!seen.has(n)){seen.add(n);queue.push(n)}assert.equal(seen.size,m.nodes.length);
 assert.equal(new Set(m.blocks.map(b=>b.id)).size,m.blocks.length);
 for(const b of m.blocks){assert(b.width>0&&b.depth>0&&b.x>=0&&b.z>=0&&b.x+b.width<=m.bounds.maxX&&b.z+b.depth<=m.bounds.maxZ);assert(D.uses.some(u=>u.id===b.use));}
 assert.equal(Object.values(m.stats.useCounts).reduce((a,b)=>a+b,0),m.blocks.length);
 assert(m.stats.connected&&m.stats.roadAreaEstimated);assert(m.stats.roadArea>=0&&m.stats.roadArea<=m.stats.area);assert(m.stats.blockArea<=m.stats.area+1e-6);assert(Math.abs(Object.values(m.stats.roadClassLengths).reduce((a,b)=>a+b,0)-m.stats.roadLength)<1e-6);
}
for(const preset of Object.keys(D.presets)){const m=C.generate({preset,seed:'repeatable'});assert.deepEqual(m,C.generate({preset,seed:'repeatable'}));assert.notEqual(m.signature,C.generate({preset,seed:'different'}).signature);validate(m);}
const large=C.generate({width:4000,depth:4000,spacing:60,roadWidth:30,variation:60});validate(large);assert(large.blocks.length<6000);
const a={zoom:1,x:0,z:0},p=R.worldAt(R.camera(large,700,500,a),150,240),next=R.zoomAt(large,700,500,a,2,150,240),q=R.worldAt(R.camera(large,700,500,next),150,240);assert(Math.abs(p.x-q.x)<1e-8&&Math.abs(p.z-q.z)<1e-8);
for(const id of ['layout','roads','districts','display']){assert(page.includes('id="city-tab-'+id+'"'));assert(page.includes('id="city-pane-'+id+'"'));}
const scripts=['city-data','city-roads','city-core','city-renderer','city-app'];let last=-1;for(const f of scripts){const n=page.indexOf('creation/'+f+'.js?v=city02');assert(n>last);last=n}
assert(page.includes('id="city-auto" checked'));assert(page.includes('Detailed statistics'));assert.equal([...page.matchAll(/data-city-size="\d+"/g)].length,3);

// Spatially indexed segment test: non-adjacent polyline segments may not cross or touch
// except at common endpoints; a T junction must be split into graph edges.
function checkCrossings(m){
 const bins=new Map(),size=100;
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const same=(a,b)=>Math.abs(a[0]-b[0])<1e-7&&Math.abs(a[1]-b[1])<1e-7;
 const on=(a,b,p)=>Math.abs(cross(a,b,p))<1e-7&&p[0]>=Math.min(a[0],b[0])-1e-7&&p[0]<=Math.max(a[0],b[0])+1e-7&&p[1]>=Math.min(a[1],b[1])-1e-7&&p[1]<=Math.max(a[1],b[1])+1e-7;
 for(const r of m.roads)for(let k=1;k<r.points.length;k++){
  const a=r.points[k-1],b=r.points[k],seg={a,b};assert(!same(a,b),'zero length segment');
  const tested=new Set();
  for(let x=Math.floor(Math.min(a[0],b[0])/size);x<=Math.floor(Math.max(a[0],b[0])/size);x++)for(let z=Math.floor(Math.min(a[1],b[1])/size);z<=Math.floor(Math.max(a[1],b[1])/size);z++){
   const key=x+','+z,list=bins.get(key)||[];
   for(const t of list){if(tested.has(t))continue;tested.add(t);const c=t.a,d=t.b;
    assert(!(cross(a,b,c)*cross(a,b,d)<-1e-10&&cross(c,d,a)*cross(c,d,b)<-1e-10),'unsplit crossing');
    for(const [p,u,v] of [[c,a,b],[d,a,b],[a,c,d],[b,c,d]])assert(!on(u,v,p)||same(u,p)||same(v,p),'unsplit touching or overlap');
   }list.push(seg);bins.set(key,list);
  }
 }
}
for(const layout of Object.keys(D.layouts)){
 for(const [width,depth] of [[500,500],[4000,500],[500,4000],[4000,4000],[1600,1200]]){
  const m=C.generate({layout,width,depth,seed:'crossing-test',spacing:60,density:150,curvature:100,variation:60,roadWidth:8,collectorWidth:12,arterialWidth:16});validate(m);checkCrossings(m);
  assert(m.roads.every(r=>r.points.every(p=>p[0]>=0&&p[1]>=0&&p[0]<=width&&p[1]<=depth)));
 }
 const m=C.generate({layout,seed:'repeatable'});assert.deepEqual(m,C.generate({layout,seed:'repeatable'}));assert.equal(m.settings.layout,layout);
}
assert(C.generate({layout:'organic',curvature:100}).roads.some(r=>r.points.length>2));
assert(C.generate({layout:'radial'}).blocks.some(b=>b.id==='b-center'));
assert(C.generate({layout:'grid',width:2000,depth:2000}).roads.some(r=>r.kind==='local'));
assert(C.generate({layout:'grid',width:2000,depth:2000}).roads.some(r=>r.kind==='collector'));
assert(C.generate({layout:'grid',width:2000,depth:2000}).roads.some(r=>r.kind==='arterial'));
assert(C.generate({density:150}).roads.length>C.generate({density:50}).roads.length);
assert(page.includes('id="city-layout"'));assert(page.includes('id="city-hierarchyView"'));
console.log('CITY-02 layouts, hierarchy, deterministic graph, planar intersections, bounds, statistics and camera verified.');

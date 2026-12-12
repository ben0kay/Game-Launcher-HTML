'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js');
const Geometry=require('../games/gpt-theme-park/assets/models/geometry.js'),Facilities=require('../games/gpt-theme-park/assets/models/facilities.js'),Codex=require('../games/gpt-theme-park/ui/codex/asset-codex.js');
const id='research_centre',item=M.items[id];
assert.deepEqual([item.w,item.h],[6,4]);assert(M.assetAvailability(M.defaults(),id).available);
assert(M.catalogue.facilities.groups.find(g=>g.key==='staff').ids.includes(id));
assert(M.buildingTags(id).includes('Staff only'));assert(!item.service&&!item.ride&&!item.recruitment&&!item.staffRest);
assert(M.canFavorite(id));
assert(Codex.content(M).categories.flatMap(c=>c.groups.flatMap(g=>g.assets)).some(a=>a.id===id));
for(let rot=0;rot<4;rot++){
 const s=M.defaults(),cash=s.cash,r=M.place(s,id,8,8,rot);assert(r.ok,r.reason);
 const b=r.build,f=M.footprint(id,8,8,rot);
 assert.deepEqual([f.w,f.h],rot%2?[4,6]:[6,4]);
 assert.equal(s.cash,cash-item.cost);assert(M.usesFrontage(id)&&M.shopFront(b));assert(M.maintainable(b));
 assert(M.constructing(b));assert.equal(b.completesAt,s.minutes+16);
 assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);
 assert(!M.place(s,'tree',8,8).ok);
 s.minutes=b.completesAt;assert(M.finishConstruction(s.builds,s.minutes));assert(!M.constructing(b));
 assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);
}
let verts=[];const geo=Geometry.create(()=>verts),builder=Facilities.create(geo,M).models[id];
function mesh(part){verts=[];builder.build({x:0,z:0,part});assert(verts.length>0);assert(verts.every(Number.isFinite));return verts.slice()}
const complete=mesh(null),shell=mesh('station'),finish=mesh('track'),site=mesh('site');
assert.deepEqual(complete,[...shell,...finish]);assert(site.length<shell.length);
for(const vertices of [complete,shell,finish,site])for(let i=0;i<vertices.length;i+=10)for(let rot=0;rot<4;rot++){
 const x=vertices[i],y=vertices[i+1],z=vertices[i+2],a=rot*Math.PI/2;
 const X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a);
 assert(Math.abs(X)<=(rot%2?4:6)+1e-8&&Math.abs(Z)<=(rot%2?6:4)+1e-8&&y>=0&&y<=item.height+1e-8,'mesh fits rotated footprint/height');
}
console.log('Research Centre: catalogue, availability, placement, four rotations, assembly mesh, condition and saves passed.');

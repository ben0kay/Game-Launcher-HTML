'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const Geo=require('../games/gpt-theme-park/assets/models/geometry.js');
const Parking=require('../games/gpt-theme-park/assets/models/environment/parking.js');
const Roads=require('../games/gpt-theme-park/assets/models/environment/roads.js');
const Art=require('../games/gpt-theme-park/assets/models/environment/transport-sites.js');
const Render=require('../games/gpt-theme-park/rendering/transport-construction.js');
const I=M.infrastructure;
let vertices=[];
const geo=Geo.create(()=>vertices),roads=Roads.create(geo,M,()=>{});
const art=Art.create(geo,M,(x,z)=>geo.box(x,0,z,.1,3,.1,'#344e68'),Parking.create,roads.coachStop);
function triangles(values){const out=[];for(let i=0;i<values.length;i+=30)out.push(values.slice(i,i+30).join(','));return out.sort()}
for(const site of [...M.MAP.transportSites,...M.MAP.pedestrianBridges]){
 vertices=[];art.drawSite(site);const whole=triangles(vertices);
 const pieces=[];
 for(const [part] of Render.profile(site)){vertices=[];art.drawSite(site,part);assert(vertices.length>0,site.id+' empty part');assert(vertices.every(Number.isFinite));pieces.push(...triangles(vertices))}
 assert.deepEqual(pieces.sort(),whole,site.id+' stage union equals full mesh');
}
const park=M.defaults(),lot='parking-south-a',bridge='bridge-south-a',coach='coach-main-west';
const empty=I.constructingAssets(park);assert.equal(empty.length,0);
assert(I.purchase(park,lot).ok);const active=I.constructingAssets(park);assert.deepEqual(active.map(x=>x.id),[lot,bridge]);assert.equal(I.constructingAssets(park),active);
assert(I.purchase(park,coach).ok);assert.notEqual(I.constructingAssets(park),active);
let uploaded=0,released=0,draws=[],visible=true;
const r=Render.create(I,art,{upload(make){vertices=[];make();assert(vertices.length);return {id:++uploaded}},releaseMesh(){released++}});
const draw=(p,motion=true)=>{draws=[];r.draw(p,(mesh,...args)=>draws.push({id:mesh.id,y:args[5]?.y??0}),()=>visible,motion);return draws};
const start=park.minutes;assert.equal(draw(park).length,0);assert(r.animating());assert.equal(uploaded,0);
park.minutes=start+15;visible=false;assert.equal(draw(park).length,0);assert.equal(uploaded,0);assert(!r.animating());
visible=true;const early=draw(park).slice();assert(early.length>0);assert(early.some(x=>x.y>0));const n=uploaded;assert.deepEqual(draw(park),early,'paused clock unchanged');assert.equal(uploaded,n);
const restored=M.normalize(JSON.parse(JSON.stringify(park)));const before=I.status(restored,lot).progress;assert.equal(before,I.status(park,lot).progress);
draw(restored,false);assert(!r.animating());assert(draws.every(x=>x.y===0));assert(released>=n);
restored.minutes=start+30;assert(I.finishConstruction(restored));assert.equal(I.status(restored,coach).state,'completed');assert.deepEqual(I.constructingAssets(restored).map(s=>s.id),[lot,bridge]);draw(restored);
restored.minutes=start+60;assert(I.finishConstruction(restored));assert.equal(draw(restored).length,0);assert.equal(I.constructingAssets(restored).length,0);assert(!r.animating());assert.equal(released,uploaded);assert.deepEqual(I.completedAssets(restored).map(s=>s.id),[lot,bridge,coach]);assert.equal(M.PARKING_SLOTS.length,72);assert.deepEqual(M.FRONTAGE.coachStops,[53]);
r.clear();assert.equal(released,uploaded);
console.log('GATE-06B.3B: staged full-mesh parity, cached active list, culling, pause, reduced motion, save restoration and static handoff passed.');

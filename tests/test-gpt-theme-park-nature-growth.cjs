'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),G=require('../games/gpt-theme-park/rendering/scenery-growth.js');
for(const id of ['tree','pine','birch','maple','palm','flower','roses','tulips','sunflowers','flower_island','shrub','hedge','topiary','ornamental_grass','hedge_row'])assert(M.buildingTagIds(id).includes('nature'),id);
for(const id of ['bench','fountain','statue','garden_gazebo','lily_pond'])assert(!M.buildingTagIds(id).includes('nature'),id);
const Registry=require('../games/gpt-theme-park/assets/registry.js'),definitions=require('../games/gpt-theme-park/assets/definitions.js');
const nature=definitions.filter(item=>item.tags?.includes('nature'));
assert(nature.length>=15);
for(const item of nature){assert.equal(M.items[item.id].placementEffect,'grow');assert(G.eligible(M.items[item.id]),item.id)}
for(const item of definitions.filter(i=>!i.tags?.includes('nature')&&!i.placementEffect))assert.equal(G.eligible(M.items[item.id]),item.cat==='scenery',item.id);
const sample={...definitions.find(i=>i.id==='tree'),id:'test_nature'};
const raw=Object.freeze(sample),resolved=Registry.create([raw]).items[raw.id];
assert.equal(raw.placementEffect,undefined);assert.equal(resolved.placementEffect,'grow');assert(G.eligible(resolved));
const optOut=Registry.create([{...sample,placementEffect:'none'}]).items[sample.id];
assert.equal(optOut.placementEffect,'none');assert(!G.eligible(optOut));
const explicit=Registry.create([{...sample,tags:[],placementEffect:'grow'}]).items[sample.id];
assert(G.eligible(explicit));
assert.equal(Registry.create([{...sample,tags:[]}]).items[sample.id].placementEffect,'drop');
assert.throws(()=>Registry.create([{...sample,placementEffect:'unknown'}]),/Invalid placement effect/);
const building=definitions.find(i=>i.id==='carousel');
assert(!G.eligible(Registry.create([{...building,tags:['nature']}]).items[building.id]));
assert.throws(()=>Registry.create([{...building,placementEffect:'grow'}]),/Invalid placement effect/);
for(const item of nature){
 const park=M.defaults(),placed=M.place(park,item.id,10,10,1);
 assert(placed.ok,item.id);
 const effect=G.create();assert(effect.add(placed.build,M.items[item.id],0));
 assert.equal(effect.frame(0).entries[0].build,placed.build);
 assert.deepEqual(M.normalize(structuredClone(park)),park);
}
const park=M.defaults(),b=M.place(park,'tree',10,10).build;assert(b);
const fx=G.create();assert(!fx.add(b,M.items.tree,0,false));assert.equal(fx.frame(0),null);
assert(fx.add(b,M.items.tree,0));const first=fx.frame(2000); // First frame may be much later than placement.
assert.equal(first.entries[0].scale,G.scaleAt(0));
let mid;for(let t=2100;t<=2700;t+=100)mid=fx.frame(t);assert.equal(first.id,mid.id);assert(first.entries[0].scale<mid.entries[0].scale);assert.equal(G.scaleAt(1),1);
const s=.4,p=G.poseAt(21,21,s);assert(Math.abs(p.x+p.side[0]*21-21)<1e-8);assert(Math.abs(p.z+p.forward[2]*21-21)<1e-8);
let uploads=0,releases=0,draws=0;
const cache=G.meshes({upload(fn){fn();return {count:3,id:++uploads}},release(){releases++},footprint:M.footprint,build(){}});
cache.sync(first);cache.sync(mid);assert.equal(uploads,1);cache.draw(mid,(mesh,a,progress,spin,pivot,tint,pose)=>{assert(mesh);assert(pose.up[1]>0);draws++},b);assert.equal(draws,1);
let final;for(let t=2800;t<=3400;t+=100)final=fx.frame(t);assert.equal(final,null);cache.sync(null);assert.equal(releases,1);
assert(fx.add(b,M.items.tree,4000));assert.equal(fx.frame(4000,false),null);assert.equal(fx.frame(4001),null);
for(let i=0;i<G.MAX_ACTIVE+5;i++)fx.add({id:'tree',x:i,z:0,rot:0},M.items.tree,2000);
assert.equal(fx.frame(2000).entries.length,G.MAX_ACTIVE);fx.clear();assert.equal(fx.frame(2001),null);
assert.deepEqual(M.normalize(structuredClone(park)),park);
console.log('Nature tags, growth timeline, cached meshes, placement preference and saves passed.');

// Explicit opt-in overrides the OS-derived default, consistently with path placement.
assert.equal(M.prefs(null,true).pathMotion,false);
assert.equal(M.prefs({pathMotion:true},true).pathMotion,true);
const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../games/gpt-theme-park/app.js'),'utf8');
assert(source.includes('growthFX.add(r.build,item,performance.now(),settings.pathMotion);'));
assert(source.includes('growthFX.frame(now,settings.pathMotion)'));
const delayed=G.create();delayed.add(b,M.items.tree,0);const seed=delayed.frame(5000);assert.equal(seed.entries[0].scale,G.scaleAt(0));
const afterGap=delayed.frame(15000);assert(afterGap&&afterGap.entries[0].scale<.2);
console.log('Explicit placement preference and delayed-frame growth regressions passed.');

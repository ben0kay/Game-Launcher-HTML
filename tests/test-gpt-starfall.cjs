'use strict';
const assert=require('node:assert/strict');
const C=require('../games/gpt-starfall/data/config.js'), R=require('../games/gpt-starfall/core/random.js'), W=require('../games/gpt-starfall/world/generator.js'), S=require('../games/gpt-starfall/world/session.js'), K=require('../games/gpt-starfall/rendering/camera.js');
const a=W.generate({seed:'starfall-test',theme:'verdant',count:100}),b=W.generate({seed:'starfall-test',theme:'xenon',count:100});
assert.deepEqual(a.grid,b.grid);assert.deepEqual(a.elevation,b.elevation);assert.deepEqual(a.sectors,b.sectors);
const c=W.generate({seed:'different',count:60});assert.notDeepEqual(a.grid,c.grid);
for(const world of [a,c,W.generate({seed:'large',count:160})]){
 assert.ok(C.sectorCounts.includes(world.sectors.length));assert.equal(new Set(world.sectors.map(s=>s.id)).size,world.sectors.length);
 assert.equal(new Set(world.sectors.map(s=>s.factionId)).size,6);
 assert.equal(world.sectors.reduce((n,s)=>n+s.area,0),world.grid.filter(i=>i>=0).length);
 const byId=new Map(world.sectors.map(s=>[s.id,s]));
 for(const s of world.sectors){assert.ok(s.area>0);assert.ok(Number.isFinite(s.elevation));assert.equal(W.sectorAt(world,s.x,s.y).id,s.id);for(const id of s.neighborIds)assert.ok(byId.get(id).neighborIds.includes(s.id));}
 assert.equal(W.sectorAt(world,-1,0),null);assert.equal(W.sectorAt(world,NaN,0),null);
 const session=S.create(world);session.select(world.sectors[0].id);assert.deepEqual(session.neighbors().map(s=>s.id),world.sectors[0].neighborIds);assert.equal(session.select('missing'),null);
}
const camera=K.create(384,240);camera.resize(900,600);const p=camera.world(450,300);camera.zoom(2,450,300);assert.deepEqual(camera.world(450,300),p);const screen=camera.screen(100,70),q=camera.world(screen.x,screen.y);assert.ok(Math.abs(q.x-100)<1e-9&&Math.abs(q.y-70)<1e-9);
assert.equal(R.hash('abc'),R.hash('abc'));
console.log('GPT Starfall generation, adjacency, selection and camera checks passed.');

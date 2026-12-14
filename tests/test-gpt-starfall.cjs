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

const T=require('../games/gpt-starfall/world/terrain.js'), M=require('../games/gpt-starfall/rendering/terrain-mesh.js'), P=require('../games/gpt-starfall/rendering/terrain-style.js');
const w=W.generate({seed:C.defaultSeed,count:100});assert.equal(w.theme,'xenon');assert.equal(w.generationVersion,4);
assert.ok(w.water.some(x=>x===2),'inland lake');assert.ok(w.water.some(x=>x===1),'ocean');assert.ok(w.elevation.some(h=>h>C.snowline),'snow elevations');assert.ok(w.ravines.some(x=>x>.6),'ravines');
for(let i=0;i<w.grid.length;i++)assert.equal(w.grid[i]<0,w.water[i]>0);
const inland=T.classifyWater(new Float32Array([0,0,0,0,0,0,1,1,1,0,0,1,0,1,0,0,1,1,1,0,0,0,0,0,0]),5,5,.12);assert.equal(inland[12],2);assert.equal(inland[0],1);
const mesh=M.create(w,2),bounds=M.bounds(w);assert.equal(mesh.width,bounds.width);assert.equal(mesh.height,bounds.height);assert.ok(mesh.cells.some(i=>i>=0));assert.ok(mesh.cells.every(i=>i>=-1&&i<w.grid.length));assert.equal(mesh.pick(-1,0),-1);assert.equal(mesh.pick(NaN,0),-1);
let correct=0;for(const s of w.sectors){const q=mesh.project(s.x+.5,s.y+.5),i=mesh.pick(q.x,q.y);if(i>=0&&w.grid[i]===w.sectors.indexOf(s))correct++;}assert.ok(correct>60,'visible elevated site hit testing');
const flat={width:8,height:8,elevation:new Float32Array(64).fill(C.seaLevel)},f=M.create(flat,3);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const q=f.project(x+.5,y+.5);assert.equal(f.pick(q.x,q.y),y*8+x);}
const palette=P.create(w);assert.equal(palette.colors.length,w.width*w.height*3);assert.ok(palette.pixel(0).every(Number.isFinite));
console.log('STAR-02 terrain, lake classification, mesh projection, picking and materials checks passed.');

// Keep continental relief close to the original 300/4800 world ratio.
assert.ok(C.relief.heightScale/Math.sqrt(C.width*C.height)<.085,'avoid towering mountains');
assert.ok(C.relief.pitch>=30&&C.relief.pitch<=40);
assert.ok(mesh.surfaceY.every(Number.isFinite));
const snow=w.elevation.filter(h=>h>C.snowline).length,land=w.water.filter(x=>x===0).length;
assert.ok(snow/land<.25,'snow should be restricted to high country');
assert.ok(w.water[0]===1&&w.water[w.width-1]===1,'ocean corners');
console.log('STAR-02B proportion and surface interpolation checks passed.');

for(const seed of ['starfall-test','different','large','xenon-77','42']){const w=W.generate({seed,count:100});const snow=w.elevation.filter(h=>h>C.snowline).length,land=w.water.filter(v=>v===0).length;assert.ok(snow>0&&snow/land<.25,seed+' snow coverage');}

const V=require('../games/gpt-starfall/rendering/vegetation.js');
const trees=V.generate(w);assert.ok(trees.length>0&&trees.length<=C.vegetation.maxTrees);
assert.deepEqual(trees,V.generate(w));assert.notDeepEqual(trees,V.generate(c));
for(const t of trees){assert.equal(w.water[t.cell],0);assert.ok(w.elevation[t.cell]>=C.vegetation.minElevation&&w.elevation[t.cell]<=C.vegetation.maxElevation);}
const before=mesh.depth.slice(),forest=V.rasterize(w,mesh,trees);
assert.equal(forest.length,mesh.rw*mesh.rh*4);assert.ok(forest.some((v,i)=>i%4===3&&v===255));assert.deepEqual(mesh.depth,before);
assert.ok(Number.isFinite(mesh.project(10.5,10.5).depth));assert.ok(Number.isFinite(palette.detail(0,1.4,2.2)));
assert.ok(C.relief.rasterScale>=6&&C.relief.desktopRasterScale>=C.relief.rasterScale);
console.log('STAR-02C deterministic pine groves, raster depth isolation and surface detail checks passed.');

function componentSizes(values,match,width){
 const seen=new Uint8Array(values.length),sizes=[];
 for(let i=0;i<values.length;i++){
  if(seen[i]||!match(values[i]))continue;
  const queue=[i];seen[i]=1;
  for(let k=0;k<queue.length;k++){const z=queue[k],x=z%width;for(const j of [x?z-1:-1,x<width-1?z+1:-1,z-width,z+width])if(j>=0&&j<values.length&&!seen[j]&&match(values[j])){seen[j]=1;queue.push(j);}}
  sizes.push(queue.length);
 }
 return sizes;
}
for(const seed of [C.defaultSeed,'starfall-test','different','large','xenon-77','42']){
 const terrain=T.generate(seed),mountains=componentSizes(terrain.elevation,h=>h>.58,C.width),lakes=componentSizes(terrain.water,v=>v===2,C.width);
 assert.ok(mountains.filter(n=>n>=12).length>=10,seed+' separate mountain areas');
 assert.ok(Math.max(...mountains)<1000,seed+' no giant massif');
 assert.ok(lakes.filter(n=>n>=8).length>=6,seed+' separate lakes');
}
assert.ok(C.vegetation.heightMax<=1.1,'miniature conifers');
console.log('STAR-02D continental relief, multiple enclosed lakes and scenery scale checks passed.');

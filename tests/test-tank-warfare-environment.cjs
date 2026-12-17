'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const {createWorld,roadDistance}=await import('../games/tank-warfare/src/world-data.mjs');
 const {meadowHabitat}=await import('../games/tank-warfare/src/environment/habitat.mjs');
 const {SHRUB_STYLE}=await import('../games/tank-warfare/src/environment/shrub-data.mjs');
 const {sampleGrassCell}=await import('../games/tank-warfare/src/environment/grass-data.mjs');
 const a=createWorld(),b=createWorld();
 assert.deepEqual(a.shrubs,b.shrubs);assert(a.shrubs.length>100&&a.shrubs.length<=SHRUB_STYLE.max);
 assert.equal(new Set(a.shrubs.map(s=>s.id)).size,a.shrubs.length);
 for(const s of a.shrubs){assert(s.passThrough);assert(!a.blocked(s.x,s.z,2.8));assert(a.querySoftVegetation(s.x,s.z).some(v=>v.id===s.id));assert(roadDistance(s.x,s.z)>=SHRUB_STYLE.roadClearance);}
 assert(a.rocks.some(r=>r.scale>r.baseScale));for(const r of a.rocks)assert(Math.abs(r.scale-r.baseScale*(r.baseScale<=1.25?1.2:1))<1e-9);
 let lo=1,hi=0;for(let x=-300;x<=300;x+=10)for(let z=-300;z<=300;z+=10){const d=meadowHabitat(x,z).density;assert(d>=.23&&d<=1+1e-9);lo=Math.min(lo,d);hi=Math.max(hi,d);}
 assert(hi-lo>.5);
 const all=sampleGrassCell(1,-1,24,1400,'near'),prefix=sampleGrassCell(1,-1,24,200,'near');assert.deepEqual(all.slice(0,prefix.length),prefix);assert(all.every(v=>roadDistance(v.x,v.z)>3.5));
 console.log('Meadow habitat, soft vegetation index and rock scaling passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});

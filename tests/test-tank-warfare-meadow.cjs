'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const {createDispersion,arcadeSpread}=await import('../games/tank-warfare/src/vehicle/dispersion.mjs');
 const {meadowPattern}=await import('../games/tank-warfare/src/environment/meadow-pattern.mjs');
 const {createWorld}=await import('../games/tank-warfare/src/world-data.mjs');
 const d=createDispersion();assert.equal(d.radius(),12);
 for(let i=0;i<60;i++)d.update(13.5,1/60);assert(d.radius()>50);
 assert(arcadeSpread(d.radius(),1080,57)>arcadeSpread(12,1080,57));
 for(let i=0;i<120;i++)d.update(0,1/60);assert(d.radius()<13);
 d.fired();d.update(0,.1);assert(d.radius()>13);d.reset();assert.equal(d.radius(),12);
 for(let x=-480;x<=480;x+=20)for(let z=-480;z<=480;z+=20){const p=meadowPattern(x,z);assert.deepEqual(p,meadowPattern(x,z));assert(Object.values(p).every(Number.isFinite));assert(Math.abs(p.u-x)<=4.5&&Math.abs(p.v-z)<=4.5);assert(p.dry>=0&&p.dry<=1);}
 const w=createWorld();assert.equal(w.shrubs.length,360);assert(w.shrubs.some(s=>s.concealmentEligible&&s.height>=3&&s.radius>=2.5));
 for(const s of w.shrubs){assert(s.passThrough);assert(!w.blocked(s.x,s.z,2.8));assert(w.querySoftVegetation(s.x,s.z).some(q=>q.id===s.id));}
 console.log('Tank Warfare arcade accuracy, meadow variation and shrub checks passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});

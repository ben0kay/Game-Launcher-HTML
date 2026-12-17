'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const d=await import('../games/tank-warfare/src/environment/grass-data.mjs');
 const {VEGETATION_STYLE:V,GRASS_PROFILES:P}=await import('../games/tank-warfare/src/environment/vegetation-config.mjs');
 const w=await import('../games/tank-warfare/src/world-data.mjs');
 for(const q of Object.keys(P)){
  const p=P[q];assert(p.nearStart<p.nearEnd&&p.nearEnd<p.farStart&&p.farStart<p.farEnd);assert(p.nearCount<=V.nearCapacity&&p.farCount<=V.farCapacity);
  for(const x of [-310,-49,-.01,0,12,23.99,24,310])for(const z of [-310,-1,0,23.99,310]){
   const plan=d.grassPlan(x,z,q);assert(plan.near.length<=V.nearPool);assert.equal(new Set(plan.near.map(c=>c.key)).size,plan.near.length);
   assert(plan.far.every(c=>c.distance<=p.farEnd+V.prefetch));
  }
 }
 assert.equal(V.treeHeight,1.18);
 const a=d.sampleGrassCell(1,-1,V.nearCell,V.nearCapacity,'near'),b=d.sampleGrassCell(1,-1,V.nearCell,V.nearCapacity,'near');assert.deepEqual(a,b);assert(a.length>0&&a.length<=V.nearCapacity);
 const prefix=d.sampleGrassCell(1,-1,V.nearCell,200,'near');assert.deepEqual(a.slice(0,prefix.length),prefix);
 for(const e of d.sampleGrassCell(0,0,V.nearCell,V.nearCapacity,'near')){assert(w.roadDistance(e.x,e.z)>3.5);assert(Number.isFinite(e.y));assert(e.x>=0&&e.x<V.nearCell&&e.z>=0&&e.z<V.nearCell);}
 console.log('Grass deterministic placement, road clearance, budgets and distance profiles passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const w=await import('../games/tank-warfare/src/world-data.mjs'),a=await import('../games/tank-warfare/src/vehicle/aim-state.mjs'),g=await import('../games/tank-warfare/src/environment/grass-data.mjs');
 assert.equal(w.WORLD.size,960);assert.equal(w.WORLD.limit,470);
 const world=w.createWorld();assert(!world.blocked(0,0));assert(world.blocked(w.WORLD.limit+30,0));assert(world.shrubs.every(s=>s.passThrough&&!world.blocked(s.x,s.z,2.8)));
 for(const q of ['low','medium','high'])for(let x=-470;x<=470;x+=17)for(let z=-470;z<=470;z+=17){const p=g.grassPlan(x,z,q);assert(p.near.length<=81&&p.far.length<=225);}
 const outer=g.sampleGrassCell(18,17,24,1400,'near');assert(outer.length>0);assert(outer.every(v=>Math.abs(v.x)<=479&&Math.abs(v.z)<=479));
 const aim=a.createAimState();a.updateAim(aim,Math.PI/2,.2,1/60);assert(aim.yaw>0&&aim.yaw<.04&&aim.pitch>0);
 assert(a.triggerShot(aim));assert(!a.triggerShot(aim));assert.equal(aim.recoil,1);
 for(let i=0;i<120;i++)a.updateAim(aim,Math.PI/2,.2,1/60);
 assert.equal(aim.cooldown,0);assert(Math.abs(aim.kick)<.01&&aim.recoil<.01&&Math.abs(aim.yaw-Math.PI/2)<.001);
 const hit=a.traceGround({x:0,y:10,z:0},{x:0,y:-1,z:0},()=>0,470);assert(hit.hit&&Math.abs(hit.distance-10)<.03);
 const miss=a.traceGround({x:0,y:10,z:0},{x:0,y:1,z:0},()=>0,470,100);assert(!miss.hit&&miss.distance===100);
 const entered=a.traceGround({x:490,y:10,z:0},{x:-.8,y:-.1,z:0},()=>0,470,150);assert(entered.hit&&entered.x<470);
 const root=path.join(__dirname,'../games/tank-warfare'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),main=fs.readFileSync(path.join(root,'src/main.mjs'),'utf8');
 for(const m of main.matchAll(/\$\('([^']+)'\)/g))assert(html.includes('id="'+m[1]+'"'),m[1]);
 console.log('Tank Warfare expanded range, aim, recoil, terrain trace and pool limits passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});

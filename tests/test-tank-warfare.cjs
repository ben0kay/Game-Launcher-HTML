'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const w=await import('../games/tank-warfare/src/world-data.mjs'),d=await import('../games/tank-warfare/src/drive.mjs');
 const world=w.createWorld(),again=w.createWorld();assert.deepEqual(world.trees,again.trees);assert.deepEqual(world.rocks,again.rocks);
 assert.equal(world.blocked(0,0),false);assert.equal(world.blocked(w.WORLD.limit+30,0),true);
 assert.equal(world.blocked(world.trees[0].x,world.trees[0].z),true);
 const s=d.resetState(),input={forward:true,reverse:false,left:false,right:false,brake:false};
 for(let i=0;i<180;i++)d.step(s,input,world,1/60);assert(s.z>5);assert(s.speed<=d.VEHICLE.maxForward);
 const before=s.speed;for(let i=0;i<90;i++)d.step(s,{...input,forward:false,brake:true},world,1/60);assert(s.speed<before);assert.equal(s.speed,0);
 const pivot=d.resetState();for(let i=0;i<60;i++)d.step(pivot,{...input,forward:false,left:true},world,1/60);assert(pivot.yaw>0);assert.equal(pivot.x,0);assert.equal(pivot.z,0);
 const blocked=d.resetState();for(let i=0;i<100;i++)d.step(blocked,input,{blocked:()=>true},1/60);assert.equal(blocked.z,0);
 assert(Object.values(d.pose(s)).every(Number.isFinite));console.log('Tank Warfare world and drive invariants passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});

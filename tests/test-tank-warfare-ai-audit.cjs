'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const {createWorld}=await import('../games/tank-warfare/src/world-data.mjs');
 const {createTeams,playerSpawn}=await import('../games/tank-warfare/src/teams/team-state.mjs');
 const {step}=await import('../games/tank-warfare/src/drive.mjs');
 const {selectTeamLOD}=await import('../games/tank-warfare/src/teams/team-lod.mjs');
 assert.equal(selectTeamLOD(95,'far'),'near');assert.equal(selectTeamLOD(110,'far'),'far');assert.equal(selectTeamLOD(110,'near'),'near');assert.equal(selectTeamLOD(121,'near'),'far');
 for(const moving of [false,true]){
  const w=createWorld(),p=playerSpawn(),t=createTeams(w);t.reset(p);
  const duration=moving?120:360,stats=t.agents.map(()=>({distance:0,idle:0,maxIdle:0}));
  for(let i=0;i<duration*20;i++){
   if(moving)for(let k=0;k<3;k++){step(p,{forward:true,reverse:false,left:i%240<35,right:i%240>=120&&i%240<155,brake:false},t.playerCollision,1/60);t.updatePlayer(p);}
   t.advance(p);
   for(let j=0;j<t.agents.length;j++){const a=t.agents[j],s=stats[j],d=Math.hypot(a.x-a.prevX,a.z-a.prevZ);s.distance+=d;s.idle=d<.01?s.idle+1:0;s.maxIdle=Math.max(s.maxIdle,s.idle);
    assert(!w.blocked(a.x,a.z,1.95));assert(Math.hypot(a.x-p.x,a.z-p.z)>=6.799);
    for(let k=j+1;k<t.agents.length;k++)assert(Math.hypot(a.x-t.agents[k].x,a.z-t.agents[k].z)>=6.799);
   }
  }
  assert(stats.every(s=>s.distance>duration*3&&s.maxIdle<500));
 }
 console.log('Tank Warfare long-run AI mobility, separation, player interaction and LOD checks passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});

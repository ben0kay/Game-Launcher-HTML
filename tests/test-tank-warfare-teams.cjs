'use strict';
const assert=require('node:assert/strict');
(async()=>{
 const {createWorld}=await import('../games/tank-warfare/src/world-data.mjs');
 const {createTeamRoster,createTeams,playerSpawn}=await import('../games/tank-warfare/src/teams/team-state.mjs');
 const {advanceEdgeCamera}=await import('../games/tank-warfare/src/rendering/camera-response.mjs');
 const w=createWorld(),roster=createTeamRoster(),p=playerSpawn(),teams=createTeams(w);
 assert.equal(roster.length,40);assert.equal(roster.filter(a=>a.team==='blue').length,20);assert.equal(roster.filter(a=>a.team==='red').length,20);assert.equal(roster.filter(a=>a.player).length,1);assert(roster.every(a=>!w.blocked(a.x,a.z,3.4)));
 assert(w.buildings.length>=2);assert(w.buildings.every(b=>b.slopeRange<=1.05&&w.blocked(b.x,b.z)));
 teams.reset(p);assert.equal(teams.agents.length,39);const starts=teams.agents.map(a=>[a.x,a.z]),moved=new Set();
 for(let i=0;i<2400;i++){teams.advance(p);for(let j=0;j<teams.agents.length;j++){const a=teams.agents[j];assert(!w.blocked(a.x,a.z,1.95));if(Math.hypot(a.x-starts[j][0],a.z-starts[j][1])>10)moved.add(a.id);for(let k=j+1;k<teams.agents.length;k++){const b=teams.agents[k];assert(Math.hypot(a.x-b.x,a.z-b.z)>=4.64);}}}
 assert.equal(moved.size,39);teams.reset(p);assert(teams.agents.every((a,i)=>a.x===starts[i][0]&&a.z===starts[i][1]));
 let a={orbit:0,elevation:.36};for(let i=0;i<180;i++)a=advanceEdgeCamera(a.orbit,a.elevation,-1,1,1/60);assert(a.orbit>2);assert.equal(a.elevation,.09);
 a={orbit:0,elevation:.36};for(let i=0;i<180;i++)a=advanceEdgeCamera(a.orbit,a.elevation,1,-1,1/60);assert(a.orbit< -2);assert.equal(a.elevation,1.05);
 assert.deepEqual(advanceEdgeCamera(0,.36,0,0,1),{orbit:0,elevation:.36});
 console.log('Tank Warfare teams, buildings, roaming, reset and edge camera passed.');
})().catch(e=>{console.error(e);process.exitCode=1;});

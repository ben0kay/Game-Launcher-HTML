'use strict';
const fs=require('node:fs'),path=require('node:path');
function runFxChecks(files){
  const assert=(v,m)=>{if(!v)throw Error(m);};
  const run=(key,name,deps={})=>new Function(...Object.keys(deps),files[key]+"\nreturn "+name+";")(...Object.values(deps));
  for(const [k,s] of Object.entries(files))if(k.endsWith(".js"))new Function(s);
  const D=run("engine.js","Deadgrid"),DeadgridEncounterData=run("content/encounters.js","DeadgridEncounterData"),DeadgridPursuit=run("simulation/combat/pursuit.js","DeadgridPursuit"),C=run("simulation/combat/encounter.js","DeadgridCombat",{DeadgridEncounterData,DeadgridPursuit});
  const events=[],w=D.createWorld(),e=C.create(w,D.collision,1,DeadgridEncounterData.cargoYard,(kind)=>events.push(kind),(()=>{let i=0;return ()=>i++%2?0:1;})());
  const a=e.shotAngle(0,1,1),max=3.25*Math.PI/180;assert(Math.abs(a-max)<1e-8,"Spread max incorrect");
  const normal=D.createWorld(),aim={x:1000,y:normal.player.y};
  D.step(normal,{x:0,y:0,aim,fire:true},1/120);assert(normal.bullets.length&&normal.bullets[0].vy===0,"Baseline simulation accuracy changed");
  D.step(w,{x:0,y:0,aim,fire:true},1/120,e);assert(w.bullets.length&&Math.abs(w.bullets[0].vy)>0,"3D spread not applied");
  for(let i=0;i<120*3;i++)e.tick(1/120);
  for(const k of ["shot","riftCharge","riftEmerge","riftCollapse"])assert(events.includes(k),"Missing event "+k);
  assert(events.filter(k=>k==="shot").length===2,"Repeated shot events");
  const M=run("rendering/3d/mesh.js","DeadgridMesh3D"),A=run("rendering/3d/combat-models.js","DeadgridCombatModels3D",{DeadgridEncounterData}),B=run("rendering/3d/models.js","DeadgridModels3D");
  const camera=D.createCamera(w.player);camera.width=3000;camera.height=2000;
  const solid=new M.Mesh(),glow=new M.Mesh(),snapshot=JSON.stringify(w);
  A.draw(solid,glow,w,camera);B.effects(solid,glow,w,D.weapon);
  assert(solid.data.length>0&&glow.data.length>0&&[...solid.data,...glow.data].every(Number.isFinite),"Invalid effect mesh");
  assert(JSON.stringify(w)===snapshot,"Effects mutate simulation");
  const exitWorld=D.createWorld(),exitSession=C.create(exitWorld,D.collision,1,DeadgridEncounterData.cargoYard,(kind)=>events.push(kind));
  exitSession.state.phase="exit";exitSession.state.portals.push({id:1,x:100,y:100,age:1.7,warmup:1.1,collapse:.65,emerged:true});
  const n=events.length;exitSession.tick(.1);
  assert(exitSession.state.portals.length===0&&events[n]==="riftCollapse","Last portal froze after exit activation");
  let contexts=0,starts=0,stops=0;
  const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
  function node(){return {gain:param(),frequency:param(),Q:param(),pan:param(),connect(){},disconnect(){},start(){starts++;},stop(){stops++;}};}
  class FakeAudio {
    constructor(){contexts++;this.state="running";this.sampleRate=8000;this.currentTime=0;this.destination={};}
    createGain(){return node();}createOscillator(){return node();}createBufferSource(){return node();}createBiquadFilter(){return node();}createStereoPanner(){return node();}
    createBuffer(_,n){const data=new Float32Array(n);return {getChannelData(){return data;}};}
    resume(){this.state="running";return Promise.resolve();}suspend(){this.state="suspended";return Promise.resolve();}
  }
  const Audio=run("audio/combat-audio.js","DeadgridAudio"),audio=Audio.create(FakeAudio),p={x:0,y:0};
  audio.play("shot",p,p);assert(contexts===0&&starts===0,"Menu audio not lazy");
  audio.setEnabled(true);assert(contexts===1,"Audio did not unlock");
  for(const k of ["shot","riftCharge","riftEmerge","riftCollapse","exitOpen"])audio.play(k,p,p);
  assert(starts>=15,"Missing sound layers");
  const prior=starts;audio.setMuted(true);audio.play("shot",p,p);assert(starts===prior,"Muted audio played");
  audio.setMuted(false);audio.setVisible(false);audio.play("shot",p,p);assert(starts===prior,"Hidden audio played");
  audio.setVisible(true);audio.play("shot",p,p);assert(starts>prior,"Audio did not resume");
  const after=starts;audio.setEnabled(false);audio.play("shot",p,p);assert(starts===after&&stops>=starts,"Audio cleanup failed");
  return {spreadDegrees:a*180/Math.PI,events:events.length,meshVertices:(solid.data.length+glow.data.length)/7,audioVoices:starts};
}
const root=path.join(__dirname,'..','games','deadgrid-gpt');
const files=Object.fromEntries(["engine.js","app.js","index.html","content/encounters.js","simulation/combat/encounter.js","simulation/combat/pursuit.js","rendering/3d/combat-models.js","rendering/3d/mesh.js","rendering/3d/models.js","audio/combat-audio.js"].map(f=>[f,fs.readFileSync(path.join(root,f),'utf8')]));
console.log('Deadgrid GPT effects:',runFxChecks(files));

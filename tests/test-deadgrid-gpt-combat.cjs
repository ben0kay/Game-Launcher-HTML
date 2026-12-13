'use strict';
const fs=require('node:fs'),path=require('node:path');
function runChecks(files){
  const assert=(v,msg)=>{if(!v)throw Error(msg);};
  const exec=(s,n,d={})=>new Function(...Object.keys(d),s+"\nreturn "+n+";")(...Object.values(d));
  for(const [k,s] of Object.entries(files))if(k.endsWith(".js"))new Function(s);
  const D=exec(files["engine.js"],"Deadgrid"),DeadgridEncounterData=exec(files["content/encounters.js"],"DeadgridEncounterData"),DeadgridPursuit=exec(files["simulation/combat/pursuit.js"],"DeadgridPursuit");
  const C=exec(files["simulation/combat/encounter.js"],"DeadgridCombat",{DeadgridEncounterData,DeadgridPursuit});
  const dt=1/120,w=D.createWorld(),session=C.create(w,D.collision),s=session.state;
  assert(!D.createWorld().combat,"2D has encounter");
  assert(s.total===12&&s.health===100&&!s.exit.active,"Wrong initial state");
  for(let i=0;i<100;i++)session.tick(dt);
  assert(s.portals.length>0&&s.enemies.length===0,"Portal warmup missing");
  for(let i=0;i<150;i++)session.tick(dt);
  assert(s.enemies.length>0&&s.spawned>0,"Portal did not produce enemy");
  const e=s.enemies[0],hp=e.hp;session.trace(e.x-60,e.y,100,0,.1);
  assert(e.hp===hp,"Cover must block hit");
  session.trace(e.x-60,e.y,100,0,Infinity);assert(e.hp===hp-20,"Bullet hit failed");
  let frames=0;
  while(s.phase==="combat"&&frames++<120*90){
    for(const target of [...s.enemies])for(let j=0;j<Math.ceil(target.maxHp/20);j++)session.trace(target.x,target.y,1,0,Infinity);
    session.tick(dt);
    if(s.kills<s.total)assert(!s.exit.active,"Premature exit");
  }
  assert(s.phase==="exit"&&s.kills===12&&s.spawned===12&&s.exit.active,"Wave never clears");
  session.tick(dt);assert(s.phase==="exit","Exit completed without entering");
  w.player.x=s.exit.x;w.player.y=s.exit.y;session.tick(dt);assert(s.phase==="complete","Exit entry failed");
  const next=C.create(D.createWorld(),D.collision,2);assert(next.state.total===16&&next.state.health===100,"Wave advance failed");
  const targetWorld=D.createWorld(),target=C.create(targetWorld,D.collision),p=targetWorld.player;
  target.state.enemies.push({id:999,type:"husk",x:p.x+60,y:p.y,radius:12,hp:60,maxHp:60,speed:86,angle:0,walk:0,attack:0,hit:0,emerge:0});
  for(let i=0;i<100;i++)D.step(targetWorld,{x:0,y:0,aim:{x:p.x+200,y:p.y},fire:true},dt,target);
  assert(target.state.kills===1&&target.state.enemies.length===0,"Real minigun did not kill enemy");
  target.state.enemies.push({id:1000,type:"husk",x:p.x+24,y:p.y,radius:12,hp:60,maxHp:60,speed:86,angle:0,walk:0,attack:0,hit:0,emerge:0});
  for(let i=0;i<120*9;i++)target.tick(dt);
  assert(target.state.phase==="dead"&&target.state.health===0,"Melee death failed");
  const nav=DeadgridPursuit.create(w.map,D.collision,12);nav.rebuild(384,352);
  assert(nav.reachable(1450,1160),"Exit disconnected");
  const simple={width:320,height:320,tile:32,spawn:{x:64,y:160},blocks:[{x:128,y:64,w:64,h:192,z:40}]};
  const field=DeadgridPursuit.create(simple,D.collision,12);field.rebuild(64,160);
  let x=250,y=160;
  for(let i=0;i<800&&Math.hypot(x-64,y-160)>20;i++){const q=field.target(x,y,64,160),d=Math.hypot(q.x-x,q.y-y)||1;const nx=x+(q.x-x)/d*Math.min(2,d),ny=y+(q.y-y)/d*Math.min(2,d);if(!D.collision.blocked(simple,nx,y,12))x=nx;if(!D.collision.blocked(simple,x,ny,12))y=ny;}
  assert(Math.hypot(x-64,y-160)<=20,"Enemy navigation failed at "+x+","+y);
  const M=exec(files["rendering/3d/mesh.js"],"DeadgridMesh3D"),A=exec(files["rendering/3d/combat-models.js"],"DeadgridCombatModels3D",{DeadgridEncounterData});
  const solid=new M.Mesh(),glow=new M.Mesh(),cam=D.createCamera(p);cam.width=2000;cam.height=1200;
  const snapshot=JSON.stringify(targetWorld);A.draw(solid,glow,targetWorld,cam);
  assert(solid.data.length>0&&glow.data.length>0&&[...solid.data,...glow.data].every(Number.isFinite),"Invalid encounter geometry");
  assert(JSON.stringify(targetWorld)===snapshot,"Renderer changed combat state");
  assert(files["app.js"].includes("resetScene(active, 1)")&&files["app.js"].includes("Deadgrid.step(world, sampleInput(), tick, encounter)"),"Mode gate missing");
  return {waveKills:s.kills,frames,enemyRoute:true,playerDeath:true,exitEntry:true,meshVertices:(solid.data.length+glow.data.length)/7};
}
const root=path.join(__dirname,'..','games','deadgrid-gpt');
const files=Object.fromEntries(["engine.js","app.js","index.html","render.js","content/encounters.js","simulation/combat/pursuit.js","simulation/combat/encounter.js","rendering/3d/combat-models.js","rendering/3d/renderer.js","rendering/3d/mesh.js","rendering/3d/models.js","rendering/3d/mode.js","ui/combat-hud.js"].map(f=>[f,fs.readFileSync(path.join(root,f),'utf8')]));
console.log('Deadgrid GPT combat:',runChecks(files));

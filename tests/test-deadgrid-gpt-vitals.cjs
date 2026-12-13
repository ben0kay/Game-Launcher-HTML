'use strict';
const fs=require('node:fs'),path=require('node:path');
function runVitalsChecks(f){
  const assert=(v,m)=>{if(!v)throw Error(m);};
  const load=(k,n,d={})=>new Function(...Object.keys(d),f[k]+"\nreturn "+n+";")(...Object.values(d));
  const D=load("engine.js","Deadgrid"),DeadgridEncounterData=load("content/encounters.js","DeadgridEncounterData"),DeadgridPursuit=load("simulation/combat/pursuit.js","DeadgridPursuit"),V=load("simulation/combat/vitals.js","DeadgridVitals"),W=load("content/weapons.js","DeadgridWeapons"),C=load("simulation/combat/encounter.js","DeadgridCombat",{DeadgridEncounterData,DeadgridPursuit});
  const map={width:2400,height:1600,tile:64,spawn:{x:500,y:500},blocks:[]};
  const dt=1/120,def={...DeadgridEncounterData.cargoYard,initialDelay:1000};
  const make=(m=map)=>{const w=D.createWorld(m),c=C.create(w,D.collision,1,def,null,()=>.5,W,V.create);return {w,c,s:c.state};};
  const a=make(),b=D.createWorld(map);
  for(let i=0;i<120;i++){D.step(a.w,{x:1,y:0,sprint:true},dt,a.c);D.step(b,{x:1,y:0,sprint:true},dt);}
  const dist=w=>Math.hypot(w.player.x-500,w.player.y-500);
  assert(Math.abs(dist(a.w)/dist(b)-1.28)<.001,"Sprint speed or base movement changed");
  assert(Math.abs(a.s.stamina-78)<.001,"Stamina drain");
  for(let i=0;i<120;i++)D.step(a.w,{x:0,y:0,sprint:true},dt,a.c);
  assert(a.s.stamina>78,"Idle sprint drained stamina");
  for(let i=0;i<650;i++)D.step(a.w,{x:-1,y:0,sprint:true},dt,a.c);
  // Exhaustion and recovery independently of map bounds.
  const state={},v=V.create(state,W,def.sprint);
  v.movement(true,true);v.finishMovement(100,5);
  assert(state.stamina===0&&v.movement(true,true)===1,"Exhaustion fails");
  for(let i=0;i<120;i++){v.movement(false,false);v.finishMovement(0,dt);}
  assert(state.stamina>0,"Stamina doesn't recover");
  const gun=make(),s=gun.s,world=gun.w;
  for(let i=0;i<40;i++){world.cooldown=0;D.step(world,{x:0,y:0,aim:{x:1000,y:500},fire:true},dt,gun.c);}
  assert(s.magazines.mg.rounds===0&&s.magazines.mg.reload>0,"Minigun mag doesn't empty");
  const count=world.bullets.length;world.cooldown=0;D.step(world,{x:0,y:0,aim:{x:1000,y:500},fire:true},dt,gun.c);
  assert(world.bullets.length<=count,"Shot during reload");
  gun.c.selectWeapon("scatter");world.cooldown=0;D.step(world,{x:0,y:0,aim:{x:1000,y:500},fire:true},dt,gun.c);
  assert(s.magazines.scatter.rounds===5&&s.magazines.rail.rounds===4,"Ammo not per weapon or pellets consumed separately");
  assert(gun.c.reload(),"Manual reload failed");
  for(let i=0;i<180;i++)D.step(world,{x:0,y:0},dt,gun.c);
  assert(s.magazines.mg.rounds===40&&s.magazines.scatter.rounds===6,"Reload completion failed");
  const enemy=(id,type,x,y)=>{const t=DeadgridEncounterData.enemies[type];return {id,type,x,y,radius:t.radius,speed:t.speed,hp:t.hp,maxHp:t.hp,angle:0,walk:0,hit:0,attack:0,emerge:0};};
  const melee=make();let e=enemy(1,"husk",525,500);melee.s.enemies.push(e);
  melee.c.tick(dt);assert(e.wind>0&&melee.s.health===100,"No windup");
  for(let i=0;i<12;i++)melee.c.tick(dt);
  assert(e.attackPose<0&&melee.s.health===100,"Windup pose or early damage");
  for(let i=0;i<20;i++)melee.c.tick(dt);
  assert(melee.s.health===88&&e.attackPose>0,"Strike didn't damage exactly once");
  const dodge=make();dodge.s.enemies.push(enemy(2,"husk",525,500));dodge.c.tick(dt);dodge.w.player.x=400;
  for(let i=0;i<30;i++)dodge.c.tick(dt);
  assert(dodge.s.health===100,"Strike followed player out of reach");
  const recoil=make();e=enemy(3,"husk",570,500);recoil.s.enemies.push(e);
  recoil.c.trace(500,500,100,0,Infinity,{damage:1,knockback:45,vx:1,vy:0,pierce:0});
  recoil.c.tick(dt);assert(e.x>570&&e.kx>0,"Hit didn't move enemy back");
  const heavy=make();const big=enemy(4,"bulwark",570,500);heavy.s.enemies.push(big);
  heavy.c.trace(500,500,100,0,Infinity,{damage:1,knockback:45,vx:1,vy:0,pierce:0});
  assert(big.kx<45*.4,"Heavy enemy resistance missing");
  const wall=make({...map,blocks:[{x:583,y:450,w:64,h:100}]});e=enemy(5,"husk",570,500);wall.s.enemies.push(e);
  wall.c.trace(500,500,90,0,Infinity,{damage:1,knockback:145,vx:1,vy:0,pierce:0});
  for(let i=0;i<30;i++){wall.c.tick(dt);assert(!D.collision.blocked(wall.w.map,e.x,e.y,e.radius),"Knockback crossed wall");}
  const M=load("rendering/3d/mesh.js","DeadgridMesh3D"),A=load("rendering/3d/combat-models.js","DeadgridCombatModels3D",{DeadgridEncounterData});
  const camera=D.createCamera(melee.w.player);camera.width=1200;camera.height=800;
  for(const type of ["husk","skitter","bulwark"]){
    const e=enemy(6,type,540,500);melee.s.enemies=[e];let meshes=[];
    for(const pose of [-1,0,1]){e.attackPose=pose;const m=new M.Mesh(),g=new M.Mesh();A.draw(m,g,melee.w,camera);assert(m.data.length&&m.data.every(Number.isFinite),"Bad attack mesh "+type);meshes.push(JSON.stringify(m.data));}
    assert(new Set(meshes).size===3,"Identical attack poses "+type);
  }
  const nodes=new Map();function node(id){if(!nodes.has(id))nodes.set(id,{hidden:true,textContent:"",max:100,value:0,querySelector:node});return nodes.get(id);}
  const H=load("ui/combat-hud.js","DeadgridCombatHud").create(node("root"),node("vitals"));
  H.update(s);assert(node("[data-meter=ammo]").value===6&&!node("vitals").hidden,"HUD ammo mismatch");
  H.update(null);assert(node("vitals").hidden,"HUD not hidden in training");
  assert(f["app.js"].includes('keys.has("ShiftRight")')&&/content\/releases\.js\?v=\d+\.\d+\.\d+/.test(f["index.html"]),"Integration missing");
  return {sprintMultiplier:1.28,meleeDamage:12,dodge:true,reloads:true,knockback:true,attackModels:3,hud:true};
}
const root=path.join(__dirname,'..','games','deadgrid-gpt');
const files=Object.fromEntries(["engine.js","content/encounters.js","content/weapons.js","simulation/combat/encounter.js","simulation/combat/vitals.js","simulation/combat/pursuit.js","rendering/3d/combat-models.js","rendering/3d/mesh.js","ui/combat-hud.js","app.js","index.html"].map(f=>[f,fs.readFileSync(path.join(root,f),'utf8')]));
console.log('Deadgrid GPT vitals:',runVitalsChecks(files));

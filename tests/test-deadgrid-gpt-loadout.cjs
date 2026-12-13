'use strict';
const fs=require('node:fs'),path=require('node:path');
function runLoadoutChecks(f){
 const assert=(v,m)=>{if(!v)throw Error(m);};
 const load=(k,n,d={})=>new Function(...Object.keys(d),f[k]+"\nreturn "+n+";")(...Object.values(d));
 const D=load("engine.js","Deadgrid"),DeadgridEncounterData=load("content/encounters.js","DeadgridEncounterData"),DeadgridPursuit=load("simulation/combat/pursuit.js","DeadgridPursuit"),W=load("content/weapons.js","DeadgridWeapons"),C=load("simulation/combat/encounter.js","DeadgridCombat",{DeadgridEncounterData,DeadgridPursuit});
 const map={width:1200,height:900,tile:64,spawn:{x:100,y:400},blocks:[]};
 const events=[],w=D.createWorld(map),c=C.create(w,D.collision,2,DeadgridEncounterData.cargoYard,(k)=>events.push(k),()=>.5,W);
 assert(c.weapon.id==="mg","Default gun");
 c.cycleWeapon(1);assert(c.weapon.id==="scatter","Scroll next");c.cycleWeapon(-1);assert(c.weapon.id==="mg","Scroll previous");c.cycleWeapon(-1);assert(c.weapon.id==="rail","Scroll wraps");
 c.selectWeapon("scatter");w.cooldown=0;D.step(w,{x:0,y:0,aim:{x:900,y:400},fire:true},1/120,c);
 assert(w.bullets.length===5&&w.bullets.every(b=>b.style==="scatter"&&b.damage===24),"Shotgun volley");
 assert(events.filter(k=>k==="scatterShot").length===1,"One sound per volley");
 c.selectWeapon("rail");w.cooldown=0;D.step(w,{x:0,y:0,aim:{x:900,y:400},fire:true},1/120,c);
 assert(w.bullets.some(b=>b.style==="rail"&&b.damage===120&&b.pierce===3),"Rail projectile");
 assert(w.bullets.some(b=>b.style==="scatter"),"In-flight projectiles retain style");
 const e=(id,x,hp=240)=>({id,x,y:400,hp,maxHp:hp,radius:12,type:"bulwark",angle:0,walk:0,hit:0,attack:0,emerge:0,speed:48});
 c.state.enemies=[e(101,200),e(102,250),e(103,300),e(104,350),e(105,400)];
 const rail={damage:120,pierce:3,hitIds:[]};
 const hit=c.trace(150,400,300,0,Infinity,rail);
 assert(hit<1&&c.state.enemies.slice(0,4).every(e=>e.hp===120)&&c.state.enemies[4].hp===240,"Rail must hit four targets then stop");
 const b={damage:120,pierce:3,hitIds:[]};c.trace(150,400,65,0,Infinity,b);c.trace(195,400,10,0,Infinity,b);assert(!c.state.enemies.some(e=>e.id===101)&&b.hitIds.length===1,"Repeated overlap mishandled");
 const blocked=c.state.enemies.find(e=>e.id===102);c.trace(150,400,300,0,.1,{damage:120,pierce:3,hitIds:[]});assert(blocked.hp===120,"Rail penetrated solid cover");
 const clean=D.createWorld(map);D.step(clean,{x:0,y:0,aim:{x:900,y:400},fire:true},1/120);assert(clean.bullets.length===1&&!clean.bullets[0].style,"Baseline isolated engine test changed");
 const wave=D.createWorld(),session=C.create(wave,D.collision,2,DeadgridEncounterData.cargoYard,null,()=>.5,W),seen=new Set();
 for(let i=0;i<120*30&&session.state.phase==="combat";i++){session.tick(1/120);for(const enemy of [...session.state.enemies]){seen.add(enemy.type);for(let j=0;j<Math.ceil(enemy.hp/20);j++)session.trace(enemy.x,enemy.y,1,0,Infinity);}}
 assert(seen.has("husk")&&seen.has("skitter")&&seen.has("bulwark")&&session.state.phase==="exit","Mixed wave failed");
 const field=DeadgridPursuit.create(map,D.collision,21);field.rebuild(12,400);assert(field.reachable(100,400),"Heavy navigation failed near edge");
 return {enemyTypes:[...seen],waveKills:session.state.kills,shotgunPellets:5,railTargets:4};
}
const root=path.join(__dirname,'..','games','deadgrid-gpt');
const files=Object.fromEntries(["engine.js","app.js","index.html","content/encounters.js","simulation/combat/pursuit.js","simulation/combat/encounter.js","content/weapons.js"].map(f=>[f,fs.readFileSync(path.join(root,f),'utf8')]));
console.log('Deadgrid GPT loadout:',runLoadoutChecks(files));

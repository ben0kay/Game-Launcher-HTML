'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/frostwild-gpt'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),ctx=vm.createContext({console});
for(const [,file] of html.matchAll(/<script defer src="([^"?]+)\?[^"]+"><\/script>/g)){const code=fs.readFileSync(path.join(root,file),'utf8');new vm.Script(code,{filename:file});if(file!=='app.js')vm.runInContext(code,ctx);}
const F=ctx.Frost,C=F.config;
assert.equal(F.grid.total,4096);assert.equal(F.grid.windowAt(C.spawn).length,121);assert(F.grid.windowAt({x:C.limit,z:C.limit}).length<121);
const ids=new Set();for(let z=-2;z<=2;z++)for(let x=-2;x<=2;x++){
 const a=F.placements.generate(x,z),b=F.placements.generate(x,z);assert.equal(JSON.stringify(a),JSON.stringify(b));
 for(const o of [...a.trees,...a.rocks]){assert(!ids.has(o.id));ids.add(o.id);assert.equal(F.grid.at(o.x,o.z).x,x);assert.equal(F.grid.at(o.x,o.z).z,z);}
}
const meshes=[0,1,2].map(l=>F.chunks.build(0,0,l));assert(meshes[0].count>meshes[1].count&&meshes[1].count>meshes[2].count);
for(const m of meshes){assert(m.vertices.every(Number.isFinite));assert.equal(m.count*11,m.vertices.length);assert.equal(m.terrainVertices,1536);for(let i=0;i<m.vertices.length;i+=11){const v=m.vertices;assert(Math.hypot(v[i]-m.x,v[i+1]-m.y,v[i+2]-m.z)<=m.r);assert(Math.abs(Math.hypot(v[i+3],v[i+4],v[i+5])-1)<.001);}}
assert.equal(F.lod.select(53,0),0);assert.equal(F.lod.select(60,0),1);assert.equal(F.lod.select(100,1),1);assert.equal(F.lod.select(108,1),2);
const next=F.chunks.build(1,0,2),edge=m=>{const a=new Set();for(let i=0;i<m.terrainVertices*11;i+=11)if(m.vertices[i]===32)a.add([m.vertices[i+1],m.vertices[i+2]].join(':'));return [...a].sort().join('|');};assert.equal(edge(meshes[0]),edge(next));
const collision=F.collision.create((x,z)=>({trees:x===0&&z===0?[{x:.3,z:1,r:1}]:[],rocks:[]})),p={x:-2,z:1};collision.move(p,4,0);assert(p.x<=-.7);for(let i=0;i<50;i++)collision.clear(i*18-450,0);assert(collision.cachedChunks<=16);
const c=F.camera.update(F.camera.create(),{x:0,y:2,z:8,yaw:0,pitch:0},16/9);assert(F.camera.visible(c,{x:0,y:2,z:-20,r:1}));assert(!F.camera.visible(c,{x:0,y:2,z:40,r:1}));
const resolution=F.camera.resolution(3840,2160,2,1.5);assert(resolution[0]*resolution[1]<=C.maxPixels);
assert(!F.platform.supported({userAgent:'iPhone'},()=>({matches:true})));assert(F.platform.supported({userAgent:'Desktop'},()=>({matches:true})));
const player=F.player.create();F.player.look(player,10,10,true);assert(player.yaw>0&&player.pitch>0);F.player.look(player,0,20,false);assert(player.pitch<0);
const empty=F.collision.create(()=>({trees:[],rocks:[]})),one=F.player.create(),diag=F.player.create();F.player.update(one,empty,new Set(['ArrowUp']),.05);F.player.update(diag,empty,new Set(['ArrowUp','ArrowRight']),.05);assert(Math.abs(Math.hypot(one.x,one.z-8)-Math.hypot(diag.x,diag.z-8))<1e-9);
const sh=F.shaders.sources({FRAGMENT_SHADER:1,HIGH_FLOAT:2,getShaderPrecisionFormat:()=>({precision:23})});assert(sh.scene.every(s=>s.includes('highp')));
let uploads=0,evictions=0;const stream=F.stream.create(m=>{uploads++;return {key:m.key,lod:m.lod,count:m.count};},()=>evictions++,{sync:true});
function settle(pos){for(let i=0;i<500;i++){const before=uploads;stream.tick(pos);assert(uploads-before<=1);assert(stream.loaded<=121);assert(stream.bytes<=C.maxResidentBytes);if(stream.complete)return;}throw Error('Stream did not settle');}
settle(C.spawn);assert.equal(stream.loaded,121);const firstBytes=stream.bytes;settle({x:400,z:400});assert.equal(stream.loaded,121);assert(evictions>=121);assert(!stream.resident.has('0:0'));stream.dispose();assert.equal(stream.bytes,0);assert.equal(stream.loaded,0);
const eq=F.equipment.create();assert.equal(F.equipment.equipped(eq).id,'iron-sword');assert.equal(eq.slots.length,8);assert(F.equipment.attack(eq,'primary'));assert(!F.equipment.attack(eq,'secondary'));const idle=Array.from(F.weaponView.pose(F.equipment.create(),0,16/9,new Float32Array(6)));F.equipment.update(eq,.23);const slash=Array.from(F.weaponView.pose(eq,0,16/9,new Float32Array(6)));assert.notDeepEqual(slash,idle);F.equipment.update(eq,1);assert.equal(eq.attack,null);assert(F.equipment.attack(eq,'secondary'));F.equipment.update(eq,.4);assert.notDeepEqual(Array.from(F.weaponView.pose(eq,0,16/9,new Float32Array(6))),slash);assert(F.equipment.select(eq,1));assert.equal(eq.attack,null);assert.equal(F.equipment.equipped(eq),null);assert(!F.equipment.attack(eq,'primary'));assert(F.equipment.select(eq,0));assert(F.weaponMesh.build().every(Number.isFinite));assert.equal(F.terrain.mountain(C.spawn.x,C.spawn.z),0);let peak=0,rock=0,snow=0;for(let z=-1000;z<=1000;z+=20)for(let x=-1000;x<=1000;x+=20){peak=Math.max(peak,F.terrain.height(x,z));const b=F.terrain.biome(x,z);rock=Math.max(rock,b.rock);snow=Math.max(snow,b.snow);assert(F.terrain.surface(x,z).every(v=>Number.isFinite(v)&&v>=0&&v<=1));}assert(peak>70&&rock>.8&&snow>.8);
// Check the actual projected grip and blade tip plus the edge orientation along each swing.
function swordPose(attack,elapsed,aspect=16/9){const p=F.weaponView.pose({attack,elapsed},0,aspect,new Float32Array(6)),m=F.weaponView.basis(p,new Float32Array(9));return {p,m};}
function edgeAlignment(attack,t){const a=swordPose(attack,t-.001).m,b=swordPose(attack,t+.001).m,m=swordPose(attack,t).m,d=[b[3]-a[3],b[4]-a[4],b[5]-a[5]];return Math.abs((d[0]*m[0]+d[1]*m[1]+d[2]*m[2])/Math.hypot(...d));}
const sword=F.weaponMesh.build();let swordTop=-Infinity;for(let i=0;i<sword.length;i+=C.stride)swordTop=Math.max(swordTop,sword[i+1]);assert(swordTop>=1.5);assert(sword.length/33<800);
for(const aspect of [4/3,16/9,21/9]){
 const {p,m}=swordPose(null,0,aspect),tip=[p[0]+m[3]*swordTop,p[1]+m[4]*swordTop,p[2]+m[5]*swordTop],grip=p[0]*C.focal/(aspect*p[2]);
 assert(Math.abs(grip-.69)<.001);assert(tip[0]*C.focal/(aspect*tip[2])>.3);assert(Math.abs(tip[1]*C.focal/tip[2])<.95);
}
assert(edgeAlignment('slash',.29)>.95);assert(edgeAlignment('overhead',.405)>.98);
for(const id of ['slash','overhead']){
 const frames=F.items.attacks[id].poses;assert.equal(JSON.stringify(frames[0].slice(1)),JSON.stringify(frames.at(-1).slice(1)));
 for(let t=0;t<=F.items.attacks[id].duration;t+=.01){const {p,m}=swordPose(id,t);assert(p.every(Number.isFinite)&&m.every(Number.isFinite));for(let j=0;j<9;j+=3)assert(Math.abs(Math.hypot(m[j],m[j+1],m[j+2])-1)<.0001);}
}
// Real trail encounter, timed attack impacts, occlusion, death, and rendering-only shake.
const fightPlayer=F.player.create(),fight=F.combat.create(F.collision.create()),foe=fight.actors[0],gear=F.equipment.create();
assert.equal(fightPlayer.hp,100);assert.equal(foe.hp,65);assert.equal(fight.strike(fightPlayer,'slash'),null);
assert(F.equipment.attack(gear,'primary'));assert.equal(F.equipment.update(gear,.28),null);assert.equal(F.equipment.update(gear,.02),'slash');assert.equal(F.equipment.update(gear,.03),null);F.equipment.cancel(gear);
fightPlayer.z=-1;fightPlayer.x=F.terrain.trail(-1);fightPlayer.y=F.terrain.ground(fightPlayer.x,fightPlayer.z)+C.eye;
let received=0;for(let i=0;i<500;i++)if(fight.tick(fightPlayer,.02))received++;
assert(received>0&&fightPlayer.hp>0&&fightPlayer.hp<100);
const dist=Math.hypot(fightPlayer.x-foe.x,fightPlayer.z-foe.z);assert(dist<2);
fightPlayer.yaw=Math.atan2(foe.x-fightPlayer.x,fightPlayer.z-foe.z);fightPlayer.pitch=Math.atan2(foe.y+1.05-fightPlayer.y,dist);
fightPlayer.yaw+=Math.PI;assert.equal(fight.strike(fightPlayer,'slash'),null);fightPlayer.yaw-=Math.PI;
for(let i=0;i<2;i++){assert(F.equipment.attack(gear,'secondary'));let impacts=0;for(let j=0;j<50;j++){const id=F.equipment.update(gear,.02);if(id){impacts++;assert(fight.strike(fightPlayer,id));}}assert.equal(impacts,1);}
assert.equal(foe.hp,0);assert.equal(foe.state,'dead');const remaining=fightPlayer.hp;for(let i=0;i<150;i++)fight.tick(fightPlayer,.02);assert.equal(fightPlayer.hp,remaining);
assert(!F.combat.canHit({x:0,z:0},{x:0,z:-1},2,1,0,0,{clear:()=>false},100,100));
const rig=F.skeletonRig.create(),bones=F.skeletonMesh.build(),jointIds=new Set();assert(bones.every(Number.isFinite));assert(bones.length/33<5000);for(let i=0;i<bones.length;i+=11)jointIds.add(bones[i+9]);assert.equal(jointIds.size,F.skeletonRig.count);assert(F.skeletonRig.pose(rig,foe,0).every(Number.isFinite));
// Check both articulated ankles on flat ground, with one supporting foot.
const gaitActor={...foe,hp:65,x:0,y:0,z:0,yaw:0,state:'walk',gait:1,elapsed:0};
assert.equal(F.skeletonRig.count,14);
for(let i=0;i<64;i++){
 gaitActor.walk=i*Math.PI/32;
 const m=F.skeletonRig.pose(rig,gaitActor,0),a=12*16,b=13*16;
 assert(m.every(Number.isFinite));
 assert(Math.min(m[a+13],m[b+13])>=.056&&Math.min(m[a+13],m[b+13])<.064);
 assert(Math.max(m[a+13],m[b+13])<.22);
 assert(Math.abs(m[a+5]-1)<.04&&Math.abs(m[b+5]-1)<.04);
}
gaitActor.walk=Math.PI/2;
const mid=Array.from(F.skeletonRig.pose(rig,gaitActor,0));
assert(mid[13*16+13]-mid[12*16+13]>.12);
gaitActor.walk+=Math.PI;
const reverse=F.skeletonRig.pose(rig,gaitActor,0);
assert(reverse[12*16+13]-reverse[13*16+13]>.12);
const shake=F.cameraShake.create();F.cameraShake.trigger(shake,.02,.2);F.cameraShake.update(shake,.04);assert(shake.yaw!==0&&shake.pitch!==0);const yaw=fightPlayer.yaw,pitch=fightPlayer.pitch;F.camera.update(F.camera.create(),fightPlayer,16/9,shake);assert.equal(fightPlayer.yaw,yaw);assert.equal(fightPlayer.pitch,pitch);F.cameraShake.update(shake,.3);assert.equal(shake.yaw,0);assert.equal(shake.pitch,0);
// Multiple encounters retain stable IDs and independent damage/position state.
const patrol=F.combat.create(F.collision.create());assert.equal(patrol.actors.length,6);assert.equal(new Set(patrol.actors.map(e=>e.id)).size,6);assert(patrol.actors.every(e=>F.collision.create().clear(e.x,e.z)));
assert(patrol.actors.every(e=>e.hp===e.maxHp));
const speedCheck=(shift)=>{const p=F.player.create();F.player.update(p,empty,new Set(['KeyW',shift]),.1);return (C.spawn.z-p.z)/.1;};
assert(Math.abs(speedCheck('')-C.walk)<1e-8);assert(Math.abs(speedCheck('ShiftLeft')-C.run)<1e-8);assert(Math.abs(speedCheck('ShiftRight')-C.sprint)<1e-8);assert(C.sprint>C.run);
const walker=F.player.create();for(let i=0;i<20;i++)F.player.update(walker,empty,new Set(['KeyW']),.016);
const bobbed=F.camera.update(F.camera.create(),walker,16/9,null,true),steady=F.camera.update(F.camera.create(),walker,16/9,null,false);
assert(bobbed.y>steady.y&&bobbed.y-steady.y<.05);assert.equal(steady.y,walker.y);
for(let i=0;i<100;i++)F.player.update(walker,empty,new Set(),.016);assert(walker.gait<.001);
const dual=F.cameraShake.create();F.cameraShake.trigger(dual,.016,.22);F.cameraShake.trigger(dual,.038,.3,'hit');F.cameraShake.update(dual,.016);assert(dual.swing.remaining>0&&dual.hit.remaining>0&&dual.roll!==0);
const originalYaw=walker.yaw,originalPitch=walker.pitch,shaken=F.camera.update(F.camera.create(),walker,16/9,dual,false);assert(Math.abs(shaken.forward[0]-Math.sin(walker.yaw)*Math.cos(walker.pitch))>.001);assert.equal(walker.yaw,originalYaw);assert.equal(walker.pitch,originalPitch);
F.cameraShake.update(dual,.5);assert.equal(dual.yaw,0);assert.equal(dual.pitch,0);assert.equal(dual.roll,0);
F.cameraShake.trigger(dual,.03,.3,'hit');F.cameraShake.update(dual,.016,false);assert.equal(dual.hit.remaining,0);assert.equal(dual.pitch,0);
const anim=F.skeletonRig.create(),model={...patrol.actors[0],x:0,y:0,z:0,yaw:0,state:'attack',gait:0};
function enemySword(t){model.elapsed=t;const m=F.skeletonRig.pose(anim,model,0),i=11*16;return {direction:[-m[i+4],-m[i+5],-m[i+6]],tip:[m[i+12]-.81*m[i+4],m[i+13]-.81*m[i+5],m[i+14]-.81*m[i+6]]};}
const raised=enemySword(model.def.windup),contact=enemySword(model.def.impact),follow=enemySword(.75);
assert(contact.direction[2]>.8);assert(raised.tip[1]>contact.tip[1]&&follow.tip[1]<contact.tip[1]);
// Full-body attack: staggered planted feet, crouch, forward weight transfer,
 // no ground clipping at the end of the cutting arc, then neutral recovery.
model.elapsed=0;const guard=Array.from(F.skeletonRig.pose(anim,model,0));
model.elapsed=model.def.impact;const lunge=Array.from(F.skeletonRig.pose(anim,model,0));
assert(lunge[13]<guard[13]-.14&&lunge[14]>guard[14]+.13);
assert(lunge[12*16+14]-lunge[13*16+14]>.58);
assert(follow.tip[1]>0);
for(let t=0;t<=model.def.duration;t+=.005){
 model.elapsed=t;const m=F.skeletonRig.pose(anim,model,0);
 assert(m.every(Number.isFinite));assert(m[12*16+13]>=.055&&m[13*16+13]>=.055);
}
model.elapsed=model.def.duration;
assert(F.skeletonRig.pose(anim,model,0).every((v,i)=>Math.abs(v-guard[i])<1e-5));
// A lethal strike detaches the current pose, settles the pieces and retires the corpse.
const scatterFight=F.combat.create(F.collision.create(),()=>42/4294967296),corpse=scatterFight.actors[0],attacker=F.player.create();
attacker.x=corpse.x;attacker.z=corpse.z+1.4;attacker.y=F.terrain.ground(attacker.x,attacker.z)+C.eye;attacker.pitch=Math.atan2(corpse.y+1.05-attacker.y,1.4);
corpse.state='attack';corpse.elapsed=corpse.def.windup;
assert(scatterFight.strike(attacker,'overhead'));assert(scatterFight.strike(attacker,'overhead'));assert.equal(corpse.hp,0);assert.equal(corpse.deathPose.state,'attack');assert.equal(corpse.deathMotion.seed,42);
const scatter=F.skeletonDeath.create(bones),lethal=Array.from(F.skeletonRig.pose(F.skeletonRig.create(),corpse.deathPose,0));
assert(scatter.pose(corpse).every((v,i)=>Math.abs(v-lethal[i])<1e-5));
for(const t of [.1,.3,.6,.95,1.2,3.2,4]){
 corpse.elapsed=t;const m=scatter.pose(corpse);assert(m.every(Number.isFinite));
 for(let i=0;i<bones.length;i+=C.stride){const o=bones[i+9]*16,a=bones[i],b=bones[i+1],c=bones[i+2],x=m[o]*a+m[o+4]*b+m[o+8]*c+m[o+12],y=m[o+1]*a+m[o+5]*b+m[o+9]*c+m[o+13],z=m[o+2]*a+m[o+6]*b+m[o+10]*c+m[o+14];assert(y>=F.terrain.ground(x,z)-.04);}
}
const resting=scatter.pose(corpse);corpse.elapsed=4.2;assert.equal(scatter.pose(corpse),resting);assert(F.skeletonDeath.coverage(corpse)>0&&F.skeletonDeath.coverage(corpse)<1);
const survivingHp=attacker.hp;scatterFight.tick(attacker,1);assert.equal(corpse.elapsed,corpse.def.death.duration);assert.equal(F.skeletonDeath.coverage(corpse),0);assert.equal(corpse.deathPose,undefined);assert.equal(corpse.deathMotion,undefined);assert.notEqual(scatterFight.nearby(attacker),corpse);assert.equal(attacker.hp,survivingHp);
// Visual seeds and attack directions change the scatter without changing game state.
// A late first draw reconstructs exactly the same result as sequential frames.
function scatterSample(seed,action='overhead'){
 const fight=F.combat.create(F.collision.create(),()=>seed/4294967296),e=fight.actors[0],p=F.player.create();
 p.x=e.x;p.z=e.z+1.4;p.y=F.terrain.ground(p.x,p.z)+C.eye;p.pitch=Math.atan2(e.y+1.05-p.y,1.4);
 e.state='attack';e.elapsed=e.def.windup;
 while(e.hp>0)assert(fight.strike(p,action));
 return e;
}
const seedA=scatterSample(42),seedB=scatterSample(43),slashDeath=scatterSample(42,'slash');
const directEffect=F.skeletonDeath.create(bones),stepEffect=F.skeletonDeath.create(bones);
seedA.elapsed=seedA.def.death.scatter;const direct=Array.from(directEffect.pose(seedA));
for(let i=0;i<=Math.round(seedA.def.death.scatter*60);i++){seedA.elapsed=i/60;stepEffect.pose(seedA);}
assert.deepEqual(Array.from(stepEffect.pose(seedA)),direct);
for(const sample of [seedB,slashDeath]){
 sample.elapsed=sample.def.death.scatter;const other=Array.from(directEffect.pose(sample));
 assert(other.some((v,i)=>Math.abs(v-direct[i])>.01));
}
console.log('Frostwild world/LOD/seams/collision/stream checks passed: '+ids.size+' local objects; LOD triangles '+meshes.map(m=>m.count/3).join('/')+'; spawn resident MiB '+(firstBytes/1048576).toFixed(1));

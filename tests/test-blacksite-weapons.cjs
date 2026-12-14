'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/blacksite-gpt'),ctx=vm.createContext({});
for(const p of ['core/config.js','world/room.js','content/weapons.js','simulation/weapons.js','content/enemies.js','simulation/rays.js','simulation/player.js','simulation/enemy.js'])vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),ctx,{filename:p});
const B=ctx.Blacksite,C=B.config,W=B.weapons,p=B.player.create(),e=B.enemy.create(),none=new Set();
assert.equal(p.ammo,12);assert.equal(p.reserveRounds,48);assert.equal(p.magazines.length,4);assert.equal(e.ammo,6);assert.equal(e.reserveRounds,18);
let shotPitch;assert(B.player.shoot(p,q=>{shotPitch=q.pitch;B.enemy.playerShot(q,e);}));assert.equal(shotPitch,0);assert.equal(e.health,66);
const kick=p.pitch;assert(Math.abs(kick-p.weapon.recoilPitch)<1e-9);assert(!B.player.shoot(p));assert.equal(p.pitch,kick);
assert(B.player.reload(p));assert(!B.player.reload(p));assert(!B.player.shoot(p));assert.equal(p.ammo,11);assert.equal(p.reserveRounds,48);
for(let i=0;i<60;i++)B.player.step(p,none,C.step);
assert.equal(p.ammo,12);assert.equal(p.reserveRounds,47);assert.equal(p.magazines.length,4);assert(p.magazines.includes(11));assert.equal(p.pitch,kick);assert.equal(p.recoil,0);
B.player.look(p,0,-kick/C.sensitivity,true);assert(Math.abs(p.pitch)<1e-8);
const a=B.player.create();let rounds=0;for(let i=0;i<100;i++){if(W.fire(a)){rounds++;W.step(a,1);continue;}if(W.reload(a)){W.step(a,3);continue;}break;}
assert.equal(rounds,60);assert.equal(a.ammo,0);assert.equal(a.reserveRounds,0);assert.equal(a.magazines.length,0);assert(!W.reload(a));
const target=B.player.create();target.health=1000;let reloadSeen=false,reloaded=false,shots=0,prior=e.ammo;
for(let i=0;i<4000;i++){B.enemy.step(e,target,C.step,undefined,()=>0);if(e.ammo<prior)shots++;if(e.reload>0){reloadSeen=true;assert.equal(e.ammo,0);assert(!W.fire(e));}if(reloadSeen&&e.ammo>0)reloaded=true;prior=e.ammo;}
assert(reloadSeen&&reloaded);assert.equal(shots,24);assert.equal(target.health,1000-24*8);assert.equal(e.reserveRounds,0);assert.equal(e.magazines.length,0);assert.equal(B.enemy.busy(e,target),false);
const fresh=B.enemy.create();fresh.ammo=0;fresh.cooldown=0;assert(W.reload(fresh));B.enemy.damage(fresh,100);assert.equal(fresh.reload,0);assert.equal(fresh.reloadSlot,-1);assert.equal(fresh.reserveRounds,18);
console.log('Blacksite magazine conservation, finite reserve, reload, enemy firing, and persistent aim recoil checks passed.');

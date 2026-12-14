'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/blacksite-gpt'),ctx=vm.createContext({});
for(const p of ['core/config.js','world/room.js','content/weapons.js','simulation/weapons.js','content/enemies.js','simulation/rays.js','simulation/player.js','simulation/enemy.js','audio/gunshots.js'])vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),ctx);
const B=ctx.Blacksite,e=B.enemy.create(),p=B.player.create();assert.equal(B.room.bounds.maxZ-B.room.bounds.minZ,48);assert.equal(B.room.lamps.length,9);assert.equal(new Set(B.room.objects.map(o=>o.id)).size,B.room.objects.length);assert(B.enemy.accuracy(e.def,4)>B.enemy.accuracy(e.def,20));assert(B.enemy.accuracy(e.def,20)>B.enemy.accuracy(e.def,40));
let shots=0;e.cooldown=0;B.enemy.step(e,p,1/60,()=>shots++,()=>.99);assert.equal(shots,1);assert.equal(p.health,100);assert.equal(e.ammo,5);e.cooldown=0;e.think=0;B.enemy.step(e,p,1/60,()=>shots++,()=>0);assert.equal(p.health,92);assert.equal(shots,2);
for(const id of ['pistol','rifle']){const data=B.audio.samples(48000,id);assert(data.every(Number.isFinite));assert(data.some(x=>Math.abs(x)>.1));}assert.notEqual(B.audio.samples(48000,'pistol').length,B.audio.samples(48000,'rifle').length);
console.log('Blacksite range, layout, hit/miss and audio sample checks passed.');

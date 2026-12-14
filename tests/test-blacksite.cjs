'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/blacksite-gpt'),context=vm.createContext({});
for(const name of ['core/config.js','content/weapons.js','simulation/weapons.js','world/room.js','simulation/player.js','content/materials.js','rendering/detail-geometry.js','rendering/geometry.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),context,{filename:name});
const B=context.Blacksite,C=B.config,p=B.player.create(),keys=new Set(['ArrowUp']);
assert.equal(new Set(B.room.objects.map(o=>o.id)).size,B.room.objects.length);
assert.equal(B.player.clear(p.x,p.z),true);
for(let i=0;i<500;i++)B.player.step(p,keys,C.step);
assert(p.z>=B.room.bounds.minZ+C.radius-1e-8&&p.z<-7);
assert(!B.player.clear(-4.25,-4.6));
const q=B.player.create();B.player.look(q,0,100,true);assert(q.pitch>0);B.player.look(q,0,200,false);assert(q.pitch<0);
assert(B.player.shoot(q));assert.equal(q.ammo,11);assert(!B.player.shoot(q));B.player.reload(q);for(let i=0;i<60;i++)B.player.step(q,new Set(),C.step);assert.equal(q.ammo,12);
for(const mesh of [B.geometry.room(),B.geometry.weapon(),B.geometry.flash()]){assert.equal(mesh.length%(B.geometry.stride*3),0);assert(mesh.every(Number.isFinite));}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');for(const match of html.matchAll(/src="([^"?]+)\?v=[^"]+"/g)){new vm.Script(fs.readFileSync(path.join(root,match[1]),'utf8'),{filename:match[1]});}
console.log('Blacksite player, collision, weapon timing, geometry and script syntax checks passed.');

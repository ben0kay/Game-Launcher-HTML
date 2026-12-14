'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/blacksite-gpt'),ctx=vm.createContext({});
for(const p of ['core/config.js','content/weapons.js','simulation/weapons.js','world/room.js','content/enemies.js','simulation/rays.js','simulation/player.js','simulation/enemy.js','content/materials.js','rendering/detail-geometry.js','rendering/geometry.js','rendering/soldier.js'])vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),ctx,{filename:p});
const B=ctx.Blacksite,C=B.config,p=B.player.create(),e=B.enemy.create(),none=new Set(),crouch=new Set(['ControlRight']);
for(let i=0;i<20;i++)B.player.step(p,crouch,C.step,e);assert(Math.abs(p.y-C.crouchEye)<1e-6);assert.equal(B.player.busy(p,crouch),false);
for(let i=0;i<20;i++)B.player.step(p,none,C.step,e);assert(Math.abs(p.y-C.eye)<1e-6);
const a=B.player.create(),b=B.player.create();B.player.step(a,new Set(['ArrowUp']),C.step,e);B.player.step(b,new Set(['ArrowUp','ControlRight']),C.step,e);assert(a.z<b.z);
assert.equal(B.player.clear(e.x,e.z,e),false);
assert.equal(B.rays.visible(-4.25,.7,-6,-4.25,.7,-3.8),false);assert.equal(B.rays.visible(-4.25,1.5,-6,-4.25,1.5,-3.8),true);
for(let i=0;i<100;i++)B.enemy.step(e,p,C.step,undefined,()=>0);assert.equal(p.health,92);
for(let i=0;i<3;i++)assert(B.enemy.playerShot(p,e));assert.equal(e.health,0);for(let i=0;i<30;i++)B.enemy.step(e,p,C.step);assert.equal(e.fall,1);assert.equal(B.enemy.busy(e,p),false);assert.equal(B.enemy.playerShot(p,e),false);
const q=B.player.create();B.player.damage(q,100);assert.equal(q.health,0);assert.equal(B.player.shoot(q),false);
const m=B.soldierView.meshes();for(const mesh of [m.body,m.arms,m.flash]){assert.equal(mesh.length%39,0);assert(mesh.every(Number.isFinite));for(let i=0;i<mesh.length;i+=39){const u=[mesh[i+13]-mesh[i],mesh[i+14]-mesh[i+1],mesh[i+15]-mesh[i+2]],v=[mesh[i+26]-mesh[i],mesh[i+27]-mesh[i+1],mesh[i+28]-mesh[i+2]],cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];assert(cross[0]*mesh[i+3]+cross[1]*mesh[i+4]+cross[2]*mesh[i+5]>0);}}
console.log('Blacksite crouch, cover, guard combat, death and mesh winding checks passed.');

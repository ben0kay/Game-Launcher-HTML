'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/blacksite-gpt'),context=vm.createContext({});
for(const name of ['core/config.js','content/weapons.js','simulation/weapons.js','world/room.js','simulation/player.js','rendering/lighting.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),context,{filename:name});
const B=context.Blacksite,L=B.lighting,p=B.player.create(),state=L.create();
assert.equal(L.flashStrength(p),0);assert(B.player.shoot(p));assert(L.flashStrength(p)>.9);
const origin=new Float32Array(4);L.muzzle(origin,p,0,1,0,1,p.y,0,0,0);assert(Math.abs(origin[0]-.29)<1e-5);assert(Math.abs(origin[2]-(p.z-1.065))<1e-5);
for(let i=0;i<4;i++)B.player.step(p,new Set(),B.config.step);assert.equal(L.flashStrength(p),0);
const steady=Array.from(state.power);for(let i=0;i<50;i++){const delay=L.next(state);assert(delay>=2600&&delay<=6700);L.toggle(state);assert(state.power[1]<steady[1]&&state.power[0]===steady[0]&&state.power[2]===steady[2]);const dip=L.next(state);assert(dip>=90&&dip<=155);L.toggle(state);assert.deepEqual(Array.from(state.power),steady);}
L.toggle(state);L.reset(state);assert.deepEqual(Array.from(state.power),steady);assert.equal(state.dim,false);
assert(L.weaponAmbient(p,state.power)>0);
console.log('Blacksite lighting pulse timing, muzzle transform, intensity and fixture bounds passed.');

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/blacksite-gpt'),context=vm.createContext({});
for(const name of ['core/config.js','content/weapons.js','simulation/weapons.js','world/room.js','simulation/player.js','content/materials.js','rendering/detail-geometry.js','rendering/geometry.js','rendering/materials.js','rendering/shaders.js','rendering/renderer.js'])vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),context,{filename:name});
const B=context.Blacksite,C=B.config,p=B.player.create();assert.equal(B.player.busy(p,new Set()),false);assert.equal(B.player.step(p,new Set(),C.step),false);
assert(B.player.shoot(p));assert(B.player.busy(p,new Set()));B.player.reload(p);for(let i=0;i<60;i++)B.player.step(p,new Set(),C.step);assert.equal(p.ammo,p.weapon.magazineSize);assert.equal(B.player.busy(p,new Set()),false);
for(const mesh of [B.geometry.room(),B.geometry.weapon(),B.geometry.flash()]){assert.equal(mesh.length%39,0);assert(mesh.every(Number.isFinite));for(let i=0;i<mesh.length;i+=39){const a=mesh.slice(i,i+3),b=mesh.slice(i+13,i+16),c=mesh.slice(i+26,i+29),u=b.map((x,j)=>x-a[j]),v=c.map((x,j)=>x-a[j]),n=mesh.slice(i+3,i+6),cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];assert(cross.reduce((sum,x,j)=>sum+x*n[j],0)>0);}}
for(const q of [.7,1,1.25]){const r=B.renderer.resolution(3840,2160,2,q);assert(r.width*r.height<=(q<1?921600:q>1?3686400:1920000));}
assert.deepEqual(B.materials.detail(),B.materials.detail());assert.equal(B.materials.contact().length,B.materials.SIZE**2*4);assert.equal(B.room.lamps.length,9);
console.log('Blacksite graphics, mesh winding, idle state and resolution checks passed.');

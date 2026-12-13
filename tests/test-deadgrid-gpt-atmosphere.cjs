'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..','games','deadgrid-gpt');
function load(file,name){return new Function(fs.readFileSync(path.join(root,file),'utf8')+'\nreturn '+name)();}
const D=load('engine.js','Deadgrid'),L=load('rendering/3d/lighting.js','DeadgridLighting3D'),M=load('rendering/3d/mesh.js','DeadgridMesh3D'),A=load('rendering/3d/models.js','DeadgridModels3D'),W=load('content/weapons.js','DeadgridWeapons');
const w=D.createWorld(),c=D.createCamera(w.player);c.width=800;c.height=600;
assert.equal(w.map.lamps.length,10);const flicker=w.map.lamps.find(l=>l.flicker);
assert(L.intensity(flicker,1.1+8.3-flicker.phase)<.3);
assert.equal(L.intensity(flicker,1.1+8.3-flicker.phase,true),1);
assert.equal(L.intensity(w.map.lamps[0],1.1),1);
const pos=new Float32Array(24),tints=new Float32Array(18);L.uniforms(w.map,c,0,false,pos,tints);assert(pos.every(Number.isFinite)&&tints.some(x=>x>0));
L.uniforms({lamps:[]},c,0,false,pos,tints);assert(tints.every(x=>x===0));
const mesh=new M.Mesh();L.fixtures(mesh,w.map);assert(mesh.data.length>0&&mesh.data.every(Number.isFinite));
c.impact(0,100);c.impact(1/120,88);assert(Math.hypot(c.shakeX,c.shakeY)>0);
const q=c.toScreen(500,500,23),r=c.toWorld(q.x,q.y,23);assert(Math.hypot(r.x-500,r.y-500)<1e-8);
c.impact(.2,88);assert.equal(Math.hypot(c.shakeX,c.shakeY),0);c.impact(.1,76);assert.equal(Math.hypot(c.shakeX,c.shakeY),0);
c.impact(.4,76);c.impact(.01,64);assert(Math.hypot(c.shakeX,c.shakeY)>0);c.impact(.01,52,false);assert.equal(Math.hypot(c.shakeX,c.shakeY),0);
for(const weapon of W.list){
  w.combat={magazines:{[weapon.id]:{reload:0,duration:weapon.reloadTime}}};
  mesh.clear();A.player(mesh,w,weapon);const idle=mesh.data.slice();
  w.combat.magazines[weapon.id].reload=weapon.reloadTime*.5;mesh.clear();A.player(mesh,w,weapon);
  assert(mesh.data.every(Number.isFinite));assert.notDeepEqual(mesh.data,idle);
  w.combat.magazines[weapon.id].reload=0;mesh.clear();A.player(mesh,w,weapon);assert.deepEqual(mesh.data,idle);
}
console.log('deadgridGPT atmosphere: lamp bounds, soft flicker, hit cooldown, projection, reload poses passed');

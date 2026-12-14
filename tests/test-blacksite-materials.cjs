'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/blacksite-gpt'),ctx=vm.createContext({});
const names=['core/config.js','world/room.js','content/materials.js','rendering/detail-geometry.js','rendering/geometry.js','rendering/materials.js','rendering/shaders.js'];
for(const name of names)vm.runInContext(fs.readFileSync(path.join(root,name),'utf8'),ctx,{filename:name});
const B=ctx.Blacksite,M=B.materialContent,A=B.materials.atlases();
assert.equal(M.list.length,13);assert.equal(A.size,512);assert.equal(A.albedo.length,512**2*4);assert.equal(A.normal.length,A.albedo.length);assert.equal(B.materials.atlases(),A);
const n=M.tile-2*M.gutter,at=(a,id,x,y)=>Array.from(a.slice(((Math.floor(id/M.columns)*M.tile+y)*A.size+(id%M.columns)*M.tile+x)*4,((Math.floor(id/M.columns)*M.tile+y)*A.size+(id%M.columns)*M.tile+x)*4+4));
for(const m of M.list){assert.equal(M.ids[m.name],m.id);for(const a of [A.albedo,A.normal]){assert.deepEqual(at(a,m.id,0,20),at(a,m.id,n,20));assert.deepEqual(at(a,m.id,20,0),at(a,m.id,20,n));}}
const rough=id=>at(A.albedo,id,51,61)[3],metal=id=>at(A.normal,id,51,61)[2];assert(rough(M.ids.concrete)>rough(M.ids.gunmetal));assert(metal(M.ids.gunmetal)>metal(M.ids.wood));
for(const m of M.list)for(const u of [0,.22,.76]){const a=B.materials.surface(m,u,0),b=B.materials.surface(m,u,1);assert(a.every((v,i)=>Math.abs(v-b[i])<1e-7));}
for(const mesh of [B.geometry.room(),B.geometry.weapon(),B.geometry.flash()]){assert(mesh.every(Number.isFinite));for(let i=0;i<mesh.length;i+=13)assert(M.list[mesh[i+11]]);}
assert(B.geometry.room().length/39<15000);assert(B.geometry.weapon().length/39<2000);
assert(B.shaders.fragment.includes('texture2DGradEXT'));assert(B.shaders.fragment.includes('dFdx'));assert(B.shaders.fragment.includes('uSurface'));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');for(const name of names.slice(2))assert(html.includes(name));assert(html.indexOf('content/materials.js')<html.indexOf('rendering/geometry.js'));assert(html.indexOf('rendering/detail-geometry.js')<html.indexOf('rendering/geometry.js'));
console.log('Blacksite packed material atlas, profile separation, periodic gutters, geometry budget and dependency checks passed.');

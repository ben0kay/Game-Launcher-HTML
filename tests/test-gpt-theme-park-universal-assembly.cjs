'use strict';
const assert=require('node:assert/strict');
const Registry=require('../games/gpt-theme-park/assets/registry.js');
const definitions=require('../games/gpt-theme-park/assets/definitions.js');
const Renderer=require('../games/gpt-theme-park/rendering/construction.js');
const items=Registry.create(definitions).items;
for(const def of definitions)if(def.construction)assert.equal(items[def.id].construction.geometry,'custom',def.id);
const future={id:'future_kiosk',cat:'shops',w:2,h:3,height:6,catalogueOrder:9,catalogueGroup:'food'};
const cfg=Registry.create([future]).items.future_kiosk.construction;
assert.equal(cfg.geometry,'generic');
assert.equal(Registry.create([{...future,construction:{geometry:'custom'}}]).items.future_kiosk.construction.geometry,'custom');
assert.throws(()=>Registry.create([{...future,construction:{geometry:'invalid'}}]),/Invalid construction geometry/);
assert.throws(()=>Registry.create([{...future,construction:{profile:'track',geometry:'generic'}}]),/Invalid construction geometry/);
for(const rot of [0,1,2,3]){
 const b={id:future.id,x:4,z:7,rot},f={x:b.x,z:b.z,w:rot%2?3:2,h:rot%2?2:3};
 let stage={wallRise:0,shell:0,finish:0},active=true,uploads=0,objects=[],draws=[],released=[],current;
 const M={TILE:2,items:{[b.id]:{...future,construction:cfg}},footprint:()=>f,shopPaving:()=>null,occupancy:()=>null,
  constructionStatus:()=>stage,constructing:()=>active};
 const bounds=(x,z)=>{assert(Number.isFinite(x)&&Number.isFinite(z));assert(x>=f.x*2-1e-8&&x<=(f.x+f.w)*2+1e-8);assert(z>=f.z*2-1e-8&&z<=(f.z+f.h)*2+1e-8)};
 const geo={vertexCount:()=>0,box(x,y,z,w,h,d){assert([x,y,z,w,h,d].every(Number.isFinite));assert(w>0&&h>0&&d>0);bounds(x-w/2,z-d/2);bounds(x+w/2,z+d/2);current.boxes++},
  rod(a,c,r){assert([...a,...c,r].every(Number.isFinite));bounds(a[0],a[2]);bounds(c[0],c[2]);current.rods++}};
 const renderer=Renderer.create(geo,M,{object(...args){objects.push(args);current.model=true},upload(fn){current={id:++uploads,boxes:0,rods:0};fn();return current},replace(){},releaseMesh(m){released.push(m.id)},progress:x=>x});
 const draw=(motion=true)=>{draws=[];renderer.drawBuilding((m,...args)=>draws.push({m,args}),b,{},b,0,motion);return draws};
 assert.equal(draw().length,0);
 assert.equal(uploads,3);assert.equal(objects.length,1);assert.equal(objects[0][3],undefined);
 stage={wallRise:1,shell:.5,finish:0};draw();
 assert.equal(draws.length,3);assert(draws[0].m.boxes>0);assert(draws[1].m.rods>0);assert(draws[2].m.model);
 assert.equal(draws[2].args[5].y,-cfg.lift*.5);
 stage={wallRise:1,shell:1,finish:.5};draw();
 assert.equal(draws.length,2);assert(draws[0].args[5].y<0);assert.equal(draws[1].args[5].y,0);
 draw(false);assert.equal(draws.length,1);assert(draws[0].m.model);
 stage={wallRise:1,shell:.5,finish:0};draw(false);assert(!draws.some(d=>d.m.model));
 assert.equal(uploads,3);active=false;renderer.prune([b]);assert.deepEqual(released.sort(),[1,2,3]);
 renderer.clearStages();assert.equal(released.length,3);
}
console.log('Universal assembly defaults, rotated site geometry, stage motion and mesh cleanup passed.');

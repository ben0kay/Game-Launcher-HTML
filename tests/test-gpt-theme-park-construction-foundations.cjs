'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),Renderer=require('../games/gpt-theme-park/rendering/construction.js');
const cases=[['coaster',M.items.coaster],['ferris_wheel',M.items.ferris_wheel],['balloon_shop',M.items.balloon_shop],['splash',M.items.splash],['future_generic',{...M.items.lemonade,w:3,h:5,construction:{profile:'assembly',geometry:'generic',lift:2}}]];
for(const [id,item] of cases)for(let rot=0;rot<4;rot++){
 const b={id,x:8,z:11,rot,completesAt:20},f={x:b.x,z:b.z,w:rot%2?item.h:item.w,h:rot%2?item.w:item.h};
 let stage={wallRise:0,shell:0,finish:0},calls=[],objects=[],draws=[],released=[],uploads=0;
 const model={items:{[id]:item},TILE:M.TILE,footprint:()=>f,constructing:b=>Number.isFinite(b.completesAt),constructionStatus:()=>stage,shopPaving:()=>null,occupancy:()=>null};
 const renderer=Renderer.create({box:(...a)=>calls.push(a),rod(){},vertexCount:()=>0},model,{object:(_b,_p,_s,part)=>objects.push(part),upload(fn){calls=[];objects=[];fn();return {id:++uploads,boxes:calls.slice(),objects:objects.slice()}},replace(){},releaseMesh:m=>released.push(m.id),progress:f=>f});
 const draw=motion=>{draws=[];renderer.drawBuilding((mesh,...args)=>draws.push({mesh,args}),b,{},null,0,motion);return draws};
 const first=draw(true),foundation=first[0].mesh;
 assert.deepEqual(foundation.boxes,[[(f.x+f.w/2)*2,.025,(f.z+f.h/2)*2,f.w*2-.18,.041,f.h*2-.18,'#bcb19a']],id);
 assert.equal(first[0].args.length,0,'foundation is stationary');
 assert.equal(draw(false)[0].mesh,foundation);
 const initialUploads=uploads;
 for(const current of [{wallRise:.5,shell:0,finish:0},{wallRise:1,shell:.5,finish:0},{wallRise:1,shell:1,finish:.5}]){
  stage=current;for(const motion of [true,false])assert.equal(draw(motion)[0].mesh,foundation);
 }
 assert.equal(uploads,initialUploads,'all stages reuse cached foundation');
 assert.equal(initialUploads,item.construction.geometry==='generic'||item.construction.style==='assembly'?3:4);
 delete b.completesAt;renderer.prune([b]);assert(released.includes(foundation.id));assert.equal(released.length,uploads);
}
console.log('Full construction foundations: five profile examples, four rotations, immediate visibility, finishing, reduced motion, caching and cleanup passed.');

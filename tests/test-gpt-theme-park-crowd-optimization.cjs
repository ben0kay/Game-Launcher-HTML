'use strict';
const assert=require('node:assert/strict'),C=require('../games/gpt-theme-park/rendering/crowd.js'),B=require('../games/gpt-theme-park/rendering/mesh-buffers.js');
// Test actual packed bytes, including directional normals, varied scale,
// animated legs, seated pose, wheelchair, staff and hidden/show transitions.
let builds=0;
const T={create(){const cache=new Map();return {guestTemplate(g){
 if(cache.has(g.id))return cache.get(g.id);builds++;
 const a=[];for(let i=0;i<120;i++)a.push((i%9-4)*.07,(i%17)*.065*g.scale,(i%13-6)*.08,.3,.65,.8,.3,.9,-.2,2.5);
 const data=new Float32Array(a);cache.set(g.id,data);return data;
},prune(active){for(const id of cache.keys())if(!active.has(id))cache.delete(id)},clear(){cache.clear()}}}};
function renderer(){let data;const r=C.create({createBuffer:()=>({}),bufferUpload(_b,bytes){data=Uint8Array.from(bytes)}},0,{},T,B);return {r,get data(){return data}}}
const a=renderer(),b=renderer();
const people=Array.from({length:10},(_,i)=>({id:i,x:i+.1,y:i*.03,z:2*i-.4,scale:.65+i*.08,heading:i*.67,walk:i*.57,stage:i===2?'riding':i===3?'resting':'wandering',mobility:i===4?'wheelchair':'walking',shopSeat:i===5?1:null,role:i===7?'mechanic':undefined,
 ...(i===2?{rideBasis:{right:[.8,.6,0],up:[-.6,.8,0],forward:[0,0,1]}}:{})}));
for(const directional of [false,true,false])for(const animate of [true,false,true]){
 const one=a.r.upload(people,animate,directional,null,true),two=b.r.upload(people,animate,directional,null,false);
 assert.equal(one.count,two.count);assert.deepEqual(a.data,b.data);
 people.forEach(g=>{g.walk+=.721;g.heading+=.38;g.x+=.01});
}
const oldBuilds=builds;people[0].hidden=true;a.r.upload(people,true,false,null,true);
people[0].hidden=false;a.r.upload(people,true,false,null,true);assert.equal(builds,oldBuilds);
people.splice(0,1);a.r.upload(people,true,false,null,true);
a.r.clear();a.r.upload(people,true,false,null,true);assert.equal(builds,oldBuilds+people.length);
console.log('Optimized crowd packed-byte parity, seat bases, lighting, walking and cache lifecycle passed.');

// Stable population skips full template-cache pruning, but ID reuse and hidden POV remain safe.
let prunePasses=0;const lifecycleTemplates={create(){const cache=new Map();return {guestTemplate(g){if(!cache.has(g.id))cache.set(g.id,new Float32Array(30).fill(g.x));return cache.get(g.id)},prune(active){prunePasses++;for(const [id] of cache)if(!active.has(id))cache.delete(id)},clear(){cache.clear()}}}};
const lifecycle=C.create({createBuffer:()=>({}),bufferUpload(){}},0,{},lifecycleTemplates,B);
const population=people.slice(0,3),changes=[];let seen=[];
const fakeGpu={prepare(people,templates,active,animate,prof,changed){changes.push(changed);seen=[...active.values()];return new Set(people)}};
lifecycle.upload(population,false,false,null,true,null,fakeGpu);assert.equal(prunePasses,1);
for(let i=0;i<10;i++)lifecycle.upload(population.slice(),false,false,null,true,null,fakeGpu);
assert.equal(prunePasses,1);assert.equal(changes.filter(Boolean).length,1);
lifecycle.upload(population,false,false,null,true,null,fakeGpu,null,population[0].id);assert.equal(seen.length,3);assert.equal(prunePasses,1);
population[0]={...population[0]};lifecycle.upload(population,false,false,null,true,null,fakeGpu);assert.equal(prunePasses,2);assert.equal(seen[0],population[0]);
population.pop();lifecycle.upload(population,false,false,null,true,null,fakeGpu);assert.equal(prunePasses,3);
lifecycle.clear();lifecycle.upload(population,false,false,null,true,null,fakeGpu);assert.equal(prunePasses,4);
console.log('FOUND-02 membership changes, stable frames, POV exclusion and reset passed.');

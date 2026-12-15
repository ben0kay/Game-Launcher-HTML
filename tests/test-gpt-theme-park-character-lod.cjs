'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const C=require('../games/gpt-theme-park/rendering/crowd.js'),B=require('../games/gpt-theme-park/rendering/mesh-buffers.js'),P=require('../games/gpt-theme-park/debug/performance.js');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const scripts=[...read('index.html').matchAll(/<script src="(assets\/models\/(?:geometry\.js|model-detail\.js|detail-primitives\.js|characters\/[^"?]+\.js))\?v=\d+"/g)].map(([,n])=>read(n));
const {T,G}=vm.runInNewContext(scripts.join('\n')+'\n({T:ParkCharacterTemplates,G:ParkGeometry})');
const api=T.create(G),g={id:1,x:0,y:0,z:0,scale:1,heading:0,walk:0,stage:'wandering',mobility:'walking',skin:'#e0a77d',shirt:'#3a9cc2',hair:'#4d392f',appearance:{style:'ponytail',top:'hoodie',bottom:'trousers',head:1,shoulder:1,waist:.9,torso:1,hairColor:'#777b81',topColor:'#3a9cc2',bottomColor:'#405474',shoes:'#343e46',accent:'#eee3ce'}};
const high=api.guestTemplate(g),medium=api.guestTemplate(g,'medium'),low=api.guestTemplate(g,'low');
assert(high.length>medium.length&&medium.length>low.length);
for(const mesh of [high,medium,low]){assert.equal(mesh.length%30,0);assert(mesh.every(Number.isFinite))}
assert.equal(api.guestTemplate(g),high);assert.equal(api.guestTemplate(g,'low'),low);
g.stage='riding';assert.notEqual(api.guestTemplate(g,'low'),low);g.stage='wandering';assert.equal(api.guestTemplate(g,'low'),low);
assert.equal(C.chooseLOD(40),'high');assert.equal(C.chooseLOD(39),'medium');assert.equal(C.chooseLOD(16),'medium');assert.equal(C.chooseLOD(15),'low');assert.equal(C.chooseLOD(34,'high'),'high');assert.equal(C.chooseLOD(33,'high'),'medium');assert.equal(C.chooseLOD(45,'medium'),'medium');assert.equal(C.chooseLOD(46,'medium'),'high');assert.equal(C.chooseLOD(13,'medium'),'low');assert.equal(C.chooseLOD(14,'medium'),'medium');assert.equal(C.chooseLOD(18,'low'),'low');assert.equal(C.chooseLOD(19,'low'),'medium');assert.equal(C.chooseLOD(Infinity),'high');
assert(C.protectedDetail(g,[1]));assert(C.protectedDetail({...g,mobility:'cane'}));assert(C.protectedDetail({...g,stage:'riding'}));assert(!C.protectedDetail(g,[]));
const renderer=C.create({createBuffer:()=>({}),bufferUpload(){}},0,G,T,B),counts={},prof={mark:()=>0,end(){},count(k,v){counts[k]=v}};
const projectedHeight=()=>4,lod={projectedHeight,selected:[]};
assert.equal(renderer.upload([g],false,false,prof,true,null,null,lod).count,low.length/10);
assert.equal(counts.lodLowPeople,1);assert.equal(counts.lodLowTriangles,low.length/30);
assert.equal(renderer.upload([g],false,false,null,true,null,null,{projectedHeight,selected:[1]}).count,high.length/10);
assert.equal(renderer.upload([g],false,false,null,true).count,high.length/10);
let received;const gpu={prepare(people,templates){received=templates[0].length;return new Set(people)}};
renderer.upload([g],true,true,null,true,null,gpu,lod);assert.equal(received,low.length);
assert(P.freshFlags().characterLOD);assert.equal(P.summarize([{now:0,drawn:true,times:{},cpu:1,lodLowPeople:1,lodLowTriangles:22}],1000).lodLowTriangles,22);
api.prune(new Set());assert.equal(api.cache.size,0);
console.log('Character LOD tessellation, hysteresis, protected detail, CPU/GPU template routing and counters passed.');

const many=Array.from({length:C.lodTransitionLimit*3+1},(_,i)=>({...g,id:100+i,stage:'wandering'}));
let px=80;const movingLOD={projectedHeight:()=>px,selected:[]};
const batch=C.create({createBuffer:()=>({}),bufferUpload(){}},0,G,T,B);
batch.upload(many,false,false,prof,true,null,null,movingLOD);assert.equal(counts.lodHighPeople,many.length);
px=4;batch.upload(many,false,false,prof,true,null,null,movingLOD);
assert.equal(counts.lodTransitions,C.lodTransitionLimit);assert.equal(counts.lodPending,many.length-C.lodTransitionLimit);assert(batch.transitioning());
const pending=counts.lodPending;
batch.upload(many,false,false,prof,true,null,null,{...movingLOD,advance:false});
assert.equal(counts.lodTransitions,0);assert.equal(counts.lodPending,pending);
let frames=1;while(batch.transitioning()&&frames++<10){batch.upload(many,false,false,prof,true,null,null,movingLOD);assert(counts.lodTransitions<=C.lodTransitionLimit)}
assert(!batch.transitioning());assert.equal(counts.lodLowPeople,many.length);
px=80;batch.upload(many,false,false,prof,true,null,null,{...movingLOD,selected:[many.at(-1).id]});
assert.equal(counts.lodHighPeople,C.lodTransitionLimit+1);
px=4;batch.upload(many,false,false,prof,true,null,null,movingLOD);
assert(counts.lodTransitions<=C.lodTransitionLimit);
batch.upload(many,false,false,prof,true);assert.equal(counts.lodHighPeople,many.length);assert(!batch.transitioning());
batch.clear();assert(!batch.transitioning());
console.log('Bounded round-robin LOD transitions, immediate protected detail and fallback pass verified.');

// Object identity is authoritative for template lifetime, even with reused numeric IDs.
const identity=T.create(G),prior=identity.guestTemplate(g),replacement={...g};
identity.prune(new Map([[g.id,replacement]]));assert.equal(identity.cache.size,0);
assert.notEqual(identity.guestTemplate(replacement),prior);
identity.prune(new Map([[g.id,replacement]]));assert.equal(identity.cache.size,1);
console.log('FOUND-02 template identity pruning passed.');

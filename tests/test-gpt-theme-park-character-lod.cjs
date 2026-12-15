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
assert(C.protectedDetail(g,[1]));assert(!C.protectedDetail({...g,mobility:'cane'}));assert(!C.protectedDetail({...g,stage:'riding'}));assert(!C.protectedDetail(g,[]));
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

 // RED-03: distant passengers and mobility equipment use the existing LOD
 // templates and normal CPU/GPU routing, without altering seated transforms.
 {
  const rideBasis={right:[1,0,0],up:[0,0,1],forward:[0,-1,0]};
  const cases=[
   [{stage:'riding'},[268,212,156]],
   [{stage:'riding',rideBasis},[268,212,156]],
   [{stage:'riding',rideBasis,accessibleSeat:true,mobility:'wheelchair'},[412,268,156]],
   [{mobility:'wheelchair'},[412,268,156]],
   [{mobility:'cane'},[264,206,150]]
  ];
  for(const [fields,expected] of cases){
   const person={...g,x:3,y:2,z:5,heading:.5,walk:.2,...fields};
   const templates=T.create(G),meshes=['high','medium','low'].map(d=>templates.guestTemplate(person,d));
   assert.deepEqual(meshes.map(m=>m.length/30),expected);
   assert(meshes.every(m=>m.length%30===0&&m.every(Number.isFinite)));
   assert(!C.protectedDetail(person,[]));assert(C.protectedDetail(person,[person.id]));
   const r=C.create({createBuffer:()=>({}),bufferUpload(){}},0,G,T,B);
   let received;const gpu={prepare(people,templates){received=templates[0];return new Set(people)}};
   const lod={projectedHeight:()=>4,selected:[]};
   assert.equal(r.upload([person],true,true,prof,true,null,null,lod).count,meshes[2].length/10);
   assert.equal(counts.lodLowPeople,1);
   r.upload([person],true,true,prof,true,null,gpu,lod);assert.equal(received.length,meshes[2].length);
   r.upload([person],true,true,prof,true,null,gpu,{...lod,selected:[person.id]});assert.equal(received.length,meshes[0].length);
   r.upload([person],true,true,prof,true,null,gpu,{projectedHeight:()=>24,selected:[]});assert.equal(received.length,meshes[1].length);
   r.upload([person],true,true,prof,true,null,gpu,{projectedHeight:()=>80,selected:[]});assert.equal(received.length,meshes[0].length);
   r.upload([person],true,true,prof,true,null,gpu,null);assert.equal(received.length,meshes[0].length);
  }
  console.log('RED-03: seated and banked riders, accessible seats, wheelchair and cane LOD routing, triangle budgets and selection protection verified.');
 }

 // RED-04: settled orthographic LOD decisions are retained, zoom is sampled
 // at 10 Hz, and the existing redraw/transition budget completes the final sample.
 {
  const r=C.create({createBuffer:()=>({}),bufferUpload(){}},0,G,T,B);
  const p={...g,id:900,stage:'wandering'},others=[p];
  let calls=0,now=0,factor=80;
  const lod=()=>({now,orthographicScale:factor,selected:[],projectedHeight:()=>{calls++;return factor}});
  const draw=(options={})=>r.upload(others,false,false,prof,true,null,null,{...lod(),...options});
  draw();assert.equal(counts.lodHighPeople,1);
  for(let i=0;i<20;i++){now+=17;p.x++;p.heading+=.1;draw();}
  assert.equal(calls,0);assert(!r.transitioning());
  now+=1;factor=4;draw(); // enough time since the last actual camera sample
  assert.equal(counts.lodLowPeople,1);
  now+=10;factor=80;draw();assert.equal(counts.lodLowPeople,1);assert(r.transitioning());
  now+=90;draw();assert.equal(counts.lodHighPeople,1);assert(!r.transitioning());
  now+=100;factor=4;draw();assert.equal(counts.lodLowPeople,1);
  draw({selected:[p.id]});assert.equal(counts.lodHighPeople,1);
  draw();assert.equal(counts.lodLowPeople,1);
  others.push({...p,id:901,scale:1});draw();assert.equal(counts.lodLowPeople,2);
  p.scale=20;draw();assert.equal(counts.lodHighPeople,1);
  p.scale=1;draw();assert.equal(counts.lodLowPeople,2);
  draw({advance:false,orthographicScale:80,projectedHeight:()=>80});draw();assert.equal(counts.lodLowPeople,2);
  let perspectiveCalls=0;
  const pov=()=>({now,selected:[],projectedHeight:()=>{perspectiveCalls++;return 80}});
  r.upload(others,false,false,prof,true,null,null,pov());assert.equal(perspectiveCalls,2);
  now+=20;r.upload(others,false,false,prof,true,null,null,pov());assert.equal(perspectiveCalls,2);
  now+=80;r.upload(others,false,false,prof,true,null,null,pov());assert.equal(perspectiveCalls,4);
  draw();assert.equal(counts.lodLowPeople,2);
  r.clear();assert(!r.transitioning());
 }
 {
  const t=T.create(G),p={...g,id:902,stage:'wandering',merchandise:undefined};
  const base=t.guestTemplate(p,'low');assert.equal(t.guestTemplate(p,'low'),base);
  p.stage='riding';assert.notEqual(t.guestTemplate(p,'low'),base);
  p.stage='wandering';assert.equal(t.guestTemplate(p,'low'),base);
  p.stage='motionSickness';p.sicknessProgress=.5;
  const sick=t.guestTemplate(p,'high',undefined,0,undefined,12,true);
  assert.equal(sick,t.guestTemplate(p,'high',undefined,0,T.actionFrame(p,12,true,'high')));
  p.stage='wandering';const high=t.guestTemplate(p);
  p.merchandise={top:{model:'garment',top:'tee',color:'#ffff00'}};
  assert.notEqual(t.guestTemplate(p),high);
  p.merchandise=undefined;assert.deepEqual(t.guestTemplate(p),high);
 }
 console.log('RED-04: settled overhead, throttled zoom/POV, final sample, selection, scale, new visitors, non-advancing capture and appearance changes verified.');

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const names=[...read('index.html').matchAll(/<script src="(assets\/models\/(?:geometry\.js|model-detail\.js|detail-primitives\.js|characters\/[^"?]+\.js))\?v=\d+"/g)].map(m=>m[1]);
const api=vm.runInNewContext(names.map(read).join('\n')+'\n({T:ParkCharacterTemplates,mesh:ParkCharacterTemplates.create(ParkGeometry),G:ParkGeometry})');
const {T,mesh,G}=api;
const g={id:1,stage:'wandering',scale:1,mobility:'walking',shirt:'#3a9cc2',skin:'#e0a77d',hair:'#4d392f',appearance:{style:'crop',top:'tee',bottom:'trousers',head:1,shoulder:1,waist:.9,torso:1,hairColor:'#4d392f',topColor:'#3a9cc2',bottomColor:'#405474',shoes:'#343e46',accent:'#eee3ce'}};
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const normal=mesh.guestTemplate(g);
g.stage='motionSickness';g.sicknessProgress=.5;
assert.equal(T.actionFrame(g,0,true,'high'),3);
assert.equal(T.actionFrame(g,0,false,'high'),2);
assert.equal(T.actionFrame(g,0,true,'low'),2);
assert.equal(T.stationaryPose(g),true);
const bends=[1,2,3].map(f=>mesh.guestTemplate(g,'high',undefined,0,f));
for(const m of bends){assert(m.every(Number.isFinite));assert.equal(m.length,normal.length);assert(!same(m,normal));}
assert(!same(bends[0],bends[2]));assert.equal(mesh.guestTemplate(g,'high',undefined,0,3),bends[2]);
g.stage='wandering';assert.equal(mesh.guestTemplate(g),normal);assert.equal(T.stationaryPose(g),false);
const chair={...g,id:2,mobility:'wheelchair',stage:'motionSickness'};
assert(mesh.guestTemplate(chair).every(Number.isFinite));
const w={id:3,role:'Janitor',scale:1,mobility:'walking',stage:'staffIdle',shirt:'#3a7860',skin:g.skin,hair:g.hair,uniform:{tool:'mop',trousers:'#405474'}};
const carry=mesh.guestTemplate(w);w.job={phase:'approach',target:{presentation:'mop'}};
assert.equal(mesh.guestTemplate(w),carry);w.job.phase='work';
assert.equal(T.stationaryPose(w),true);assert.equal(T.actionFrame(w,0,false,'high'),2);
const strokes=[1,2,3].map(f=>mesh.guestTemplate(w,'high',undefined,0,f));
for(const m of strokes){assert(m.every(Number.isFinite));assert(!same(m,carry));}
assert(!same(strokes[0],strokes[2]));assert.equal(mesh.guestTemplate(w,'high',undefined,0,2),strokes[1]);
w.job.target.presentation='pickup';assert.equal(T.stationaryPose(w),false);assert.equal(mesh.guestTemplate(w),carry);
const Ground=require('../games/gpt-theme-park/simulation/waste/ground-mess.js'),Art=require('../games/gpt-theme-park/assets/models/ground-mess.js');
let verts=[];const art=Art.create(G.create(()=>verts));art.ground(Ground.type('vomit'),{id:1,tile:0},{tilePosition:()=>({x:0,z:0}),TILE:2});
assert(verts.length>180&&verts.length<1200&&verts.every(Number.isFinite));for(let j=0;j<verts.length;j+=10){assert(verts[j]>0&&verts[j]<2&&verts[j+2]>0&&verts[j+2]<2);assert(Math.abs(verts[j+7]-1)<1e-8);}
const Thoughts=require('../games/gpt-theme-park/simulation/visitors/thought-definitions.js').thoughts,Icons=require('../games/gpt-theme-park/ui/visitors/visitor-icons.js'),Staff=require('../games/gpt-theme-park/ui/staff/status-icons.js');
assert(Thoughts.motionSickness.overhead&&Thoughts.motionSickness.persistent&&Icons.art[Thoughts.motionSickness.art]);
const status=Staff.create(()=>null,()=>0);w.job={phase:'work',provider:{id:'ground-cleaning'},target:{presentation:'mop'}};assert.equal(status.thought(w),'moppingWork');assert(Icons.art[Staff.info('moppingWork').art]);w.job.target.presentation='pickup';assert.equal(status.thought(w),'cleaningWork');
const GPU=require('../games/gpt-theme-park/rendering/gpu-crowd.js'),data=new Float32Array(16);
Object.assign(g,{x:0,y:0,z:0,heading:0,walk:1,stage:'motionSickness'});GPU.writeInstance(data,0,g,0,true);assert.equal(data[6],0);assert.equal(data[1],0);
Object.assign(w,{x:0,y:0,z:0,heading:0,walk:1});w.job.target.presentation='mop';GPU.writeInstance(data,0,w,0,true);assert.equal(data[6],0);
console.log('SICK-02: cached bending and mop poses, static motion mode, chair, bounded decal, shared icons and GPU stationary transforms passed.');

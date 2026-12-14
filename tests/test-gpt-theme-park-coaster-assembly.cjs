'use strict';
const assert=require('node:assert/strict');
const base='../games/gpt-theme-park/';
const Core=require(base+'simulation/tracks/track-core.js');
const Profiles=require(base+'simulation/tracks/profiles.js');
const Geometry=require(base+'assets/models/geometry.js');
const Models=require(base+'assets/models/rides/custom-track.js');
const p=Profiles.drafts.get('custom_steel_coaster');
const a={x:10,y:3,z:10,yaw:Math.PI/2,pitch:.12,bank:.3},end={x:20,y:8,z:15,yaw:.7,pitch:.25,bank:.6};
const section=Profiles.pillarSection(p,'sample',a,end,{supports:[end]});
const verts=[],model=Models.create(Geometry.create(()=>verts),{},{});
const counts=[];
for(const level of [0,1,2]){
 verts.length=0;
 const groups=model.coasterSection({section,a,end},p,level);
 const timeline=Core.meshPlacement(verts.length/10,groups,section.samples[0]);
 assert.equal(timeline.delays.length,verts.length/10);
 assert(timeline.cues.length>2);
 assert.equal(Math.min(...timeline.delays),0);
 assert(Math.max(...timeline.delays)<timeline.duration);
 for(const group of groups)assert(timeline.delays.slice(group.from,group.to).every(v=>v===timeline.delays[group.from]));
 counts.push(timeline.cues.length);
}
assert(counts.every(n=>n===counts[0]));
verts.length=0;
const continuous=model.coasterSection({section,a,end},{...p,visual:{...p.visual,assemblyLength:0}},1);
assert.equal(Core.meshPlacement(verts.length/10,continuous).cues.length,2);
const single=Core.meshPlacement(6,[],a);
assert.equal(single.cues.length,1);assert(single.delays.every(n=>n===0));
assert.throws(()=>Core.meshPlacement(6,[{order:0,from:0,to:3,point:a}]));
assert.throws(()=>Core.meshPlacement(6,[{order:0,from:0,to:6,point:a},{order:1,from:3,to:6,point:end}]));
console.log('Coaster assembly groups, all detail levels, continuous rail fallback and range validation passed:',counts);

const fs=require('node:fs'),path=require('node:path');
const scene=fs.readFileSync(path.join(__dirname,base,'rendering/scene.js'),'utf8');
const start=scene.indexOf(' const coasterSectionArt=new WeakMap(),coasterAssembly=new Map();');
const stop=scene.indexOf(' let titleMeshes',start);
assert(start>=0&&stop>start);
const released=[];
const effects=new Function('releaseMesh','let coasterDraftRevision=1;'+scene.slice(start,stop)+
 '\nreturn {coasterAssembly,animateCoasterSections,coasterAnimating,advanceCoasterAnimation,clearCoasterAnimation,get revision(){return coasterDraftRevision}}')(
 mesh=>{if(mesh)released.push(mesh)});
const sectionId={},gpuMesh={};
effects.animateCoasterSections([sectionId]);
assert(effects.coasterAnimating());assert.equal(effects.revision,null);
const entry=effects.coasterAssembly.get(sectionId);entry.mesh=gpuMesh;entry.duration=.2;
effects.advanceCoasterAnimation(1000,true);assert.equal(entry.elapsed,0);
effects.advanceCoasterAnimation(5000,true);assert.equal(entry.elapsed,.1);
effects.advanceCoasterAnimation(5100,true);assert(!effects.coasterAnimating());assert.equal(released[0],gpuMesh);
effects.animateCoasterSections([sectionId]);
effects.advanceCoasterAnimation(5200,false);assert(!effects.coasterAnimating());
console.log('Coaster assembly renderer lifecycle passed');

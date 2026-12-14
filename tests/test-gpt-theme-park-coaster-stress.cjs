'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const Profiles=require(root+'simulation/tracks/profiles.js');
const Core=require(root+'simulation/tracks/track-core.js');
const Clearance=require(root+'simulation/tracks/clearance.js');
const Construction=require(root+'simulation/tracks/coaster-construction.js');
const Visuals=require(root+'assets/models/upgrade-visuals.js');
const p=Profiles.drafts.get('custom_steel_coaster');
const point=(id,x,y,z,yaw=Math.PI/2)=>({id,x,y,z,yaw,pitch:0,bank:0});
const index=Clearance.create(2),sections=[];
let start=Date.now(),records=0;
for(let i=0;i<1024;i++){
 const x=(i%32)*32+8,z=Math.floor(i/32)*16+8,a=point('a',x,10,z),b=point('b',x+12,10,z);
 const section=Object.freeze(Profiles.pillarSection(p,'s'+i,a,b,{supports:[b]}));
 sections.push(section);index.set(i,section,{vertical:true});records+=index.coverage(section).length;
}
const buildMs=Date.now()-start,cells=index.size;
start=Date.now();
for(let j=0;j<100000;j++){
 const i=j%1024,x=(i%32)*32+8,z=Math.floor(i/32)*16+8,tx=Math.floor((x+5)/2),tz=Math.floor(z/2);
 assert(index.any(tx,tz,r=>r.owner===i&&r.minY<11&&r.maxY>9));
 assert(!index.any(tx,tz,r=>Clearance.overlaps(r,{minY:0,maxY:3})));
}
const queryMs=Date.now()-start;
const sample=index.at(Math.floor((8+5)/2),Math.floor((Math.floor(512/32)*16+8)/2))[0];
start=Date.now();
for(let i=0;i<256;i++)assert(index.remove(i,sections[i].id));
assert.equal(index.size,cells*.75);
assert.strictEqual(index.at(6,132)[0],sample);
const removeMs=Date.now()-start;
// Use real curve validation and independently check accepted curves' exact
// derivatives on a dense deterministic grid. No timing thresholds in CI.
let seed=12345;
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const sub=(a,b)=>a.map((x,i)=>x-b[i]),mul=(a,n)=>a.map(x=>x*n),add=(a,b)=>a.map((x,i)=>x+b[i]),mag=v=>Math.hypot(...v);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const xyz=p=>[p.x,p.y,p.z],tan=p=>[Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),Math.cos(p.yaw)*Math.cos(p.pitch)];
const limits=p.constructionClearance;let accepted=0,rejected=0,checks=0;
start=Date.now();
for(let i=0;i<2000;i++){
 const a=point('a',0,5,0,Math.PI/2+(rnd()-.5)*2),b=point('b',3+15*rnd(),5+(rnd()-.5)*10,(rnd()-.5)*10,Math.PI/2+(rnd()-.5)*2);
 a.pitch=(rnd()-.5)*1.8;b.pitch=(rnd()-.5)*1.8;a.bank=(rnd()-.5)*2;b.bank=(rnd()-.5)*2;
 if(Core.pillarIssue(a,b,limits)){rejected++;continue}
 accepted++;
 const A=xyz(a),D=xyz(b),span=mag(sub(D,A)),B=add(A,mul(tan(a),span/3)),C=sub(D,mul(tan(b),span/3));
 const V=[mul(sub(B,A),3),mul(sub(C,B),3),mul(sub(D,C),3)],W=[mul(sub(V[1],V[0]),2),mul(sub(V[2],V[1]),2)];
 for(let j=0;j<=128;j++){
  const t=j/128,u=1-t,v=add(add(mul(V[0],u*u),mul(V[1],2*u*t)),mul(V[2],t*t)),w=add(mul(W[0],u),mul(W[1],t)),speed=mag(v);
  assert(speed**3/(mag(cross(v,w))||1e-30)>=limits.minRadius-1e-7);
  assert(Math.abs(v[1])/Math.hypot(v[0],v[2])<=limits.maxGrade+1e-7);
  assert(Math.abs(b.bank-a.bank)/speed<=limits.maxBankRate+1e-7);checks++;
 }
}
assert(accepted>0&&rejected>0);
const curveMs=Date.now()-start;
// A deliberately large synthetic map exercises the actual paid construction
// API at the profile's maximum pillar count, without changing live map limits.
const design=Profiles.stationDesign,id=design.id,items={[id]:{id,name:'Steel Viper',cat:'rides',w:design.w,h:design.h,height:design.height,coasterStation:design,coasterTrackProfile:p}};
const api=Construction.create({items,tile:2,inside:(x,z)=>x>=0&&z>=0&&x<2000&&z<2000,owned:()=>true,reserved:()=>false,tileKey:({x,z})=>x+':'+z,legacyTracks:()=>new Set(),
 fixed:b=>[Clearance.box(b.x*2,b.z*2,items[b.id].w*2,items[b.id].h*2,0,items[b.id].height)],footprint:(id,x,z)=>({x,z,w:items[id].w,h:items[id].h}),sceneryRandomizable:()=>false});
const b={id,x:10,z:22,rot:0,coasterRoute:api.empty},park={builds:[b],cash:1e7},exit=api.sockets(b).exit;
const pillars=Array.from({length:128},(_,i)=>point('p'+i,exit.x+12*(i+1),8,exit.z));
start=Date.now();const edit=api.edit(park,b,{...api.empty,pillars});assert(edit.ok,edit.reason);const editMs=Date.now()-start;
const paid=b.coasterRoute,cash=park.cash,old=api.geometry(b)[0].section,env=api.environment(park);
start=Date.now();
for(let i=0;i<50;i++){
 const raw={...paid,pillars:paid.pillars.map((p,j)=>j===127?{...p,y:8+(i%3)*.25}:p)};
 const preview=api.preview(park,b,raw,env,{geometryOnly:true});
 assert(preview.ok,preview.reason);assert.strictEqual(b.coasterRoute,paid);assert.equal(park.cash,cash);assert.strictEqual(api.geometry(b)[0].section,old);
}
const previewMs=Date.now()-start;
const attachments=Visuals.clearanceAttachments({visualAttachments:{roof:{x:0,y:5,z:0},machinery:{x:1,y:.3,z:0}}});
assert.equal(attachments.length,2);assert(attachments.some(a=>a.anchor.y===5&&a.height===.42));
assert(!Object.hasOwn(Visuals.pose(0,0,0,0),'clearanceAttachments'));
console.log('COASTER-04 synthetic stress:',{sections:1024,records,cells,buildMs,queries:200000,queryMs,removed:256,removeMs,accepted,rejected,checks,curveMs,pillars:128,editMs,previews:50,previewMs});

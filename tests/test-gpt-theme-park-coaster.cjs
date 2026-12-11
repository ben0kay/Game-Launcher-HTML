'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/visitors.js'),C=require('../games/gpt-theme-park/coaster.js');
const s=M.defaults(),p=(x,z)=>({x,z});assert(M.place(s,'coaster',6,12).ok);const b=s.builds[0];assert.equal(M.footprint(b.id,b.x,b.z,b.rot).w,12);assert(!M.place(s,'tree',8,13).ok);assert(M.placeQueue(s,p(8,24),p(8,26)).ok);assert(M.placePaths(s,'plaza',p(15,24),p(15,27)).ok);assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);
for(let rot=0;rot<4;rot++){const f=M.footprint('coaster',10,10,rot);for(const port of M.ports('coaster',10,10,rot))assert(port.x===f.x-1||port.x===f.x+f.w||port.z===f.z-1||port.z===f.z+f.h)}
assert.equal(C.loopCount,1);assert.equal(C.samples.filter(p=>p.loop).length,64);
for(let i=0;i<C.samples.length;i++){const a=C.samples[i],b=C.samples[(i+1)%C.samples.length];assert(Math.abs(a.x)<11.5&&Math.abs(a.z)<11.5&&a.y>0);assert([...a.side,...a.up,...a.tangent].every(Number.isFinite));assert(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<1)}
// All panels stay within the existing footprint and leave both access corridors open.
const fence=C.fencePanels(M.items.coaster.ports);
assert(fence.length>30&&fence.length<60);
for(const panel of fence){
 const [a,b]=[panel.a,panel.b];assert([...a,...b].every(v=>Math.abs(v)<=11.90+1e-6));
 assert(Math.hypot(a[0]-b[0],a[1]-b[1])<=2.4+1e-6);
 if(a[1]===11.9&&b[1]===11.9)for(const port of M.items.coaster.ports){
  const mid=(port.x+.5)*2-12;
  assert(Math.max(a[0],b[0])<=mid-1.18+1e-6||Math.min(a[0],b[0])>=mid+1.18-1e-6,'front fence leaves port opening');
 }
}
for(let rot=0;rot<4;rot++){
 const c=Math.cos(rot*Math.PI/2),s=Math.sin(rot*Math.PI/2);
 for(const port of M.ports('coaster',10,10,rot)){
  const x=(port.x+.5)*2-32,z=(port.z+.5)*2-32;
  const lx=x*c+z*s,lz=-x*s+z*c;
  assert(Math.abs(lz-13)<1e-6&&[ -7,7 ].some(v=>Math.abs(v-lx)<1e-6));
 }
}
const sim=V.create();sim.updateNetwork(s.builds);assert.equal(sim.rides.rides.size,1);assert(!sim.rides.rides.get('6:12').ready);
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),dir=path.join(__dirname,'../games/gpt-theme-park');let uploads=0,tris=0,tints=[],progress=[],delayBuffers=[];
const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:(_p,k)=>k,createBuffer:()=>({}),bufferData:(_t,a)=>{uploads++;assert(a.every(Number.isFinite));if(a.some(v=>Math.abs(v-2.5)<1e-6))delayBuffers.push(Array.from(a))},drawArrays:(_a,_b,n)=>tris+=n/3,uniform1f:(loc,x)=>{if(loc==='uSelected')tints.push(x);if(loc==='uBuildProgress')progress.push(x)},isContextLost:()=>false},{get:(o,k)=>o[k]??(()=>{})});
const cv={clientWidth:1280,clientHeight:720,getContext:()=>gl,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720}),addEventListener(){}};
const S=vm.runInNewContext(fs.readFileSync(path.join(dir,'scene.js'),'utf8')+'\nParkScene;', {document:{getElementById:id=>id==='world'?cv:{hidden:true}},window:{devicePixelRatio:1},ParkModel:M,ParkCoaster:C,console});assert(S.available);S.fit();const q=S.project(24,7,36);assert.equal(S.hitStructure(q.x,q.y,s.builds),b);assert.equal(S.draw(false,0,1,s.builds,null,false,1,null,[],true,new Map(),b),tris);assert(tints.includes(.2));const before=uploads;for(let i=0;i<30;i++)S.draw(false,0,1,s.builds,null,false,1,null,[],true,new Map(),b);assert.equal(uploads,before);
const renderConstruction=minutes=>S.draw(false,0,1,s.builds,null,false,2,null,[],true,new Map(),b,minutes);
progress=[];renderConstruction(s.minutes+2);assert(progress.every(p=>p<0),'track waits for the station');
const during=uploads;progress=[];renderConstruction(s.minutes+10);
assert(progress.some(p=>p>=0),'track uses staggered animation');
assert.equal(uploads,during,'construction meshes are reused between phases');
assert(delayBuffers.some(a=>a.some(v=>Math.abs(v-.12)<1e-6)&&a.some(v=>Math.abs(v-2.5)<1e-6)),'fence shares staggered track construction delay buffer');
const warnings=V.create(),empty=M.defaults();
const ride=M.place(empty,'carousel',14,24).build;
warnings.updateNetwork(empty.builds);
assert.deepEqual(warnings.rides.rides.get(M.ownerKey(ride)).warnings.map(p=>p.kind),['entrance','exit']);
assert(M.placeQueue(empty,p(14,28),p(14,29)).ok);
warnings.updateNetwork(empty.builds);
const tail=warnings.rides.rides.get(M.ownerKey(ride)).warnings[0];
assert.deepEqual([tail.kind,tail.x,tail.z],['queue',14,29]);
console.log('Coaster: closed track, inversion, rotated ports, unconnected ride, saves, selection and mesh caching passed.');

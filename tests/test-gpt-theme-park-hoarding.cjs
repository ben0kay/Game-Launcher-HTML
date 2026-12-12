'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),C=require('../games/gpt-theme-park/coaster.js');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),dir=path.join(__dirname,'../games/gpt-theme-park');
let uploads=0,wallProgress=[],deleted=0,shaderText='';
const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:(_p,k)=>k,createBuffer:()=>({}),bufferData:(_t,a)=>{uploads++;assert(a.every(Number.isFinite))},deleteBuffer:()=>deleted++,uniform1f:(k,v)=>{if(k==='uWallClear')wallProgress.push(v)},shaderSource:(_s,source)=>shaderText+=source,isContextLost:()=>false},{get:(o,k)=>o[k]??(()=>{})});
const cv={clientWidth:1280,clientHeight:720,getContext:()=>gl,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720}),addEventListener(){}};
const S=vm.runInNewContext(fs.readFileSync(path.join(dir,'scene.js'),'utf8')+'\nParkScene;', {document:{getElementById:i=>i==='world'?cv:{hidden:true}},window:{devicePixelRatio:1},ParkModel:M,ParkCoaster:C,console});
assert(S.available);assert(shaderText.includes('p.y-=2.85*drop'));
for(const id of ['coaster','balloon_shop','recruitment','carousel'])for(let rot=0;rot<4;rot++){
 const b={id,x:6,z:7,rot},f=M.footprint(id,b.x,b.z,rot),panels=S.hoardingPanels(b);
 assert.equal(panels.length,2*(f.w+f.h));
 assert.deepEqual(panels,S.hoardingPanels(b),'deterministic order');
 assert(new Set(panels.map(p=>Math.floor(p.delay*5))).size>2);
 for(const p of panels){
  assert(p.x>=f.x*2+.11&&p.x<=(f.x+f.w)*2-.11);
  assert(p.z>=f.z*2+.11&&p.z<=(f.z+f.h)*2-.11);
  assert(p.delay>=0&&p.delay<2.43);
 }
}
const s=M.defaults(),b=M.place(s,'coaster',6,12).build,draw=(time,revision=1,animate=true,rides=new Map())=>S.draw(false,0,1,s.builds,null,false,revision,null,[],animate,rides,null,time);
const finish=b.completesAt;
const initial=draw(s.minutes);assert(initial>0);assert(!S.hoardingAnimating());assert(wallProgress.every(x=>x<0));
const count=uploads;draw(s.minutes+3);assert.equal(uploads,count,'construction meshes cached');
M.finishConstruction(s.builds,finish);wallProgress=[];draw(finish,2);assert(S.hoardingAnimating());assert(wallProgress.includes(0));
const after=uploads;wallProgress=[];draw(finish+1.1,2);assert(wallProgress.some(x=>Math.abs(x-1.1)<1e-7));assert.equal(uploads,after,'wall removal uses shader, not vertex uploads');
wallProgress=[];const clear=draw(finish+3.3,2);assert(!S.hoardingAnimating());assert(wallProgress.every(x=>x<0));assert.equal(uploads,after);
b.open=false;const r={id:M.ownerKey(b),phase:'loading',queue:[],riders:[],entryKey:0};const rides=new Map([[r.id,r]]);
r.evacuating=true;const closing=draw(finish+4,3,true,rides);
r.evacuating=false;const closed=draw(finish+4,3,true,rides);assert(closed>closing+1000,'closed ride has a substantial continuous perimeter');
const cached=uploads;draw(finish+4,3,true,rides);assert.equal(uploads,cached);
b.open=true;assert.equal(draw(finish+4,3,true,rides),closing);
const shop=M.place(s,'balloon_shop',22,22).build;draw(s.minutes,4,false);M.finishConstruction([shop],shop.completesAt);draw(s.minutes+9,5,false);assert(!S.hoardingAnimating(),'reduced motion removes immediately');
console.log('Hoarding: all perimeter tiles, rotation, deterministic removal, cached buffers, closure/evacuation, reopening and reduced motion passed.');

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=p=>fs.readFileSync(path.join(dir,p),'utf8');
const S=require(path.join(dir,'assets/models/library/construction-scaffolds.js'));
const Sky=require(path.join(dir,'assets/buildings/rides/thrill/skyloop/model.js'));
const commands=()=>{const list=[];return {list,geo:{box:(...a)=>list.push(['box',...a]),rod:(...a)=>list.push(['rod',...a])}}};
// Frozen pre-refactor art recipes: test-only ordered command references.
function legacyPerimeter(geo,s){const {box,rod}=geo; function genericScaffold(s){
  const x0=s.x-s.w/2+.38,x1=s.x+s.w/2-.38,z0=s.z-s.d/2+.38,z1=s.z+s.d/2-.38;
  const tiers=Math.min(4,Math.max(1,Math.ceil(s.height/2.7))),steel='#9b8764',brace='#b8a17a',deck='#87765a';
  const sides=[[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]];
  for(const [a,b] of sides){
   const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),bays=Math.min(6,Math.max(1,Math.ceil(length/2.8)));
   const at=(i,y)=>[a[0]+dx*i/bays,y,a[1]+dz*i/bays];
   for(let i=0;i<bays;i++){
    const p=at(i,.13);
    box(p[0],.13,p[2],.13,s.height,.13,steel);
    for(let t=0;t<tiers;t++){
     const lo=.16+t*s.height/tiers,hi=.13+(t+1)*s.height/tiers;
     rod(at(i,hi),at(i+1,hi),.045,steel,4);
     rod(at(i,lo),at(i+1,hi),.033,brace,4);
     rod(at(i,hi),at(i+1,lo),.033,brace,4);
    }
   }
   // Narrow work platforms along the perimeter, inside the temporary walls.
   for(let t=1;t<=tiers;t++){
    const y=.13+t*s.height/tiers-.08;
    box((a[0]+b[0])/2,y,(a[1]+b[1])/2,dx?length:.22,.08,dz?length:.22,deck);
   }
  }
 }
genericScaffold(s);}
function legacySky(geo,x,z){const {box,rod}=geo; function coasterSite(x,z){
  const steel='#cc8e38',deck='#ead194';
  box(x,.05,z+10,22,.12,3.8,'#a59b84');
  for(const X of [-10.9,-5.45,0,5.45,10.9]){
   for(const Z of [8.25,11.65]){
    box(x+X,.03,z+Z,.43,.13,.43,'#555966');
    rod([x+X,.16,z+Z],[x+X,5.55,z+Z],.071,steel,5);
   }
   for(const h of [1.65,3.35,5.05])rod([x+X,h,z+8.25],[x+X,h,z+11.9],.057,steel,5);
  }
  for(const Z of [8.25,11.65])for(let i=0;i<4;i++){
   const X=x-10.9+i*5.45;
   for(const h of [1.65,3.35,5.05])rod([X,h,z+Z],[X+5.45,h,z+Z],.055,steel,5);
   for(const h of [.20,1.85,3.50])rod([X,h,z+Z],[X+5.45,h+1.45,z+Z],.045,'#a86b3a',5);
   box(X+2.73,3.25,z+Z,5.2,.11,.56,deck);
  }
  for(const [X,Z] of [[-9,6.9],[-7.6,6.9],[8.6,6.9]]){box(x+X,.045,z+Z,1.05,.28,.73,'#b18e59');box(x+X,.33,z+Z,.93,.14,.65,'#e4b96f')}
 }
coasterSite(x,z);}
for(const w of [2,4,10,24])for(const d of [2,6,18])for(const height of [1.8,4.75,12])for(const x of [0,37.3]){
 const a=commands(),b=commands(),s={x,z:19.8,w,d,height};
 legacyPerimeter(a.geo,s);S.perimeter(b.geo,s);assert.deepEqual(b.list,a.list);
}
for(const [x,z] of [[0,0],[32,18],[-17.25,51.3],[5.45,-19.2]]){
 const a=commands(),b=commands();legacySky(a.geo,x,z);
 Sky.create(b.geo,{}, {}, {}).coaster.build({x,z,part:'site'});assert.deepEqual(b.list,a.list);
}
const partial=commands();S.perimeter(partial.geo,{x:0,z:0,w:6,d:4,height:12},{sides:['back']});
assert(partial.list.length>0&&partial.list.length<100);
assert(partial.list.some(c=>c[0]==='box'&&c[1]===2.62&&c[2]===.13&&c[3]===-1.62));
assert.throws(()=>S.perimeter(partial.geo,{x:0,z:0,w:6,d:4,height:Infinity}));
assert.throws(()=>S.style('missing'));
const urls=[...read('index.html').matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]),names=urls.map(s=>s.split('?')[0]),worker=read('park-sw.js');
const library='assets/models/library/construction-scaffolds.js';
for(const consumer of ['assets/buildings/rides/thrill/skyloop/model.js','rendering/construction.js']){
 assert(names.indexOf(library)>=0&&names.indexOf(library)<names.indexOf(consumer));
 assert(worker.includes("'"+urls[names.indexOf(consumer)]+"'"));
}
assert(worker.includes("'"+urls[names.indexOf(library)]+"'"));
console.log('Construction scaffold command parity, partial/tall bounds and loader/cache checks passed.');

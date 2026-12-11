'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/visitors.js'),C=require('../games/gpt-theme-park/coaster.js'),T=require('../games/gpt-theme-park/track.js'),R=require('../games/gpt-theme-park/rides.js');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),dir=path.join(__dirname,'../games/gpt-theme-park');
const groups=M.catalogue.scenery.groups,ids=groups.flatMap(g=>g.ids);assert.equal(groups.length,5);assert.equal(ids.length,26);assert.equal(new Set(ids).size,26);assert.deepEqual(ids,M.catalogue.scenery.ids);
const s=M.defaults();assert(M.placePaths(s,'plaza',{x:2,z:2},{x:16,z:17}).ok);const paths=V.graph(s.builds).paths.size;
ids.forEach((id,i)=>{assert.equal(M.items[id].cat,'scenery');assert(M.place(s,id,2+(i%5)*3,2+Math.floor(i/5)*3,i%4).ok)});
assert.equal(V.graph(s.builds).paths.size,paths);assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(s))),s);
const multi=M.defaults();assert(M.placePaths(multi,'plaza',{x:10,z:10},{x:11,z:11}).ok);assert(M.place(multi,'grand_fountain',10,10).ok);assert(!M.place(multi,'tree',11,11).ok);assert(M.remove(multi,11,11));assert.equal(multi.builds.length,4);
assert(M.place(multi,'lily_pond',20,20,1).ok);assert.deepEqual(M.footprint('lily_pond',20,20,1),{x:20,z:20,w:2,h:3});assert(!M.place(multi,'grand_fountain',39,39).ok);assert(!M.place(multi,'grand_fountain',18,38).ok);assert(M.placePaths(multi,'garden',{x:6,z:6},{x:6,z:6}).ok);assert(M.place(multi,'grand_fountain',5,5).ok);assert.equal(M.sceneryPaving(multi,multi.builds.at(-1)),'garden');assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(multi))),multi);
let uploads=0;const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:(_p,k)=>k,createBuffer:()=>({}),bufferData:(_t,a)=>{uploads++;assert(a.every(Number.isFinite))},isContextLost:()=>false},{get:(o,k)=>o[k]??(()=>{})});
const cv={clientWidth:1280,clientHeight:720,getContext:()=>gl,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720}),addEventListener(){}};
const S=vm.runInNewContext(fs.readFileSync(path.join(dir,'scene.js'),'utf8')+'\nParkScene;', {document:{getElementById:id=>id==='world'?cv:{hidden:true}},window:{devicePixelRatio:1},ParkModel:M,ParkCoaster:C,ParkTrack:T,ParkRides:R,console});
assert(S.available);for(const id of ids){let faces=0;S.preview({id,x:0,z:0,rot:0},{width:128,height:80,getContext:()=>({clearRect(){},beginPath(){},moveTo(x,y){assert(Number.isFinite(x)&&Number.isFinite(y))},lineTo(x,y){assert(Number.isFinite(x)&&Number.isFinite(y))},closePath(){},fill(){faces++}})});assert(faces>0,id+' preview is empty')}
S.draw(false,0,1,s.builds,null,false,1);const before=uploads;for(let i=0;i<20;i++)S.draw(false,0,1,s.builds,null,false,1);assert.equal(uploads,before);
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');assert(html.includes('id="scenery-tabs"'));for(const g of groups)assert(html.includes('id="scenery-'+g.icon+'"'));
console.log('Scenery collection: all 26 models, placement overlays, save round trip, previews and static caching passed.');

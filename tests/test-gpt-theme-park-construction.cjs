'use strict';
const assert=require('node:assert/strict'),M=require('../games/gpt-theme-park/model.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),R=require('../games/gpt-theme-park/simulation/rides/rides.js'),C=require('../games/gpt-theme-park/assets/tracks/coaster.js'),Shops=require('../games/gpt-theme-park/simulation/facilities/shops.js'),Games=require('../games/gpt-theme-park/simulation/facilities/carnival.js');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),dir=path.join(__dirname,'../games/gpt-theme-park');
let uploads=0,wall=-1,progress=-1,draws=[];
const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:(_p,k)=>k,createBuffer:()=>({}),bufferData:(_t,a)=>{uploads++;assert(a.every(Number.isFinite))},uniform1f:(k,v)=>{if(k==='uWallClear')wall=v;if(k==='uBuildProgress')progress=v},drawArrays:(_m,_s,n)=>draws.push({wall,progress,n}),isContextLost:()=>false},{get:(o,k)=>o[k]??(()=>{})});
const cv={clientWidth:1280,clientHeight:720,getContext:()=>gl,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720}),addEventListener(){}};
const S=vm.runInNewContext(require('./helpers/gpt-theme-park-scene.cjs')()+'\nParkScene;', {...require('./helpers/gpt-theme-park-scene.cjs').globals,performance:require('node:perf_hooks').performance,document:{getElementById:i=>i==='world'?cv:{hidden:true}},window:{devicePixelRatio:1},ParkModel:M,ParkCoaster:C,ParkRides:R,ParkTrack:require('../games/gpt-theme-park/simulation/tracks/track.js'),ParkCarnival:Games,console});
assert(S.available);
const ids=['lemonade','burger','staff_lounge','carousel','ferris_wheel','splash','carnival_water_blaster'];
let revision=100;
for(const id of ids)for(let rot=0;rot<4;rot++){
 let s=M.defaults();
 if(id==='ferris_wheel'){
  s.progression.completedResearch=['unlock_ferris_wheel'];
  s.progression.acquiredBlueprints=['unlock_ferris_wheel'];
  s=M.normalize(s);
 }
 const result=M.place(s,id,14,23,rot),b=result.build;
 assert(result.ok,id+': '+result.reason);assert(M.constructing(b));
 const c=M.items[id].construction,start=s.minutes,finish=b.completesAt;
 assert.equal(finish,start+c.shell+c.finish);assert.deepEqual(M.normalize(structuredClone(s)),s);
 const draw=t=>{draws=[];return S.draw(false,0,1,s.builds,null,false,revision,null,[],true,new Map(),null,t,[],s.parcels,false,null,true)};
 revision++;assert(draw(start)>0);assert(S.hoardingAnimating());
 assert.equal(M.constructionStatus(b,start).wallRise,0);assert.equal(M.constructionStatus(b,start+.7).shell,0);
 const initialWall=draws.find(d=>d.wall>=3.19);assert(initialWall,'wall starts hidden');
 const initialUploads=uploads;draw(start+.7);assert(draws.some(d=>d.wall>0&&d.wall<3.19));assert.equal(uploads,initialUploads);
 draw(start+M.HOARD_RISE);assert(!S.hoardingAnimating());assert.equal(M.constructionStatus(b,start+M.HOARD_RISE).shell,0);
 const n=uploads;draw(start+c.shell/2);assert.equal(uploads,n,'shell cached '+id);
 draw(start+c.shell+c.finish/2);assert(draws.some(d=>d.progress>0&&d.n>0),'finish geometry '+id);assert.equal(uploads,n,'finish cached '+id);
 s.minutes=finish;assert(M.finishConstruction(s.builds,finish));assert(!M.constructing(b));revision++;
 draw(finish);assert(S.hoardingAnimating());const count=uploads;
 draw(finish+1);assert(draws.some(d=>d.wall>0));assert.equal(uploads,count);
 draw(finish+4);assert(!S.hoardingAnimating());assert.equal(uploads,count);
 assert.deepEqual(M.normalize(structuredClone(s)),s);
}
const old=M.defaults();old.builds.push({id:'burger',x:10,z:10,rot:0});
assert(!M.constructing(M.normalize(old).builds[0]),'legacy completed building remains complete');
const park=M.defaults(),p=(x,z)=>({x,z});
assert(M.placePaths(park,'plaza',p(16,37),p(22,37)).ok);
assert(M.placePaths(park,'garden',p(19,38),p(19,39)).ok);
const burger=M.place(park,'burger',16,35).build,game=M.place(park,'carnival_water_blaster',19,34).build;
assert(burger&&game);const net=V.graph(park.builds),shops=Shops.create(),games=Games.create();
shops.sync(park.builds,net);games.sync(park.builds,net);
const shop=shops.shops.get(M.ownerKey(burger)),carnival=games.games.get(M.ownerKey(game));
const guest={...V.center(shop.access.entry),node:shop.access.entry,stage:'wandering',money:20,hunger:90};
assert(!shops.canEnter(guest,shop));assert(!carnival.ready);
park.minutes+=10;M.finishConstruction(park.builds,park.minutes);shops.sync(park.builds,net);games.sync(park.builds,net);
assert(shops.canEnter(guest,shop));assert(carnival.ready);
console.log('All seven assembly assets: four rotations, construction clock, saves, cached shell/finish, hoarding reveal and operational gating passed.');

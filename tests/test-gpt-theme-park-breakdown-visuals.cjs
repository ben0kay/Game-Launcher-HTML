'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const Geometry=require('../games/gpt-theme-park/assets/models/geometry.js');
const Renderer=require('../games/gpt-theme-park/rendering/construction.js');
let verts=[],uploads=0,releases=0;
const geo=Geometry.create(()=>verts);
const upload=make=>{verts=[];make();assert(verts.every(Number.isFinite));uploads++;return {count:verts.length/10}};
const releaseMesh=m=>{if(m)releases++};
const renderer=Renderer.create(geo,M,{object(){},upload,releaseMesh,replace:(m,make)=>{releaseMesh(m);return upload(make)},progress:()=>1});
const park=M.defaults(),b=M.place(park,'carousel',6,12).build;
M.finishConstruction([b],b.completesAt);
let revision=1,minutes=park.minutes;
const ride={entryKey:0,ready:true,queue:[],riders:[]},rides=new Map([[M.ownerKey(b),ride]]);
function update(){renderer.update(park.builds,rides,null,revision,minutes,false)}
function smoke(animate=true,visible=null){const list=[];renderer.drawSmoke((m,p,alpha)=>list.push({m,x:p.x,y:p.y,z:p.z,scale:p.side[0],alpha}),minutes,animate,visible);return list}
function barrier(){let result;renderer.drawBarriers(m=>{result??=m});return result}
update();assert.equal(smoke().length,0);
b.open=false;update();const manual=barrier();assert(manual.count>0);assert.equal(smoke().length,0);
b.breakdown=true;update();assert(barrier().count>manual.count,'breakdown has extra safety decoration');
assert.equal(smoke(true,()=>false).length,0);assert(!renderer.smokeAnimating());
const first=smoke();assert(first.length>=4&&first.length<=5);assert(renderer.smokeAnimating());assert(first.every(p=>p.m===first[0].m&&p.alpha>0&&p.alpha<1));
const uploaded=uploads;minutes+=.15;update();const second=smoke();assert.equal(uploads,uploaded,'steady smoke has no new GPU mesh upload');
assert.notDeepEqual(second,first,'puffs advance');
assert(first[0].scale>first.at(-1).scale,'older clouds expand');
assert(first[0].alpha<first[1].alpha,'older cloud fades');
const still=smoke(false);minutes+=1;update();assert.deepEqual(smoke(false),still,'reduced-motion pose is static');
ride.riders.push({});update();assert(smoke().length>0,'smoke may start while safely evacuating');ride.riders.length=0;
const released=releases;b.breakdown=false;update();assert.equal(smoke().length,0);assert(releases>released,'smoke mesh released on repair');
assert.equal(barrier().count,manual.count,'manual closure returns to ordinary barrier');
b.open=true;update();assert.equal(barrier().count,0);
for(let rot=0;rot<4;rot++){b.rot=rot;b.breakdown=true;revision++;update();assert(barrier().count>manual.count);assert(smoke().length>0)}
const density=severity=>{
 b.breakdownIncident={severity};update();
 return smoke(false).reduce((sum,p)=>sum+p.alpha*p.scale*p.scale,0);
};
const smokeUploads=uploads,ordinary=density('breakdown'),major=density('major_breakdown'),critical=density('critical_breakdown');
assert(ordinary<major&&major<critical);assert.equal(uploads,smokeUploads,'severity uses the same mesh');
renderer.clearSmoke();assert.equal(smoke().length,0);assert(!renderer.smokeAnimating());
console.log('Breakdown visuals: actual closure flags, shared safety geometry, rotation, culling, fade, static pose, cached smoke and cleanup passed.');

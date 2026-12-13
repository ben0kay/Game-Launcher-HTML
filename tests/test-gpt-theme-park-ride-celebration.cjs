'use strict';
const assert=require('node:assert/strict');
const Renderer=require('../games/gpt-theme-park/rendering/construction.js');
const items={ride:{cat:'rides'},mini:{cat:'play',catalogueCategory:'rides'},shop:{cat:'shops'}};
const model={items,footprint:(id,x,z,rot)=>({x,z,w:rot%2?3:5,h:rot%2?5:3}),constructing:b=>b.building===true,
 constructionStatus:b=>b.building?{wallRise:1}:null,isDown:b=>!!b.closed,buildingState:()=> 'closed',
 ownerKey:b=>b.id,buildingPorts:()=>[],HOARD_RISE:1.4};
let uploads=0,releases=0,vertices=0,draws=[];
const renderer=Renderer.create({box:()=>{vertices+=36},rod(){},vertexCount:()=>vertices},model,{
 object(){},upload(make){vertices=0;make();return {id:++uploads,count:vertices}},replace(old,make){vertices=0;make();return {count:vertices}},
 releaseMesh(){releases++},progress:x=>x});
const ride={id:'ride',x:10,z:20,rot:1,building:true},shop={id:'shop',x:0,z:0,rot:0,building:true};
const records=new Map([['ride',{ready:false}]]);
items.ride.ride={};
let previousBuilds='',revision=0;
const update=(builds,minute,motion=true)=>{const key=builds.map(b=>b.id).join(',');if(key!==previousBuilds){previousBuilds=key;revision++}renderer.update(builds,records,null,revision,minute,motion)};
const paint=()=>{draws=[];renderer.drawBarriers((...args)=>draws.push(args));return draws.filter(a=>a[6]&&a[0]?.count)};
update([ride,shop],0);const initial=uploads;
ride.building=shop.building=false;update([ride,shop],1);assert.equal(uploads,initial,'waiting ride and finished shop do not celebrate');
records.get('ride').ready=true;update([ride,shop],2);assert.equal(uploads,initial+1,'one shared cached spray mesh');
update([ride,shop],3);const bursts=paint();assert(bursts.length>0);
for(const a of bursts){const p=a[6];assert(Math.hypot(p.x-23,p.z-45)<10);assert(p.y>3);assert(Number.isFinite(p.side[0]));}
const cached=uploads;update([ride,shop],3.4);paint();assert.equal(uploads,cached,'no upload during animation');
update([ride,shop],5.3);assert(paint().length>0,'confetti outlasts walls');assert(!renderer.hoardingAnimating());assert(renderer.celebrationAnimating());
update([ride,shop],8.2);assert.equal(paint().length,0);assert(!renderer.celebrationAnimating());assert(releases>=1);
ride.closed=true;update([ride,shop],9);ride.closed=false;update([ride,shop],10);update([ride,shop],11);assert.equal(paint().length,0,'ordinary reopening does not celebrate');
const mini={id:'mini',x:1,z:1,rot:0,building:true};
update([mini],12);mini.building=false;const before=uploads;update([mini],13,false);assert.equal(uploads,before,'reduced motion suppresses effects');
update([mini],14,true);assert.equal(paint().length,0,'no replay when enabled');
console.log('Ride celebration: delayed readiness, rotated perimeter, cached meshes, release, reopening, reduced motion passed.');

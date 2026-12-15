'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park');
const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const model=require('../games/gpt-theme-park/model.js');
const {createRideProbe}=require('../games/gpt-theme-park/tools/audit-ride-boxes.cjs');
const html=read('index.html'),sw=read('park-sw.js'),scene=read('rendering/scene.js');
for(const [file,global] of [['kraken','ParkKrakenModels'],['cyclone','ParkCycloneModels']]){
 const url='assets/models/rides/'+file+'.js?v=1';
 assert(html.includes('<script src="'+url+'"></script>'));
 assert(sw.includes("'"+url+"'"));
 assert(scene.includes(global+'.create(geo,ParkModel,ParkRides)'));
}
assert(!/function (kraken|cyclone)\(/.test(read('assets/models/rides/spinners.js')));
const probe=createRideProbe(model);
for(const id of ['cyclone','kraken','kraken_legacy','carousel','mini_roundabout']){
 const item=model.items[id],b={id,x:20,z:20,rot:1},visual=probe(b,1,true);
 assert(visual.art.length>0,id+' static geometry');
 const def=item.ride,ride={build:b,def,phase:'running',time:def.duration*.25,angle:.4};
 const a=visual.draw(ride),n=id==='cyclone'?2:id.startsWith('kraken')?1+2*def.radialWave.arms:1;
 assert.equal(a.length,n,id+' draw count');
 ride.time=def.duration*.5;ride.angle=.8;
 const c=visual.draw(ride);
 assert.equal(c.length,n);
 for(let i=0;i<n;i++){
  assert(a[i].verts.length>0);
  assert.strictEqual(c[i].verts,a[i].verts,id+' reuses moving mesh');
  assert(a[i].verts.every(Number.isFinite),id+' finite vertices');
 }
}
console.log('Individual ride model registration, static geometry and cached moving meshes passed');

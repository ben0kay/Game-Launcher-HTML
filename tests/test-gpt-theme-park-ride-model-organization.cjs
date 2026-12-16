'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park');
const read=n=>fs.readFileSync(path.join(dir,n),'utf8');
const model=require('../games/gpt-theme-park/model.js');
const {createRideProbe}=require('../games/gpt-theme-park/tools/audit-ride-boxes.cjs');
const html=read('index.html'),sw=read('park-sw.js'),scene=read('rendering/scene.js');
const scriptUrls=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const helper=scriptUrls.findIndex(url=>url.startsWith('assets/models/rides/spinners.js?'));
assert(helper>=0);
assert(sw.includes("'"+scriptUrls[helper]+"'"));
for(const [file,global] of [['kraken','ParkKrakenModels'],['cyclone','ParkCycloneModels'],['carousel','ParkCarouselModels'],['roundabout','ParkRoundaboutModels']]){
 const index=scriptUrls.findIndex(url=>url.startsWith('assets/models/rides/'+file+'.js?'));
 assert(index>helper, file+' must load after shared spinner helper');
 const url=scriptUrls[index];
 assert(html.includes('<script src="'+url+'"></script>'));
 assert(sw.includes("'"+url+"'"));
 assert(scene.includes(global+'.create(geo,ParkModel,ParkRides)'));
}
for(const [slug,file,ids] of [
 ['splash-ride','splash',['splash']],
 ['cyclone','cyclone',['cyclone']],
 ['abyss-drop','drop-tower',['abyss_drop']],
 ['kraken','kraken',['kraken','kraken_legacy']],
]){
 const folder='assets/buildings/rides/thrill/'+slug;
 for(const [local,consumer] of [['definition','assets/definitions/rides.js'],['model','assets/models/rides/'+file+'.js']]){
  const url=scriptUrls.find(url=>url.startsWith(folder+'/'+local+'.js?'));
  const consumerIndex=scriptUrls.findIndex(url=>url.startsWith(consumer+'?'));
  assert(url&&consumerIndex>scriptUrls.indexOf(url),slug+' '+local+' loads before its consumer');
  assert(sw.includes("'"+url+"'"));
 }
 const local=require(path.join(dir,folder,'definition.js'));
 const definitions=require(path.join(dir,'assets/definitions/rides.js'));
 ids.forEach((id,i)=>assert.strictEqual(definitions.find(def=>def.id===id),Array.isArray(local)?local[i]:local));
 assert.strictEqual(require(path.join(dir,'assets/models/rides',file+'.js')),require(path.join(dir,folder,'model.js')));
}
// Skyloop retains the old public definition, visual and track entry points.
{
 const folder='assets/buildings/rides/thrill/skyloop/';
 for(const [local,consumer] of [['definition','assets/definitions/rides.js'],['model','assets/models/rides/coaster.js'],['track','assets/tracks/coaster.js']]){
  const url=scriptUrls.find(u=>u.startsWith(folder+local+'.js?'));
  assert(url&&scriptUrls.findIndex(u=>u.startsWith(consumer+'?'))>scriptUrls.indexOf(url));
  assert(sw.includes("'"+url+"'"));
 }
 const local=n=>require(path.join(dir,folder,n+'.js'));
 assert.strictEqual(require(path.join(dir,'assets/definitions/rides.js')).find(d=>d.id==='coaster'),local('definition'));
 assert.strictEqual(require(path.join(dir,'assets/models/rides/coaster.js')),local('model'));
 assert.strictEqual(require(path.join(dir,'assets/tracks/coaster.js')),local('track'));
 assert.strictEqual(require(path.join(dir,'assets/tracks/presets.js')).get('skyloop'),local('track'));
}
// Steel Viper retains the station and train facades and shared profile identity.
{
 const folder='assets/buildings/rides/thrill/steel-viper/';
 const order=n=>scriptUrls.findIndex(u=>u.startsWith(n+'?'));
 for(const [local,consumer] of [['definition','assets/definitions/rides.js'],['train-model','assets/models/rides/custom-coaster-train.js'],['model','assets/models/rides/custom-coaster-station.js']]){
  const i=order(folder+local+'.js');
  assert(i>=0&&order(consumer)>i);
  assert(sw.includes("'"+scriptUrls[i]+"'"));
 }
 assert(order('simulation/tracks/profiles.js')<order(folder+'definition.js'));
 assert(order('assets/models/rides/custom-coaster-train.js')<order(folder+'model.js'));
 const local=n=>require(path.join(dir,folder,n+'.js'));
 const profiles=require(path.join(dir,'simulation/tracks/profiles.js'));
 const def=local('definition');
 assert.strictEqual(require(path.join(dir,'assets/definitions/rides.js'))[0],def);
 assert.strictEqual(def.coasterStation,profiles.stationDesign);
 assert.strictEqual(def.ride.slots,profiles.drafts.get('custom_steel_coaster').slots);
 assert.strictEqual(require(path.join(dir,'assets/models/rides/custom-coaster-station.js')),local('model'));
 assert.strictEqual(require(path.join(dir,'assets/models/rides/custom-coaster-train.js')),local('train-model'));
 const visual=createRideProbe(model)({id:def.id,x:20,z:20,rot:0},1,true);
 assert(visual.art.length>0&&visual.art.every(Number.isFinite));
}
const spinner=read('assets/models/rides/spinners.js');
assert(!/function (kraken|cyclone|carousel(?:Base)?|roundabout(?:Base|Swings))\(/.test(spinner));
for(const slug of ['gentle/merry-go-round','children/mini-swing-roundabout'])assert(read('assets/buildings/rides/'+slug+'/model.js').includes('ParkSpinnerModels.create(ParkModel,ParkRides,'));
assert(!scene.includes('ParkSpinnerModels.create(geo,ParkModel,ParkRides)'));
for(const file of ['assets/tracks/miniature-railway.js','assets/models/rides/miniature-railway.js']){
 const url=scriptUrls.find(url=>url.startsWith(file+'?'));
 assert(url&&sw.includes("'"+url+"'"));
}
assert(!read('assets/models/rides/coaster.js').includes('function railwayStation('));
assert(!read('assets/tracks/coaster.js').includes('const railPoints='));
assert(scene.includes("ParkMiniatureRailwayModels.create(geo,ParkModel,ParkTrackPresets.get('miniature_railway'),ParkRides)"));
const probe=createRideProbe(model);
for(const id of ['cyclone','kraken','kraken_legacy','carousel','mini_roundabout','coaster','miniature_railway'])for(const rot of (['carousel','mini_roundabout','coaster','miniature_railway'].includes(id)?[0,1,2,3]:[1])){
 const item=model.items[id],b={id,x:20,z:20,rot},visual=probe(b,1,true);
 assert(visual.art.length>0,id+' static geometry');
 const def=item.ride,ride={build:b,def,phase:'running',time:def.duration*.25,angle:.4};
 const a=visual.draw(ride),n=id==='cyclone'?2:id.startsWith('kraken')?1+2*def.radialWave.arms:def.motion==='coaster'?require('../games/gpt-theme-park/assets/tracks/presets.js').get(item.construction.trackPreset).cars:1;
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

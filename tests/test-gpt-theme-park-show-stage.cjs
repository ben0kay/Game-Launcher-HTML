'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'../games/gpt-theme-park');
const defs=require(path.join(root,'assets/definitions.js'));
const stage=defs.find(d=>d.id==='open_air_stage');
assert(stage);assert.deepEqual([stage.w,stage.h,stage.height],[10,8,4.64]);assert.equal(stage.cat,'attractions');assert.equal(stage.catalogueGroup,'shows');
assert.equal(stage.ride.motion,'stationary');assert.equal(stage.capabilities.maintenance,'condition');assert.equal(stage.maintenanceProfile.profile,'ordinary');assert.equal(stage.ride.slots.length,80);assert.equal(stage.ride.slots.filter(s=>s.accessible).length,2);
assert.equal(new Set(stage.ride.slots.map(s=>s.x+':'+s.z)).size,80);
const rows=new Map(),scale=.8;
for(const s of stage.ride.slots){
 const r=Math.hypot(s.x,s.z+6.65*scale),key=Math.round(r*100);rows.set(key,(rows.get(key)||0)+1);
 assert(Math.abs(s.x)>1.9*scale&&Math.abs(s.x)<stage.w-.6&&Math.abs(s.z)<stage.h-.52);
 assert(Math.abs(Math.sin(s.heading)+s.x/r)<1e-8&&Math.abs(Math.cos(s.heading)+(s.z+6.65*scale)/r)<1e-8,'visitor faces stage');
 for(const X of [-.38,0,.38])for(const Z of [-.35,0,.35]){
  const t=Math.PI-s.heading,x=s.x+X*Math.cos(t)-Z*Math.sin(t),z=s.z+X*Math.sin(t)+Z*Math.cos(t);
  if(Math.abs(x)<=6.8*scale)assert(z>scale*(-7.4+4.1*Math.sqrt(Math.max(0,1-(x/(6.8*scale))**2)))+.016,'stage clearance');
 }
}
assert.deepEqual([...rows.values()],[8,10,10,12,12,14,14]);
for(const [i,a] of stage.ride.slots.entries())for(const c of stage.ride.slots.slice(i+1))
 assert(Math.hypot(a.x-c.x,a.z-c.z)>1.43*scale,'minimum chair spacing');
assert.equal(stage.ride.dispatchDelay,30);assert.equal(stage.ride.duration,60);
assert.equal(stage.ports.length,2);assert(stage.ports.every(p=>p.z===stage.h&&p.dz===1));
const Geometry=require(path.join(root,'assets/models/geometry.js'));
const Stage=require(path.join(root,'assets/models/rides/stage.js'));
let verts=[];const geo=Geometry.create(()=>verts,10);
const model={items:{[stage.id]:stage}},rides={partPose:()=>({x:0,z:0,yaw:0})};
const visual=Stage.create(geo,model,rides)[stage.id];
visual.build({item:stage,x:0,z:0});
assert(verts.length>0&&verts.every(Number.isFinite));
let maxY=-Infinity;
for(let i=0;i<verts.length;i+=10){
 assert(Math.abs(verts[i])<=stage.w+1e-6);assert(Math.abs(verts[i+2])<=stage.h+1e-6);
 maxY=Math.max(maxY,verts[i+1]);
}
assert(Math.abs(maxY-stage.height)<1e-6,'authored height must match static geometry');
const at=(x,y,z)=>{for(let i=0;i<verts.length;i+=10)if(Math.abs(verts[i]-x)<1e-6&&Math.abs(verts[i+1]-y)<1e-6&&Math.abs(verts[i+2]-z)<1e-6&&verts[i+7]>.99)return true;return false;};
assert(at(0,.85*scale,-3.3*scale),'curved apron center');
assert(at(6.8*scale,.85*scale,-7.4*scale)&&at(-6.8*scale,.85*scale,-7.4*scale),'curved apron ends');
for(const seat of stage.ride.slots.filter(s=>!s.accessible)){
 const a=Math.PI-seat.heading,c=Math.cos(a),s=Math.sin(a);
 assert(at(seat.x-.30*c+.28*s,seat.y,seat.z-.30*s-.28*c),'rotated cushion surface aligned to guest anchor');
}
const Detail=require(path.join(root,'assets/models/model-detail.js'));
for(const level of [0,1,2]){
 verts=[];geo.setModelProfile(Detail.profile(level,true));visual.build({item:stage,x:0,z:0});
 assert(verts.length/30<16000,'bounded static stage triangle budget');
 for(let i=0;i<verts.length;i+=10)assert(Math.abs(verts[i])<=stage.w+1e-6&&Math.abs(verts[i+2])<=stage.h+1e-6&&verts[i+1]<=stage.height+1e-6);
}
geo.setModelProfile(Detail.profile());
let uploads=0,draws=0;
visual.motion.prepare(make=>{verts=[];make();assert(verts.length>0&&verts.every(Number.isFinite));uploads++;return {count:verts.length/10};});
const b={id:stage.id},r={ready:true,phase:'loading',time:0,duration:60};
const draw=()=>{draws++;};
visual.motion.draw(draw,b,r,0,null,true,()=>false);assert.equal(uploads,0);assert.equal(draws,0);
visual.motion.draw(draw,b,r,0,null,true,()=>true);assert.equal(uploads,1);assert.equal(draws,1);
r.phase='running';r.time=1;
visual.motion.draw(draw,b,r,0,null,false);assert.equal(uploads,1);
visual.motion.draw(draw,b,r,0,null,true);assert.equal(uploads,2,'first visible show uploads only the requested pose');
visual.motion.draw(draw,b,r,0,null,true);assert.equal(uploads,2,'same pose is reused across stages');
for(let i=0;i<Stage.LOOP_FRAMES;i++){r.time=(i+.25)*4/Stage.LOOP_FRAMES;visual.motion.draw(draw,b,r,0,null,true);}
for(let i=0;i<Stage.BOW_FRAMES;i++){r.time=58+(i+.25)*2/Stage.BOW_FRAMES;visual.motion.draw(draw,b,r,0,null,true);}
const warmed=uploads;assert.equal(warmed,1+Stage.LOOP_FRAMES+Stage.BOW_FRAMES);
for(let i=0;i<100;i++){r.time=i*.59;visual.motion.draw(draw,b,r,0,null,true);}
assert.equal(uploads,warmed,'repeated performances reuse cached mesh bank');
assert.equal(Stage.frameFor({...r,time:0}),Stage.frameFor({...r,time:4}));
assert(Stage.frameFor({...r,time:59})>=Stage.LOOP_FRAMES);
assert.equal(Stage.frameFor(r,false),-1);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'park-sw.js'),'utf8');
assert(html.includes('art-open_air_stage'));
const urls=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]),stageUrl=urls.find(u=>u.startsWith('assets/models/rides/stage.js?')),localUrl=urls.find(u=>u.startsWith('assets/buildings/attractions/shows/open-air-stage/model.js?'));assert(stageUrl&&localUrl);assert(urls.findIndex(u=>u.startsWith('assets/models/characters/clothing.js?'))<urls.indexOf(localUrl));assert(urls.indexOf(localUrl)<urls.indexOf(stageUrl));
assert(urls.indexOf(stageUrl)<urls.findIndex(u=>u.startsWith('rendering/scene.js?')));assert(sw.includes(stageUrl)&&sw.includes(localUrl));
console.log('Open-air Stage: 80 positions, bounds/height, automatic cached performers, reduced motion and visibility.');

// Real-model integration: verify the asset is placeable and actually participates in shutdown.
const M=require(path.join(root,'model.js')),R=require(path.join(root,'simulation/rides/rides.js')),V=require(path.join(root,'simulation/visitors/visitors.js'));
const park=M.defaults(),p=(x,z)=>({x,z}),placement=M.place(park,stage.id,6,12);
assert(placement.ok,placement.reason);const building=placement.build;
assert(M.placeQueue(park,p(8,20),p(8,26)).ok);
assert(M.placePaths(park,'plaza',p(9,26),p(19,26)).ok);
assert(M.placePaths(park,'plaza',p(19,27),p(19,39)).ok);
assert(M.placePaths(park,'plaza',p(13,20),p(19,20)).ok);
assert(M.placePaths(park,'plaza',p(19,21),p(19,25)).ok);
assert(M.finishConstruction(park.builds,building.completesAt));
const engine=R.create(),network=V.graph(park.builds);
engine.sync(park.builds,network);const live=engine.rides.get(M.ownerKey(building));
assert(live.ready,JSON.stringify(live.warnings));assert(M.maintainable(building));
engine.setOpen(live,false);assert.equal(building.open,false);assert(!engine.available(live));
const restored=M.normalize(JSON.parse(JSON.stringify(park)));assert(restored);assert.equal(restored.builds.find(x=>x.id===stage.id).open,false);
engine.setOpen(live,true);assert.equal(building.open,true);assert(engine.available(live));
console.log('Real stage placement, queue/exit readiness, closure, saved closed flag and reopening passed.');

// A saved pre-resize building retains its original footprint and ports.
const oldPark=M.defaults();
const oldStage=M.place(oldPark,'open_air_stage_legacy',6,12).build;
assert(oldStage);assert(M.placeQueue(oldPark,p(8,22),p(8,26)).ok);
const raw=structuredClone(oldPark);raw.builds.find(x=>x.id==='open_air_stage_legacy').id=stage.id;
const saved=M.normalize(raw);assert(saved);
const legacy=saved.builds.find(x=>x.id==='open_air_stage_legacy');
assert(legacy);assert.deepEqual(M.footprint(legacy.id,legacy.x,legacy.z),{x:6,z:12,w:12,h:10});
assert.equal(M.queueInfo(saved,M.ownerKey(legacy),M.occupancy(saved)).chain.length,5);
assert.equal(building.layout,2);
const oldDef=defs.find(d=>d.id===legacy.id);
verts=[];visual.build({item:oldDef,x:0,z:0});assert(verts.length&&verts.every(Number.isFinite));
for(let i=0;i<verts.length;i+=10){assert(Math.abs(verts[i])<=12+1e-6&&Math.abs(verts[i+2])<=10+1e-6&&verts[i+1]<=5.8+1e-6);}
console.log('Original saved stage geometry and queue ownership preserved.');

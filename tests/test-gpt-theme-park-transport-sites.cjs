'use strict';
const assert=require('node:assert/strict');
const Maps=require('../games/gpt-theme-park/maps/configuration.js'),def=require('../games/gpt-theme-park/maps/sunshine-meadows.js');
const M=require('../games/gpt-theme-park/model.js'),Geo=require('../games/gpt-theme-park/assets/models/geometry.js'),Parking=require('../games/gpt-theme-park/assets/models/environment/parking.js'),Art=require('../games/gpt-theme-park/assets/models/environment/transport-sites.js');
const Exterior=require('../games/gpt-theme-park/assets/models/environment/transport/definitions.js');
const sites=M.MAP.transportSites;
const Roads=require('../games/gpt-theme-park/assets/models/environment/roads.js');
// Instance selection and physical recipe compilation are independent of art.
assert(Object.isFrozen(Exterior.types)&&Object.isFrozen(Exterior.parking.recipes.standard));
assert.equal(Exterior.parking.recipes.standard.width,64);
for(const site of sites.filter(s=>s.type==='parking')){
 assert.equal(site.capacity,24);
 assert.equal(site.width,Exterior.parking.recipes.standard.width);
 assert.equal(site.depth,Exterior.parking.recipes.standard.depth);
}
const explicit=structuredClone(def);
for(const site of explicit.transportSites.filter(s=>s.type==='parking')){
 delete site.recipe;site.width=64;site.depth=52;
}
assert.deepEqual(Maps.create(explicit).transportSites,Maps.create(def).transportSites,'legacy dimensions and named recipe produce the same compiled sites');
const wrongRecipe=structuredClone(def);wrongRecipe.transportSites[0].recipe='missing';
assert.throws(()=>Maps.create(wrongRecipe),/parking recipe/);
const wrongSize=structuredClone(def);wrongSize.transportSites[0].width=65;
assert.throws(()=>Maps.create(wrongSize),/parking recipe dimensions/);
assert.equal(sites.length,9);assert.equal(M.PARKING_SLOTS.length,72);assert.equal(M.KEY_COUNT,72554);
assert.equal(sites.filter(s=>s.type==='parking').length,3);assert.equal(sites.filter(s=>s.type==='coach').length,5);assert.equal(sites.filter(s=>s.type==='port').length,1);
assert(Object.isFrozen(sites));
const F=M.FRONTAGE,bridges=M.MAP.pedestrianBridges;
assert.equal(bridges.length,3);assert(Object.isFrozen(bridges));
assert.deepEqual(F.interiorPromenade,[{minX:-266,maxX:370,minZ:86,maxZ:110},{minX:346,maxX:370,minZ:-338,maxZ:86}]);
for(const s of sites.filter(s=>s.type==='coach'&&s.recipe!=='main-bay-stop')){
 assert.equal(s.side,'interior');
 const r=F.roadSegments.find(r=>r.id===s.roadId),cross=p=>r.axis==='x'?p.z:p.x;
 assert.equal(cross(s.roadAccess),r.center-r.width/2);
 assert(cross(s.stop)<cross(s.roadAccess)&&cross(s.pedestrianAccess)<cross(s.stop));
}
let verts=[];const geo=Geo.create(()=>verts),lamp=(x,z)=>geo.cylinder(x,0,z,.1,.1,2.5,'#344e68',8);
const roads=Roads.create(geo,M,()=>{});
const art=Art.create(geo,M,lamp,Parking.create,roads.coachStop);let triangles=0;
for(const s of sites){
 assert(Object.isFrozen(s)&&Object.isFrozen(s.footprint));
 if(s.type==='parking'){assert(s.stalls.length===s.capacity&&s.capacity>0);assert.equal(new Set(s.stalls.map(p=>p.id)).size,s.capacity);
  for(const p of s.stalls)assert(p.x>s.footprint.minX&&p.x<s.footprint.maxX&&p.z>s.footprint.minZ&&p.z<s.footprint.maxZ)}
 verts=[];art.drawSite(s);assert(verts.length>0&&verts.length%30===0&&verts.every(Number.isFinite));triangles+=verts.length/30;
 for(let i=0;i<verts.length;i+=30)assert(Math.hypot(verts[i+6],verts[i+7],verts[i+8])>.9,'nondegenerate triangle');
 if(s.type==='port')assert(s.berth.z+s.berthLength/2<s.pierZ-4,'berth clear of finger pier');
 const b=s.footprint,a=s.approach??b;
 for(let i=0;i<verts.length;i+=10){const x=verts[i],z=verts[i+2];assert(x>=Math.min(a.minX,b.minX)-.01&&x<=Math.max(a.maxX,b.maxX)+.01&&z>=Math.min(a.minZ,b.minZ)-.01&&z<=Math.max(a.maxZ,b.maxZ)+.01,s.id+' mesh extent')}
}
const inside=(b,p)=>p.x>=b.minX&&p.x<=b.maxX&&p.z>=b.minZ&&p.z<=b.maxZ;
for(const b of bridges){
 assert(Object.isFrozen(b)&&b.pedestrianOnly);
 const parking=sites.find(s=>s.id===b.parkingSiteId);
 assert(inside(parking.footprint,b.outerLanding));
 assert(F.interiorPromenade.some(p=>inside(p,b.innerLanding)));
 verts=[];art.drawSite(b);assert(verts.length>0&&verts.length%30===0&&verts.every(Number.isFinite));
 triangles+=verts.length/30;
 const road=F.roadSegments.find(r=>r.id===b.roadId);
 // Any triangle whose horizontal extent meets the carriageway must be
 // entirely above it, including rails, beams, stair and support geometry.
 for(let i=0;i<verts.length;i+=30){
  assert(Math.hypot(verts[i+6],verts[i+7],verts[i+8])>.9,'nondegenerate bridge triangle');
  const points=[i,i+10,i+20].map(j=>({x:verts[j],y:verts[j+1],z:verts[j+2]}));
  for(const p of points)assert(p.x>=b.footprint.minX-.13&&p.x<=b.footprint.maxX+.13&&p.z>=b.footprint.minZ-.13&&p.z<=b.footprint.maxZ+.13,'bridge extent');
  const cross=points.map(p=>road.axis==='x'?p.z:p.x);
  if(Math.min(...cross)<=road.center+road.width/2&&Math.max(...cross)>=road.center-road.width/2)
   assert(points.every(p=>p.y>=5.1),'vehicle clearance');
 }
}
assert(triangles<25000,'static site art triangle budget');
verts=[];art.drawCompletedShadows();const securityShadowSize=verts.length;
verts=[];art.drawCompletedShadows([...sites,...bridges]);const expansionShadowSize=verts.length-securityShadowSize;
assert(expansionShadowSize>0&&expansionShadowSize/30<triangles*.45,'shadow casters exclude flat paving');
const original=M.defaults();assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(original))),original);
for(const mutate of [d=>d.transportSites[1].id=d.transportSites[0].id,d=>d.transportSites[1].along=130,d=>d.transportSites[0].along=40,d=>d.transportSites.find(site=>site.type==='port').quayX=-100,d=>d.transportSites[0].roadId='missing',d=>d.pedestrianBridges[0].parkingSiteId='missing',d=>d.pedestrianBridges[1].parkingSiteId=d.pedestrianBridges[0].parkingSiteId,d=>d.frontage.interiorPromenadeWidth=50]){
 const d=structuredClone(def);mutate(d);assert.throws(()=>Maps.create(d),/Invalid park map/);
}
const moved=structuredClone(def);moved.transportSites[0].along+=2;
const relocated=Maps.create(moved).transportSites[0],originalSite=sites[0];
assert.deepEqual(relocated.stalls.map(p=>p.id),originalSite.stalls.map(p=>p.id));
assert(relocated.stalls.every((p,i)=>p.x===originalSite.stalls[i].x+2&&p.z===originalSite.stalls[i].z));
const legacy=structuredClone(def);delete legacy.transportSites;delete legacy.pedestrianBridges;delete legacy.frontage.interiorPromenadeWidth;assert.deepEqual(Maps.create(legacy).transportSites,[]);assert.deepEqual(Maps.create(legacy).pedestrianBridges,[]);
console.log('GATE-06A: fixed sites, no active capacity, frozen destinations, valid static art, overlap/shore guards and legacy defaults passed ('+triangles+' triangles).');

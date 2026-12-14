'use strict';
const assert=require('node:assert/strict');
const Maps=require('../games/gpt-theme-park/maps/configuration.js'),def=require('../games/gpt-theme-park/maps/sunshine-meadows.js');
const M=require('../games/gpt-theme-park/model.js'),Geo=require('../games/gpt-theme-park/assets/models/geometry.js'),Parking=require('../games/gpt-theme-park/assets/models/environment/parking.js'),Art=require('../games/gpt-theme-park/assets/models/environment/transport-sites.js');
const sites=M.MAP.transportSites;
assert.equal(sites.length,8);assert.equal(M.PARKING_SLOTS.length,72);assert.equal(M.KEY_COUNT,72554);
assert.equal(sites.filter(s=>s.type==='parking').length,3);assert.equal(sites.filter(s=>s.type==='coach').length,4);assert.equal(sites.filter(s=>s.type==='port').length,1);
assert(Object.isFrozen(sites));
let verts=[];const geo=Geo.create(()=>verts),lamp=(x,z)=>geo.cylinder(x,0,z,.1,.1,2.5,'#344e68',8);
const art=Art.create(geo,M,lamp,Parking.create);let triangles=0;
for(const s of sites){
 assert(Object.isFrozen(s)&&Object.isFrozen(s.footprint));
 if(s.type==='parking'){assert(s.stalls.length===s.capacity&&s.capacity>0);assert.equal(new Set(s.stalls.map(p=>p.id)).size,s.capacity);
  for(const p of s.stalls)assert(p.x>s.footprint.minX&&p.x<s.footprint.maxX&&p.z>s.footprint.minZ&&p.z<s.footprint.maxZ)}
 verts=[];art.drawSite(s);assert(verts.length>0&&verts.length%30===0&&verts.every(Number.isFinite));triangles+=verts.length/30;
 for(let i=0;i<verts.length;i+=30)assert(Math.hypot(verts[i+6],verts[i+7],verts[i+8])>.9,'nondegenerate triangle');
 if(s.type==='port')assert(s.berth.z+s.berthLength/2<s.pierZ-4,'berth clear of finger pier');
 const b=s.footprint,a=s.approach??b;
 for(let i=0;i<verts.length;i+=10){const x=verts[i],z=verts[i+2];assert(x>=Math.min(a.minX,b.minX)-.01&&x<=Math.max(a.maxX,b.maxX)+.01&&z>=Math.min(a.minZ,b.minZ)-.01&&z<=Math.max(a.maxZ,b.maxZ)+.01,s.id+' mesh extent')}
 verts=[];art.drawReserved(s);assert(verts.length>0&&verts.every(Number.isFinite));
}
assert(triangles<25000,'static site art triangle budget');
verts=[];art.drawPreviewShadows();assert(verts.length>0&&verts.length/30<triangles/3,'shadow casters exclude flat paving');
const original=JSON.stringify(M.defaults());assert.equal(JSON.stringify(M.normalize(JSON.parse(original))),original);
for(const mutate of [d=>d.transportSites[1].id=d.transportSites[0].id,d=>d.transportSites[1].along=130,d=>d.transportSites[0].along=40,d=>d.transportSites[7].quayX=-100,d=>d.transportSites[0].roadId='missing']){
 const d=structuredClone(def);mutate(d);assert.throws(()=>Maps.create(d),/Invalid park map/);
}
const legacy=structuredClone(def);delete legacy.transportSites;delete legacy.transportSitePreview;assert.deepEqual(Maps.create(legacy).transportSites,[]);
console.log('GATE-06A: fixed sites, no active capacity, frozen destinations, valid static art, overlap/shore guards and legacy defaults passed ('+triangles+' triangles).');

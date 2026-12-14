'use strict';
const assert=require('node:assert/strict');
const Core=require('../games/gpt-theme-park/simulation/tracks/track-core.js');
const Profiles=require('../games/gpt-theme-park/simulation/tracks/profiles.js');
const Clearance=require('../games/gpt-theme-park/simulation/tracks/clearance.js');
const profile=Profiles.drafts.get('custom_steel_coaster'),body=profile.trainClearance;
const pose=(x,y,z,yaw=0,pitch=0,bank=0)=>({x,y,z,yaw,pitch,bank});
const tangent=p=>[Math.sin(p.yaw)*Math.cos(p.pitch),Math.sin(p.pitch),Math.cos(p.yaw)*Math.cos(p.pitch)];
const cases=[
 ['straight',pose(5,8,5),pose(5,8,17)],
 ['diagonal',pose(5,8,5,Math.PI/4),pose(13,8,13,Math.PI/4)],
 ['flat curve',pose(5,8,5),pose(13,8,13,Math.PI/2)],
 ['hill',pose(5,5,5),pose(5,11,17)],
 ['bank',pose(5,8,5,0,0,.4),pose(13,8,13,Math.PI/2,0,.4)],
 ['descending bank',pose(5,12,5,0,-.5,-.4),pose(13,6,13,Math.PI/2,-.3,.5)],
 ['reverse slope',pose(13,11,13,-Math.PI/2,-.5),pose(5,5,5,-Math.PI,-.2)]
];
let checked=0;
for(const [label,a,b] of cases){
 const section=Profiles.pillarSection(profile,label,a,b,{supports:[b]});
 const legacy=Clearance.raster({...section,precision:null}),cells=Clearance.raster(section);
 const oldSupports=legacy.filter(c=>c.support),newSupports=cells.filter(c=>c.support);
 assert.deepEqual(newSupports,oldSupports,label+' unchanged footing');
 assert(cells.length<=legacy.length,label+' smaller or equal reservation');
 if(label==='straight'){
  assert(section.precision.radius<1,'straight width fits a centered tile');
  assert.equal(new Set(cells.map(c=>c.x)).size,1);
  assert(section.precision.below<1);
  assert(cells.length<legacy.length/2);
 }
 // Reuse the actual runtime pose interpolation and endpoint tangent hints.
 const points=section.samples.map((p,i)=>({...p,...(i===0?{tangentHint:tangent(a)}:i===section.samples.length-1?{tangentHint:tangent(b)}:{})}));
 points.push({x:b.x+23,y:b.y+3,z:b.z+24,bank:0},{x:a.x-19,y:a.y+5,z:a.z-22,bank:0});
 const circuit=Core.createCircuit({points});
 const length=circuit.distances[section.samples.length-1];
 const byTile=new Map();
 for(const c of cells.filter(c=>!c.support)){const k=c.x+':'+c.z;if(!byTile.has(k))byTile.set(k,[]);byTile.get(k).push(c)}
 for(let i=0;i<=240;i++){
  const p=circuit.sample(length*i/240);
  for(const w of [-body.halfWidth,body.halfWidth])for(const l of [-body.halfLength,body.halfLength])for(const h of [-body.below,body.above]){
   const [x,y,z]=[p.x,p.y,p.z].map((v,j)=>v+p.side[j]*w+p.forward[j]*l+p.up[j]*h);
   assert((byTile.get(Math.floor(x/2)+':'+Math.floor(z/2))??[]).some(c=>y>=c.minY-1e-7&&y<=c.maxY+1e-7),label+' train corner outside reservation: '+[x,y,z].join(','));
   checked++;
  }
 }
}
// Legacy/minimal profiles and section cache continue to use the old contract.
const a=pose(5,8,5),b=pose(5,8,17);
const fallback=Profiles.pillarSection({...profile,trainClearance:undefined},'legacy',a,b);
assert.equal(fallback.precision,undefined);
const index=Clearance.create(2),section=Profiles.pillarSection(profile,'cache',a,b);
assert.strictEqual(index.coverage(section),index.coverage(section));
console.log('COASTER-04A: '+checked+' interpolated train corners, narrower coverage, independent supports, fallback and caching passed.');

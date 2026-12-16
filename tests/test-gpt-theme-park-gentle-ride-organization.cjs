'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js'),defs=require(root+'assets/definitions/rides.js');
const dir=path.resolve(__dirname,root),read=f=>fs.readFileSync(path.join(dir,f),'utf8');
const html=read('index.html'),sw=read('park-sw.js'),urls=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const specs=[["carousel","gentle/merry-go-round","carousel"],["ferris_wheel","gentle/ferris-wheel","ferris"],["ferris_wheel_legacy","gentle/ferris-wheel","ferris"],["mini_roundabout","children/mini-swing-roundabout","roundabout"],["miniature_railway","children/little-meadow-railway","miniature-railway"]];
const position=f=>urls.findIndex(u=>u.startsWith(f+'?'));
function ordered(local,consumer){const i=position(local),j=position(consumer);assert(i>=0&&j>i,local+' script order');assert(sw.includes("'"+urls[i]+"'")&&sw.includes("'"+urls[j]+"'"),local+' cache');}
for(const [id,slug,family] of specs){
 const folder='assets/buildings/rides/'+slug+'/';
 const record=require(root+folder+'definition.js');
 assert.strictEqual(defs.find(a=>a.id===id),Array.isArray(record)?record.find(a=>a.id===id):record);
 ordered(folder+'definition.js','assets/definitions/rides.js');
 ordered(folder+'model.js','assets/models/rides/'+family+'.js');
 assert.strictEqual(require(root+'assets/models/rides/'+family+'.js'),require(root+folder+'model.js'));
}
assert.deepEqual(M.catalogue.rides.groups.find(g=>g.key==='gentle').ids,['carousel','ferris_wheel']);
assert.deepEqual(M.catalogue.rides.groups.find(g=>g.key==='children').ids,['mini_roundabout','miniature_railway']);
assert(!M.catalogue.rides.ids.includes('ferris_wheel_legacy'));
const localTrack='assets/buildings/rides/children/little-meadow-railway/track.js';
ordered(localTrack,'assets/tracks/miniature-railway.js');
assert(position('simulation/tracks/track-core.js')<position(localTrack));
const track=require(root+localTrack),presets=require(root+'assets/tracks/presets.js');
assert.strictEqual(track,require(root+'assets/tracks/miniature-railway.js'));
assert.strictEqual(track,presets.get('miniature_railway'));
assert.equal(track.samples.length,88);
const {createMeshProbe}=require(root+'tools/audit-asset-heights.cjs'),preview=createMeshProbe(M);
const {createRideProbe}=require(root+'tools/audit-ride-boxes.cjs'),probe=createRideProbe(M);
for(const [id] of specs)for(const rot of [0,1,2,3]){
 const b={id,x:20,z:20,rot},def=M.items[id].ride;
 const art=preview({b,level:1,smooth:true,base:false,paving:false,thumbnail:true});
 assert(art.length>0&&art.every(Number.isFinite),id+' preview');
 const visual=probe(b,1,true);assert(visual.art.length>0&&visual.art.every(Number.isFinite));
 const ride={build:b,def,ready:true,phase:'running',time:def.duration*.25,duration:def.duration,angle:.4};
 const a=visual.draw(ride),expected=def.motion==='wheel'?1+def.wheel.cars:id==='miniature_railway'?track.cars:1;
 assert.equal(a.length,expected,id+' moving parts');
 ride.time=def.duration*.5;ride.angle=.8;
 const c=visual.draw(ride);assert.equal(c.length,expected);
 for(let i=0;i<a.length;i++){assert(a[i].verts.length>0&&a[i].verts.every(Number.isFinite));assert.strictEqual(c[i].verts,a[i].verts,id+' reuses mesh');}
}
console.log('ORG-ASSET-03C: Gentle and Children ride definitions, legacy variant, script order, railway preset, previews and cached motion verified.');

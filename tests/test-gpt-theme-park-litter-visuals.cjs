'use strict';
const assert=require('node:assert/strict');
const Ground=require('../games/gpt-theme-park/simulation/waste/ground-mess.js');
const Bins=require('../games/gpt-theme-park/simulation/waste/bins.js');
const Renderer=require('../games/gpt-theme-park/rendering/ground-mess.js');
const Art=require('../games/gpt-theme-park/assets/models/ground-mess.js');
const Geometry=require('../games/gpt-theme-park/assets/models/geometry.js');
const key=(x,z)=>z*64+x,def=Bins.resolveDefinition({id:'future-bin',tags:['waste-disposal']});
const model={items:{'future-bin':{w:1,h:1,height:1,wasteDisposal:def}},inside:(x,z)=>x>=0&&x<64&&z>=0&&z<64,validKey:k=>Number.isInteger(k)&&k>=0&&k<4096,
 tileKey:({x,z})=>key(x,z),tilePosition:k=>({x:k%64,z:Math.floor(k/64)}),footprint:(_id,x,z)=>({x,z,w:1,h:1}),operationalAvailable:(_b,ready)=>ready,publicPath:id=>id==='plaza'};
const paths=new Set([key(1,1),key(2,1),key(20,20),key(21,20)]),network={paths,distance:Array.from({length:4096},(_,k)=>paths.has(k)?0:-1)};
const park={},mess=Ground.create(model,park),bins=Bins.create(model),bin={id:'future-bin',x:1,z:2};
mess.sync(network);bins.sync([bin],network);
let verts=[],uploads=0,releases=0,draws=0;
const geo=Geometry.create(()=>verts),art=Art.create(geo);
// Flat art: exactly six triangles, upward normals, stable positions, tile-contained scatter.
const litterDef=Ground.type('litter'),sampleArt=row=>{verts=[];art.ground(litterDef,row,model);return verts.slice();};
const firstArt=sampleArt({id:1,tile:key(8,8)});
assert.equal(firstArt.length,6*3*10);
assert.deepEqual(firstArt,sampleArt({id:1,tile:key(8,8)}));
let centre=0,edge=0,mid=0;const rotations=new Set();
// Probe the actual baked pose separately to classify offsets without shape bias.
const probe=Art.create({quad(){},box(){},appendPose(_build,pose){const dx=Math.abs(pose.x-17),dz=Math.abs(pose.z-17),max=Math.max(dx,dz);if(max<=.11+1e-8)centre++;else if(max>=.56-1e-8)edge++;else mid++;rotations.add(pose.side[0]);}});
for(let id=1;id<=500;id++){
 const row={id,tile:key(8,8)},data=sampleArt(row);
 assert.equal(data.length,180);
 for(let j=0;j<data.length;j+=10){
  assert(data[j]>16&&data[j]<18&&data[j+2]>16&&data[j+2]<18,'decal stays on its tile');
  assert.equal(data[j+1],.17);
  assert(Math.abs(data[j+7]-1)<1e-8,'upward normal');
 }
 probe.ground(litterDef,row,model);
}
assert(centre>50&&mid>150&&edge>70&&rotations.size>450,'centre, intermediate, edge and rotation diversity');
verts=[];
const renderer=Renderer.create({model,models:art,upload:make=>{verts=[];make();assert(verts.length>0);assert(verts.every(Number.isFinite));uploads++;return {count:verts.length/10}},release:()=>releases++});
renderer.sync(mess,bins);assert.equal(uploads,0);
const first=mess.place('litter',key(1,1)),other=mess.place('litter',key(20,20));assert(first&&other);
renderer.sync(mess,bins);assert.equal(uploads,2);
renderer.sync(mess,bins);assert.equal(uploads,2);
renderer.draw(()=>draws++,()=>true);assert.equal(draws,2);
renderer.draw(()=>draws++,()=>false);assert.equal(draws,2);
assert(mess.place('litter',key(2,1)));renderer.sync(mess,bins);assert.equal(uploads,3);assert.equal(releases,1);
assert(mess.remove(other.id));renderer.sync(mess,bins);assert.equal(uploads,3);assert.equal(releases,2);
const site=bins.siteFor(bin);assert.equal(bins.tryDeposit(site,key(1,1),99),'accepted');
renderer.sync(mess,bins);assert.equal(uploads,3);
assert.equal(bins.tryDeposit(site,key(1,1),1),'accepted');
renderer.sync(mess,bins);assert.equal(uploads,4);assert(bins.inspect(bin).full);
bins.sync([bin],network);renderer.sync(mess,bins);assert.equal(uploads,4);
assert.equal(bins.tryDeposit(site,key(1,1),1),'full');renderer.sync(mess,bins);assert.equal(uploads,4);
const restored={builds:[{id:'plaza',x:1,z:1},{id:'plaza',x:2,z:1}]};
Ground.restore(restored,JSON.parse(JSON.stringify(park)),model);
const next=Ground.create(model,restored);next.sync(network);assert.equal(next.count(),2);
const restoredBins=Bins.create(model);restoredBins.sync([{...bin}],network);
renderer.sync(next,restoredBins);assert.equal(uploads,6);assert.equal(releases,4);
renderer.clear();assert.equal(releases,6);assert.equal(renderer.size,0);
console.log('LITTER-03: finite real mesh geometry, chunk-local updates, idle cache, culling, full marker, restore and reset passed.');

'use strict';
const assert=require('node:assert/strict');
const Model=require('../games/gpt-theme-park/model.js');
const GroundLights=require('../games/gpt-theme-park/rendering/ground-lights.js');
const calls=[],draws=[];
let verts=[],uploads=0,releases=0;
const gl={
 BLEND:'blend',SRC_ALPHA:'source alpha',ONE:'one',ZERO:'zero',
 enable:key=>calls.push(['enable',key]),disable:key=>calls.push(['disable',key]),
 blendFuncSeparate:(...args)=>calls.push(['blend',...args]),
 depthMask:value=>calls.push(['depth',value]),
 uniform1f:(key,value)=>calls.push([key,value])
};
const pass=GroundLights.create(gl,{uGroundLight:'night'},Model,{
 getVertices:()=>verts,
 upload:build=>{verts=[];const auxiliary=build();return {id:++uploads,data:verts,auxiliary}},
 release:()=>{releases++}
});
const lantern={id:'lantern',x:3,z:4,rot:0},tall={id:'tall_lamp',x:4,z:4,rot:0};
const distant={id:'lantern',x:30,z:4,rot:0};
const park=[lantern,tall,distant,{id:'tree',x:5,z:4,rot:0}];
const render=(builds,revision,night)=>pass.draw(builds,revision,night,x=>x<24,mesh=>draws.push(mesh));
render(park,1,0);
assert.equal(uploads,0);
assert.deepEqual(calls,[]);
render(park,1,.5);
assert.equal(uploads,1,'only one visible chunk uploads');
assert.equal(draws[0].data.length,120,'two fixtures share a single draw with six vertices each');
assert.equal(draws[0].auxiliary,null,'default amber uses no extra buffer');
assert(draws[0].data[1]>.165,'light sits above standard paving');
for(const [i,id,radius,strength] of [[0,'lantern',2.9375,.30],[1,'tall_lamp',5.55,.32]]){
 const data=draws[0].data.slice(i*60,(i+1)*60);
 const xs=data.filter((_,j)=>j%10===0),zs=data.filter((_,j)=>j%10===2);
 assert.equal(Model.items[id].lights[0].radius,radius);
 assert(Math.abs(Math.max(...xs)-Math.min(...xs)-2*radius)<1e-8);
 assert(Math.abs(Math.max(...zs)-Math.min(...zs)-2*radius)<1e-8);
 assert(data.filter((_,j)=>j%10===5).every(s=>s===strength));
}
assert.deepEqual(calls,[['enable','blend'],['blend','source alpha','one','zero','one'],['depth',false],['night',.5],['night',0],['depth',true],['disable','blend']]);
render([...park,{id:'tree',x:7,z:4,rot:0}],2,1);
assert.equal(uploads,1,'unrelated placement keeps the light mesh');
assert.equal(draws[1],draws[0]);
render([tall,distant],3,1);
assert.equal(uploads,2);
assert.equal(releases,1);
assert.equal(draws[2].data.length,60,'bulldozed lamp removes its light');
pass.clear();
assert.equal(releases,2);
console.log('Ground light daylight skip, culling, batching, reuse, removal and GL state verified.');

 // Geometry heights use real mesh primitives, not only metadata.
 {
  const G=require('../games/gpt-theme-park/assets/models/geometry.js');
  const D=require('../games/gpt-theme-park/assets/models/decor.js');
  const T=require('../games/gpt-theme-park/assets/models/scenery-tools.js');
  let vertices=[];const geo=G.create(()=>vertices),models=D.create(geo,T);
  for(const [id,height,halfWidth] of [['lantern',2.7625,.29],['tall_lamp',4.98,.73]]){
   vertices=[];models.variants[id](id,0,0);
   const xs=vertices.filter((_,i)=>i%10===0),ys=vertices.filter((_,i)=>i%10===1),zs=vertices.filter((_,i)=>i%10===2);
   assert(vertices.every(Number.isFinite));assert(Math.abs(Math.max(...ys)-height)<1e-8);
   assert(Math.abs(Model.items[id].height-height)<1e-8);
   assert(Math.max(...xs)<=halfWidth+1e-8&&Math.min(...xs)>=-halfWidth-1e-8);
   assert(Math.max(...zs)<1&&Math.min(...zs)>-1);
   assert.equal(Model.items[id].w,1);assert.equal(Model.items[id].h,1);
  }
 }
 console.log('Taller lamp geometry, declared heights and scaled light pools passed.');

 // Shared authored source validation, legacy migration and per-source transforms.
 {
  const Registry=require('../games/gpt-theme-park/assets/registry.js');
  const raw={id:'light_fixture',name:'Synthetic light fixture',cost:0,height:4,cat:'scenery',w:4,h:2,capabilities:{placement:'scenery'}};
  const create=lights=>Registry.create([{...raw,lights}]).items.light_fixture;
  const fixture=create([{x:-1,z:2,height:3,spread:1.5,color:'#Ab12EF'},{x:1,z:-2,radius:2,strength:.4}]);
  assert.equal(fixture.lights[0].color,'#ab12ef');assert.equal(fixture.lights[0].strength,.30);
  assert(Object.isFrozen(fixture.lights)&&Object.isFrozen(fixture.lights[0]));
  const legacy=Registry.create([{...raw,groundLight:{radius:2,strength:.5}}]).items.light_fixture;
  assert.deepEqual(legacy.lights,[{x:0,z:0,strength:.5,radius:2}]);
  for(const lights of [null,[],[{}],[{radius:-1}],[{radius:3,color:'#abc'}],[{height:0}],[{height:3,spread:0}],[{radius:2,spread:1}],[{radius:3,strength:2}],[{radius:3,x:Infinity}],[{radius:3,unknown:1}],Array(129).fill({radius:2})])assert.throws(()=>create(lights),/Invalid ground lights/);
  assert.throws(()=>Registry.create([{...raw,lights:[{radius:2}],groundLight:{radius:1}}]),/Invalid ground lights/);
  const fake={...Model,items:{...Model.items,light_fixture:fixture},
   footprint:(id,x,z,rot)=>id==='light_fixture'?{x,z,w:rot%2?2:4,h:rot%2?4:2}:Model.footprint(id,x,z,rot),
   constructing:b=>!!b.completesAt,sceneryAppearance:b=>b.sceneryVariant};
  let vertices=[],meshes=[],count=0,removed=0;
  const renderer=GroundLights.create(gl,{uGroundLight:'night'},fake,{
   getVertices:()=>vertices,upload:fn=>{vertices=[];const aux=fn();return {data:vertices,aux,id:++count}},release:()=>removed++
  });
  const draw=(builds,rev,visible=()=>true)=>{meshes=[];renderer.draw(builds,rev,1,visible,m=>meshes.push(m));return meshes};
  const close=(a,b)=>assert(Math.abs(a-b)<1e-8);
  function pool(mesh,index,x,z,radius,tint,strength){
   const data=mesh.data.slice(index*60,index*60+60),xs=data.filter((_,i)=>i%10===0),zs=data.filter((_,i)=>i%10===2);
   close((Math.max(...xs)+Math.min(...xs))/2,x);close((Math.max(...zs)+Math.min(...zs))/2,z);
   close(Math.max(...xs)-Math.min(...xs),2*radius);
   assert(data.filter((_,i)=>i%10===5).every(s=>s===strength));
   assert.deepEqual(mesh.aux?.slice(index*6,index*6+6)??Array(6).fill(0),Array(6).fill(tint));
  }
  let rev=0;
  for(let rot=0;rot<4;rot++){
   const build={id:'light_fixture',x:3,z:3,rot},f=fake.footprint(build.id,build.x,build.z,rot);
   const cx=(f.x+f.w/2)*2,cz=(f.z+f.h/2)*2,a=rot*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
   const [mesh]=draw([build],++rev);assert.equal(mesh.data.length,120);
   pool(mesh,0,cx-c-2*s,cz-s+2*c,4.5,0xab12ef+1,.30);
   pool(mesh,1,cx+c+2*s,cz+s-2*c,2,0,.4);
   const cached=count;assert.equal(draw([build,{id:'tree',x:1,z:1}],++rev)[0],mesh);assert.equal(count,cached);
  }
  const variant={id:'light_fixture',x:3,z:3,rot:0,sceneryVariant:{yaw:90,height:1.1}};
  const [varMesh]=draw([variant],++rev);pool(varMesh,0,8,7,4.95,0xab12ef+1,.30);
  assert.equal(draw([variant],++rev,()=>false).length,0);
  assert.equal(draw([{...variant,completesAt:5}],++rev).length,0);
  for(const id of ['lemonade','burger'])for(let rot=0;rot<4;rot++){
   const build={id,x:3,z:3,rot},a=rot*Math.PI/2;
   const [mesh]=draw([build],++rev);
   pool(mesh,0,8-2.1*Math.sin(a),8+2.1*Math.cos(a),3.1,0xffdf95+1,.28);
  }
  assert.equal(draw([],++rev).length,0);assert(removed>0);renderer.clear();
 }
 console.log('LIGHT-01 validates authored lights, legacy defaults, four rotations, mixed colours, height spread, cache, construction and lemonade frontage.');

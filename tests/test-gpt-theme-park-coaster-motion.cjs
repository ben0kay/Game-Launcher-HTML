'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const Profiles=require(root+'simulation/tracks/profiles.js');
const Core=require(root+'simulation/tracks/track-core.js');
const Compiler=require(root+'simulation/tracks/coaster-circuit.js');
const Construction=require(root+'simulation/tracks/coaster-construction.js');
const Geometry=require(root+'assets/models/geometry.js');
const Car=require(root+'assets/models/rides/custom-coaster-train.js');
const p=Profiles.drafts.get('custom_steel_coaster'),design=Profiles.stationDesign,id=design.id;
const near=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' != '+b);
const items={[id]:{id,name:'Steel Viper',cat:'rides',w:8,h:5,height:5.3,coasterStation:design,coasterTrackProfile:p}};
const api=Construction.create({items,tile:2,inside:(x,z)=>x>=0&&z>=0&&x<200&&z<200,owned:()=>true,reserved:()=>false,tileKey:({x,z})=>x+':'+z,legacyTracks:()=>new Set(),
 fixed:b=>[{minX:b.x*2,maxX:(b.x+(b.rot%2?5:8))*2,minZ:b.z*2,maxZ:(b.z+(b.rot%2?8:5))*2,minY:0,maxY:5.3}],
 footprint:(id,x,z,rot)=>({x,z,w:rot%2?5:8,h:rot%2?8:5}),sceneryRandomizable:()=>false});
const cache=Compiler.create(api);
const authored=[[45,47,90],[51,39,180],[45,31,-90],[31,31,-90],[17,31,-90],[9,37,0],[11,47,90]];
for(let rot=0;rot<4;rot++){
 const b={id,x:40,z:40,rot,coasterRoute:api.empty},park={builds:[b],cash:1e6};
 const f=rot%2?[5,8]:[8,5],cx=(b.x+f[0]/2)*2,cz=(b.z+f[1]/2)*2,a=rot*Math.PI/2,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a));
 const pillars=authored.map(([x,z,yaw],i)=>({id:'p'+i,x:cx+(x-28)*c-(z-49)*s,z:cz+(x-28)*s+(z-49)*c,y:1.05,yaw:((yaw*Math.PI/180-a+3*Math.PI)%(2*Math.PI))-Math.PI,pitch:0,bank:0}));
 assert.equal(cache.get(b),null);
 const result=api.edit(park,b,{...api.empty,pillars,closed:true});
 assert(result.ok,result.reason);
 const circuit=cache.get(b);assert(circuit);assert.strictEqual(cache.get(b),circuit);
 // Tight paid curve: temporary tolerance applies only to adjacent cars.
 const args=[api.sockets(b),api.geometry(b),api.stationLane(b)];
 const strict={...p,trainClearance:{...p.trainClearance,adjacentOverlap:0}};
 assert.equal(Compiler.compile(strict,...args).clearanceIssue,'Train cars are too close on a curve');
 assert.equal(circuit.clearanceIssue,'');
 const excessive={...p,train:{...p.train,carSpacing:1}};
 assert.equal(Compiler.compile(excessive,...args).clearanceIssue,'Train cars are too close on a curve');
 assert.equal(Compiler.compile(p,args[0],args[1],{...args[2],halfWidth:.1}).clearanceIssue,'Train does not clear the station platforms or portal');
 const {entry,exit}=api.sockets(b),direction=[(exit.x-entry.x)/16,0,(exit.z-entry.z)/16];
 near(circuit.stationLength,16);near(circuit.station,10.65);assert(circuit.duration>0);
 for(let car=0;car<3;car++){
  const stop=circuit.pose(car,0),finish=circuit.pose(car,1);
  for(const k of ['x','y','z'])near(stop[k],finish[k]);
  near(stop.x,entry.x+direction[0]*(10.65-car*2.65));near(stop.z,entry.z+direction[2]*(10.65-car*2.65));near(stop.y,entry.y);
  for(let i=0;i<=256;i++){
   const q=circuit.pose(car,i/256);
   for(const axis of [q.forward,q.side,q.up])near(Math.hypot(...axis),1);
   near(q.side.reduce((n,v,k)=>n+v*q.forward[k],0),0);
  }
 }
 const before=b.coasterRoute;assert.equal(circuit.pose(-1,0),null);
 assert(api.edit(park,b,{...before,closed:false}).ok);assert.equal(cache.get(b),null);
 assert(api.undo(park,b).ok);assert(cache.get(b));assert.equal(api.readiness(park,b).operational,false);
}
const verts=[],geo=Geometry.create(()=>verts);
Car.build(geo,p);assert(verts.length>0&&verts.length%30===0&&verts.every(Number.isFinite));
let radius=0;
for(let i=0;i<verts.length;i+=10){const [x,y,z]=verts.slice(i,i+3);assert(Math.abs(x)<=p.train.halfWidth&&Math.abs(z)<=p.train.halfLength&&y>=-p.train.below&&y<=p.train.above);radius=Math.max(radius,Math.hypot(x,y,z))}
assert(radius<=p.envelope.radius);
console.log('COASTER-05A: four rotated paid circuits, cached loading poses, orthonormal frames, undo and static car bounds passed.',{triangles:verts.length/30,radius});

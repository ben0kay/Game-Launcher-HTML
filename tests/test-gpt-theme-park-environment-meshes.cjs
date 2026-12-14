'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),get=name=>require(path.join(dir,name));
const ParkGeometry=get('assets/models/geometry.js'),ParkModel=get('model.js'),ParkTrack=get('simulation/tracks/track.js'),M=ParkModel;
const ParkEntranceModels=get("assets/models/environment/entrance.js"),
 ParkRoadModels=get("assets/models/environment/roads.js"),
 ParkParkingModels=get("assets/models/environment/parking.js"),
 ParkWaterfrontModels=get("assets/models/environment/waterfront.js"),
 ParkTerrainModels=get("assets/models/environment/terrain.js"),
 ParkPathModels=get("assets/models/environment/paths.js"),
 ParkVehicleModels=get("assets/models/environment/vehicles.js"),
 ParkTitleDiorama=get("assets/models/environment/title-diorama.js"),
 ParkCustomTrackModels=get("assets/models/rides/custom-track.js");
function create(ParkModel){
let verts=[];const geo=ParkGeometry.create(()=>verts);const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=geo;
 const tree=(x,z,s=1)=>sphere(x,1,z,s,s,s,'#53884a',6,4),flower=(x,z)=>box(x,0,z,.2,.3,.2,'#ffcc44'),bench=(x,z)=>box(x,0,z,1,.4,.5,'#a36b45'),lamp=(x,z)=>cylinder(x,0,z,.12,.1,2,'#344e68',8),kiosk=(x,z)=>box(x,0,z,2,3,2,'#f66b63'),wheelRim=(x,y,z,r)=>rod([x,y,z],[x+r,y,z],.12,'#344e68',8);
  function contactPatch(x,z,rx,rz,weight){
  for(const [u,v] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){
   // Colour channels carry local coordinates and signed rectangular/round weight.
   verts.push(x+u*rx,.174,z+v*rz,u,v,weight,0,1,0,1);
  }
 }

 const {grandEntrance,perimeter}=ParkEntranceModels.create(geo,ParkModel,lamp,flower,contactPatch);
 const {gate}=ParkRoadModels.create(geo,ParkModel,grandEntrance);
 const {parking}=ParkParkingModels.create(geo,ParkModel,lamp);
 const {arrivalGround}=ParkWaterfrontModels.create(geo,ParkModel);
 const {land,grid,plotOutline}=ParkTerrainModels.create(geo,ParkModel,arrivalGround,gate,parking,perimeter);
 const {prepareQueues,queueTile,accessAprons,pavingTile}=ParkPathModels.create(geo,ParkModel);
 const {roadVehicle}=ParkVehicleModels.create(geo);
 const {makeStatic,makeWheel}=ParkTitleDiorama.create(geo,tree,flower,bench,lamp,kiosk,wheelRim);
 const {channel,waterFlow,trackGhost}=ParkCustomTrackModels.create(geo,ParkModel,ParkTrack);

return {run(name,args){verts=[];const result=({makeStatic,makeWheel,land,grid,plotOutline,gate,parking,arrivalGround,perimeter,roadVehicle,prepareQueues,queueTile,accessAprons,pavingTile,channel,waterFlow,trackGhost})[name](...args);return {verts,result}},queue(builds,rides,b){prepareQueues(builds,rides);verts=[];queueTile(b,b.x*2+1,b.z*2+1);return {verts}}};
}
const api=create(M),parcels=[{"x":-3,"z":0},{"x":0,"z":-3}],line={"points":[{"x":8,"z":20,"y":0,"s":0},{"x":10,"z":20,"y":1.4,"s":2},{"x":12,"z":22,"y":1.4,"s":4.828},{"x":12,"z":24,"y":0,"s":6.828}],"length":6.828},ghost={"tail":{"x":5,"z":10},"before":{"x":4,"z":10},"return":{"x":6,"z":12},"target":{"x":6,"z":11},"ok":true,"line":{"points":[{"x":8,"z":20,"y":0,"s":0},{"x":10,"z":20,"y":1.4,"s":2},{"x":12,"z":22,"y":1.4,"s":4.828},{"x":12,"z":24,"y":0,"s":6.828}],"length":6.828}};
const fixtures=[["makeStatic",[]],["makeWheel",[]],["land",[]],["land",[parcels]],["grid",[parcels]],["plotOutline",[parcels[0],"#83cbb0"]],["gate",[]],["parking",[]],["arrivalGround",[]],["perimeter",[M.boundary({parcels}),.86]],["roadVehicle",[false,"#d9685c"]],["roadVehicle",[true,"#4a88a7"]],["pavingTile",["garden",5,7]],["pavingTile",["plaza",5,7]],["channel",[line]],["channel",[line,null,new Set()]],["channel",[line,"#65eec0"]],["waterFlow",[line]],["trackGhost",[ghost]],["trackGhost",[{...ghost,ok:false}]]];
function hash(v){let h=2166136261;for(const n of v)h=Math.imul(h^Math.round(n*1e6),16777619);return h>>>0}
const baseline=[["makeStatic",345480,2715220828,null],["makeWheel",62880,1696168105,null],["land",661380,945157920,null],["land",727020,423381712,null],["grid",35280,87965733,null],["plotOutline",1440,3448570373,null],["gate",200040,338271341,null],["parking",137400,1557447845,null],["arrivalGround",11940,423430344,null],["perimeter",4860,3021156069,null],["roadVehicle",7560,3852355845,null],["roadVehicle",11520,1676854393,null],["pavingTile",720,1009193541,null],["pavingTile",1440,1336070949,null],["channel",1620,763405502,null],["channel",4620,348280290,null],["channel",180,2230295466,null],["waterFlow",180,2124866951,1180180205],["trackGhost",5790,158358588,null],["trackGhost",4530,1178950531,null]];
for(let i=0;i<fixtures.length;i++){const [name,args]=fixtures[i],r=api.run(name,args);assert(r.verts.every(Number.isFinite));if(['land','gate','parking','arrivalGround'].includes(name)){
 // GATE-05 intentionally changes these exterior meshes; map/arrival fixtures
 // verify exact compiled road, stall and shore coordinates.
 assert(r.verts.length>0&&r.verts.length%30===0&&r.verts.length<baseline[i][1]*2,name+' bounded static mesh');
 }else assert.deepEqual([name,r.verts.length,hash(r.verts),r.result?hash(r.result):null],baseline[i],name)}
const q={"id":"queue","x":5,"z":6,"owner":"fixture"},Q={...M,occupancy:()=>new Map(),queueInfo:()=>({chain:[q],entry:{dx:0,dz:1},connection:{x:6,z:6}})};
const r=create(Q).queue([q],new Map(),q);assert.deepEqual([r.verts.slice(0,12240).length,hash(r.verts.slice(0,12240))],[12240,2409751051]);assert(r.verts.length>12240);assert(r.verts.every(Number.isFinite));
console.log('Environment and custom track mesh parity: '+(fixtures.length+1)+' cases passed.');

function archVertices(verts){const points=[];for(let i=0;i<verts.length;i+=10)if(verts[i+1]>.6)points.push(verts.slice(i,i+3));return points}
function checkArch(builds,rides,tile,d){
 const verts=api.queue(builds,rides,tile).verts,arch=archVertices(verts);
 assert(arch.length,'expected arch on connected tail');assert(verts.every(Number.isFinite));
 const x=tile.x*2+1,z=tile.z*2+1;
 assert(Math.max(...arch.map(p=>p[1]))>=2.2);
 for(const [X,Y,Z] of arch){assert(Math.abs(X-x)<=1&&Math.abs(Z-z)<=1,'arch must stay on its tile');assert((X-x)*d[0]+(Z-z)*d[1]>.69,'arch must face selected public edge')}
}
for(let rot=0;rot<4;rot++){
 const s=M.defaults();assert(M.place(s,'carousel',10,10,rot).ok);const entry=M.buildingPorts(s.builds[0]).find(p=>p.role==='entrance'),d=[entry.dx,entry.dz];
 const tail={x:entry.x+d[0],z:entry.z+d[1]},pub={x:tail.x+d[0],z:tail.z+d[1]};
 assert(M.placeQueue(s,entry,tail).ok);let chain=M.queueInfo(s,'10:10').chain;
 for(const tile of chain)assert.equal(archVertices(api.queue(s.builds,new Map(),tile).verts).length,0);
 assert(M.place(s,'plaza',pub.x,pub.z).ok);chain=M.queueInfo(s,'10:10').chain;
 assert.equal(archVertices(api.queue(s.builds,new Map(),chain[0]).verts).length,0);
 checkArch(s.builds,new Map(),chain.at(-1),d);
 const next={x:tail.x-d[1],z:tail.z+d[0]},pub2={x:next.x-d[1],z:next.z+d[0]};
 assert(M.placeQueue(s,tail,next).ok);chain=M.queueInfo(s,'10:10').chain;
 assert.equal(archVertices(api.queue(s.builds,new Map(),chain.at(-2)).verts).length,0);
 assert.equal(archVertices(api.queue(s.builds,new Map(),chain.at(-1)).verts).length,0);
 assert(M.place(s,'plaza',pub2.x,pub2.z).ok);checkArch(s.builds,new Map(),chain.at(-1),[-d[1],d[0]]);
 assert(M.remove(s,next.x,next.z));chain=M.queueInfo(s,'10:10').chain;checkArch(s.builds,new Map(),chain.at(-1),d);
 const restored=M.normalize(JSON.parse(JSON.stringify(s)));assert(restored);checkArch(restored.builds,new Map(),M.queueInfo(restored,'10:10').chain.at(-1),d);
}
const single=M.defaults();assert(M.place(single,'carousel',10,10).ok);
const e=M.buildingPorts(single.builds[0]).find(p=>p.role==='entrance');
assert(M.placeQueue(single,e,e).ok);assert(M.place(single,'plaza',e.x+1,e.z).ok);assert(M.place(single,'plaza',e.x,e.z+1).ok);
const one=M.queueInfo(single,'10:10').chain[0];checkArch(single.builds,new Map([['10:10',{entryKey:M.tileKey({x:e.x,z:e.z+1})}]]),one,[0,1]);
checkArch(single.builds,new Map([['10:10',{entryKey:M.tileKey({x:1,z:1})}]]),one,[1,0]);
console.log('Queue arches: four rotations, bends, extension, removal, reconnect, save round trip and selected public edge passed.');

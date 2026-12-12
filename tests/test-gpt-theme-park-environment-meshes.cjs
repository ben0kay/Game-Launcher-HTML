'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../games/gpt-theme-park'),get=name=>require(path.join(dir,name));
const ParkGeometry=get('assets/models/geometry.js'),ParkModel=get('model.js'),ParkTrack=get('track.js'),M=ParkModel;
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
for(let i=0;i<fixtures.length;i++){const [name,args]=fixtures[i],r=api.run(name,args);assert(r.verts.every(Number.isFinite));assert.deepEqual([name,r.verts.length,hash(r.verts),r.result?hash(r.result):null],baseline[i],name)}
const q={"id":"queue","x":5,"z":6,"owner":"fixture"},Q={...M,occupancy:()=>new Map(),queueInfo:()=>({chain:[q],entry:{dx:0,dz:1},connection:{x:6,z:6}})};
const r=create(Q).queue([q],new Map(),q);assert.deepEqual([r.verts.length,hash(r.verts)],[12240,2409751051]);
console.log('Environment and custom track mesh parity: '+(fixtures.length+1)+' cases passed.');

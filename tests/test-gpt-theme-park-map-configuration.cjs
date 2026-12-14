'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const Maps=require('../games/gpt-theme-park/maps/configuration.js');
const sunshine=require('../games/gpt-theme-park/maps/sunshine-meadows.js');
const Visitors=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const Rides=require('../games/gpt-theme-park/simulation/rides/rides.js');
const Transport=require('../games/gpt-theme-park/simulation/transport/transport.js');
const Roads=require('../games/gpt-theme-park/assets/models/environment/roads.js');

assert.deepEqual(M.gateKeys,[9261,9262,9263,9264]);
assert.equal(M.KEY_COUNT,72554);
for(let z=-168;z<40;z++)for(let x=-132;x<172;x++){
 const expected=x>=-39&&x<79&&z>=-39?(z+39)*118+x+39:9322+(z+168)*304+x+132;
 const key=M.tileKey({x,z});
 assert.equal(key,expected);
 assert.deepEqual(M.tilePosition(key),{x,z});
}
assert.equal(M.MAP.validKey(9322+(168-39)*304+132-39),false,'extended grid must retain holes for legacy tiles');
assert.equal(M.defaults().mapId,undefined);
const existing=M.defaults();
assert(M.buyLand(existing,{x:-3,z:0}).ok);
assert(M.place(existing,'recruitment',3,3).ok);
existing.staff=[{id:'maya',home:'3:3',patrol:[M.tileKey({x:19,z:39}),M.tileKey({x:-1,z:0})]}];
assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(existing))),existing);
assert.equal(M.ARRIVAL.startZ,104);
assert.equal(M.arrivalShoreX(128),-213);
assert.equal(M.PARKING_SLOTS.length,72);
for(const s of M.PARKING_SLOTS){
 const {x,z,drive,aisle}=s;
 assert.equal(drive,x<40?4:76);
 assert.equal(aisle,s.row<2?111.5:136.5);
 const coords=points=>points.map(p=>[p.x,p.z]);
 assert.deepEqual(coords(Transport.carIn(s)),[[-274,92],[drive-7,92],[drive,98],[drive,aisle],[x,aisle],[x,z]]);
 assert.deepEqual(coords(Transport.carOut(s)),[[x,z],[x,aisle],[drive,aisle],[drive,98],[drive+7,92],[354,92]]);
 assert.deepEqual(coords(Transport.walkCar(s)),[[x,z+(aisle>z?2.8:-2.8)],[x,aisle],[40,aisle],[40,97],[40,86],[40,81]]);
}
assert.deepEqual(Transport.coachIn(53),[{x:358,z:88},{x:70,z:88},{x:59,z:84},{x:53,z:84}]);
assert.deepEqual(Transport.coachOut(53),[{x:53,z:84},{x:21,z:84},{x:10,z:88},{x:-278,z:88}]);
assert.deepEqual(Transport.walkCoach(53),[{x:53,z:82},{x:53,z:81.2},{x:40,z:81.2}]);

const fixture={
 id:'two-entrance-fixture',tile:2,starter:{x:0,z:0,w:64,h:48},
 bounds:{minX:-3,maxX:35,minZ:-6,maxZ:24},land:{minX:-40,maxX:104,minZ:-16,maxZ:150},
 entrances:[{id:'main',firstTile:14,width:4,clearance:1,crossingWidth:9},{id:'east',firstTile:24,width:4,clearance:1,crossingWidth:9}],
 frontage:{
  roadZ:58,roadWidth:8,bayX:32,bayZ:52,bayWidth:44,bayDepth:4,
  parkingX:32,parkingZ:92,parkingWidth:92,parkingDepth:44,
  driveways:[-4,68],coachStops:[19,45],activeCoachStop:1,
  parkingRows:[{z:73,aisle:0},{z:86,aisle:0},{z:98,aisle:1},{z:111,aisle:1}],parkingAisles:[79.5,104.5],
  stalls:{firstX:-10.5,count:28,spacing:3}
 },
 arrival:{startZ:72,shore:[{x:-40,z:72},{x:-22,z:150}],dockReserve:{minX:-20,maxX:-8,minZ:115,maxZ:140}}
};
const alt=M.createForMap(fixture),config=alt.MAP;
assert(Object.isFrozen(config.entrances[0].keys));
assert.equal(alt.KEY_COUNT,1140);
assert.deepEqual(config.entrances.map(g=>[g.x,g.z]),[[32,48],[52,48]]);
assert.equal(alt.arrivalShoreX(111),-31);
assert.equal(alt.owned(alt.defaults(),31,23),true);
assert.equal(alt.inside(35,23),false);
assert.equal(alt.owned(alt.defaults(),32,23),false);
assert.equal(alt.check(alt.defaults(),'tree',24,23).ok,false);
assert.deepEqual(alt.boundary(alt.defaults()).filter(s=>s.alongX&&s.line===24).map(({start,end})=>[start,end]),[[0,13],[19,23],[29,32]]);
const s=alt.defaults();
for(const x of [14,24,3])assert(alt.placePaths(s,'plaza',{x,z:21},{x,z:23}).ok);
const net=Visitors.graph(s.builds,alt),left=alt.tileKey({x:14,z:23}),right=alt.tileKey({x:24,z:23}),disconnected=alt.tileKey({x:3,z:23});
assert.deepEqual(net.roots,[left,right]);
assert.equal(net.distance[alt.tileKey({x:24,z:21})],2);
assert.equal(net.distance[disconnected],-1);
assert.equal(net.distance.byteLength+net.next.byteLength,alt.KEY_COUNT*8);
assert.equal(Rides.routeMap(net,left).length,alt.KEY_COUNT);
assert(M.KEY_COUNT*8<=Maps.MAX_TILE_KEYS*8);
assert.deepEqual(alt.normalize(JSON.parse(JSON.stringify(s))),s);
assert.equal(M.normalize(s),null);
assert.equal(alt.normalize(existing),null);
assert.throws(()=>M.createForMap({...fixture,id:M.MAP.id}),/distinct id/);
const t=Transport.createForMap(alt);
assert.deepEqual(t.walkCar(alt.PARKING_SLOTS[0]).at(-1),{x:32,z:49});
const rendered=[];
const geo={palette:{},tri(){},quad(){},box(){}};
Roads.create(geo,alt,(x,z)=>rendered.push([x,z])).gate();
assert.deepEqual(rendered,[[32,48],[52,48]]);
const rotated=M.createForMap({...fixture,entrances:[fixture.entrances[0],{
 ...fixture.entrances[1],side:'east',firstTile:8,arrivalDistrictId:'port',checkpoint:{id:'east-checkpoint'}
}]});
const east=rotated.MAP.entrances[1],eastTile={x:31,z:8},rotatedPark=rotated.defaults();
assert.deepEqual([east.x,east.z,east.dx,east.dz],[64,20,1,0]);
assert.equal(east.keys[0],rotated.tileKey(eastTile));
assert(rotated.placePaths(rotatedPark,'plaza',{x:28,z:8},eastTile).ok);
const rotatedNetwork=Visitors.graph(rotatedPark.builds,rotated);
const gate=require('../games/gpt-theme-park/simulation/transport/gate.js').create(rotatedPark,{map:rotated.MAP});
gate.syncAccess(rotatedNetwork);
const eastAccess=gate.accessFor('east');
assert.deepEqual(eastAccess,[east.keys[0]]);
assert.deepEqual(gate.accessFor(),[]);
gate.syncAccess({...rotatedNetwork});
assert.equal(gate.accessFor('east'),eastAccess);
assert.equal(rotatedNetwork.distance[rotated.tileKey({x:28,z:8})],3);
assert(gate.admit({stage:'arriving',money:20,entranceId:'east'}));
assert(gate.setAvailable('east',false));
assert(!gate.admit({stage:'arriving',money:20,entranceId:'east'}));
for(const mutate of [
 d=>{d.entrances[1].firstTile=17},
 d=>{d.bounds.maxX=100000},
 d=>{d.legacy={...d.bounds,minX:-4}},
 d=>{d.frontage.parkingRows[0].aisle=7},
 d=>{d.arrival.shore[1].z=72}
]){
 const bad=structuredClone(fixture);
 mutate(bad);
 assert.throws(()=>Maps.create(bad),/Invalid park map/);
}
console.log('Map configuration: all legacy keys, world bounds, route and save parity, two gates and bounded path memory passed.');

'use strict';

const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const V=require(root+'simulation/visitors/visitors.js');
const Profiles=require(root+'simulation/tracks/profiles.js');
const station=Profiles.stationDesign;
const p=(x,z)=>({x,z});
const id=station.id;
const empty=()=>({version:1,closed:false,pillars:[]});
const park=M.defaults();
const build=M.place(park,id,10,22).build;
assert(build&&M.constructing(build));
assert(M.catalogue.rides.groups.find(group=>group.key==='thrill').ids.includes(id));
for(let rot=0;rot<4;rot++){
 const sample={...build,rot},f=M.footprint(id,sample.x,sample.z,rot);
 const {entry,exit}=M.coaster.sockets(sample);
 const tangent=[[1,0],[0,1],[-1,0],[0,-1]][rot];
 assert.deepEqual([exit.x-entry.x,exit.z-entry.z],tangent.map(n=>n*2*station.w));
 assert(Math.abs(Math.sin(exit.yaw)-tangent[0])<1e-8);
 assert(Math.abs(Math.cos(exit.yaw)-tangent[1])<1e-8);
 assert.equal(exit.y,station.track.railY);
 assert(Math.abs((exit.x+entry.x)/2-(f.x+f.w/2)*M.TILE)<=Math.abs(station.track.centerZ)+1e-8);
 for(const port of M.buildingPorts(sample))assert(!M.cells(f).includes(M.tileKey(port)));
}
const {exit}=M.coaster.sockets(build);
const point={id:'first',x:exit.x+7,y:3,z:exit.z,yaw:exit.yaw,pitch:0};
const route={version:1,closed:false,pillars:[point]};
const target=p(Math.floor(point.x/M.TILE),Math.floor(point.z/M.TILE));
const obstruction=M.place(park,'tree',target.x,target.z).build;
assert(obstruction);
const snapshot=JSON.stringify(park);
assert(!M.coaster.edit(park,build,route).ok);
assert.equal(JSON.stringify(park),snapshot);
assert(M.remove(park,target.x,target.z));
const cash=park.cash;
const paid=M.coaster.edit(park,build,route);
assert(paid.ok,paid.reason);
assert.equal(park.cash,cash-paid.cost);
assert.equal(M.coaster.edit(park,build,route).change,0);
assert.equal(park.cash,cash-paid.cost);
assert(!M.place(park,'tree',target.x,target.z).ok);
assert(!M.placePaths(park,'plaza',target,target).ok);
assert(!M.prepareStructureEdit(park,build,{move:true}).ok);

const saved=JSON.parse(JSON.stringify(park));
const loaded=M.normalize(saved);
assert(loaded);
assert.deepEqual([...M.coaster.strictTiles(loaded.builds)],[...M.coaster.strictTiles(park.builds)]);
assert.equal(loaded.cash,park.cash);
const malformed=structuredClone(saved);
malformed.builds.find(b=>b.id===id).coasterRoute.pillars[0].x=exit.x+.1;
assert.equal(M.normalize(malformed),null);

const removed=M.coaster.edit(park,build,empty());
assert(removed.ok);
assert.equal(park.cash,cash);
assert(M.coaster.undo(park,build).ok);
assert(M.coaster.strictTiles(park.builds).size);
assert(M.remove(park,build.x,build.z));
assert(!M.coaster.strictTiles(park.builds).size);

const loadedStation=loaded.builds.find(b=>b.id===id);
M.finishConstruction(loaded.builds,loadedStation.completesAt);
const visitors=V.create({random:()=>.5});
visitors.updateNetwork(loaded.builds);
assert.equal(visitors.rides.available(visitors.rides.rides.get(M.ownerKey(loadedStation))),false);
console.log('Custom coaster station rotation, blocked placement, payment, saves, undo, demolition and admission gate passed.');

const registry=require(root+'assets/registry.js');
const steel=Profiles.drafts.get('custom_steel_coaster');
const anchors={entry:{...steel.anchors.entry,x:-6,y:1.5,z:0,socket:'test_socket'},
 exit:{...steel.anchors.exit,x:6,y:1.5,z:0,socket:'test_socket'}};
const design={...station,id:'test_coaster_station',w:6,h:4,height:5,
 ports:[{role:'entrance',x:1,z:4,dx:0,dz:1,apron:2},{role:'exit',x:4,z:4,dx:0,dz:1,apron:2}],
 track:{...station.track,gauge:1,railY:1.5,centerZ:0,anchors}};
const variant={...steel,id:'test_coaster_profile',sockets:['test_socket'],anchors,rail:{...steel.rail,gauge:1},
 constructionClearance:{...steel.constructionClearance,staticRadius:.65},train:{...steel.train,cars:1},slots:steel.slots.filter(slot=>slot.car===0),span:{min:4,max:12},cost:40,supportCost:20,
 limits:{...steel.limits,height:{min:1,max:8,step:.25}}};
const profiles=Profiles.create([steel,variant]);
const asset={id:design.id,name:'Test station',cat:'rides',w:6,h:4,height:5,cost:200,
 coasterProfile:variant.id,coasterStation:design,ports:design.ports,ride:{kind:'coaster',operational:false},visualAttachments:{roof:{x:0,y:5,z:0}}};
const invalid={...asset,coasterStation:{...design,track:{...design.track,gauge:.86}}};
assert.throws(()=>registry.create([invalid],undefined,undefined,profiles),/Invalid construction-only coaster station/);
const synthetic=M.createForMap(undefined,{additionalAssets:[asset],constructionProfiles:profiles});
const secondPark=synthetic.defaults(),second=synthetic.place(secondPark,asset.id,30,20,1).build;
assert(second);
const attachment=synthetic.fixedClearance(second,{protectedAccess:true}).find(v=>v.minY===5&&Math.abs(v.maxY-5.42)<1e-8);
assert(attachment,'supported roof attachment must reserve its clearance before installation');
assert.equal(synthetic.coaster.profile(second).limits.height.max,8);
const secondExit=synthetic.coaster.sockets(second).exit;
assert.deepEqual([secondExit.x,secondExit.y,secondExit.z],[64,1.5,52]);
const secondRoute={...second.coasterRoute,pillars:[{id:'test',x:64,y:1.5,z:60,pitch:0,yaw:0,bank:0}]};
const secondPreview=synthetic.coaster.preview(secondPark,second,secondRoute);
assert(secondPreview.ok,secondPreview.reason);
assert.equal(secondPreview.change,340);
assert(secondPreview.tiles.some(cell=>cell.support));
assert.equal(second.coasterRoute.pillars.length,0);
assert(synthetic.coaster.edit(secondPark,second,secondRoute).ok);
assert.deepEqual(synthetic.normalize(JSON.parse(JSON.stringify(secondPark))).builds.at(-1).coasterRoute,second.coasterRoute);
assert(!synthetic.place(secondPark,'tree',32,30).ok);

const loopPark=M.defaults(),loop=M.place(loopPark,id,10,22).build;
const positions=[[45,47,90],[51,39,180],[45,31,-90],[31,31,-90],[17,31,-90],[9,37,0],[11,47,90]];
const pillars=positions.map(([x,z,yaw],i)=>({id:'p'+i,x,y:1.05,z,yaw:yaw*Math.PI/180,pitch:0,bank:0}));
const loopEdit=M.coaster.edit(loopPark,loop,{...loop.coasterRoute,pillars});
assert(loopEdit.ok,loopEdit.reason);
const previousSegments=M.coaster.geometry(loop);
const moved=pillars.map((pillar,i)=>i===3?{...pillar,y:2}:pillar);
const editPreview=M.coaster.preview(loopPark,loop,{...loop.coasterRoute,pillars:moved});
assert(editPreview.ok,editPreview.reason);
assert.equal(editPreview.sections.length,2);
assert.strictEqual(M.coaster.geometry(loop),previousSegments);
assert(M.coaster.edit(loopPark,loop,{...loop.coasterRoute,closed:true}).ok);
assert(M.normalize(JSON.parse(JSON.stringify(loopPark))).builds.at(-1).coasterRoute.closed);
assert(M.coaster.undo(loopPark,loop).ok);
assert(!loop.coasterRoute.closed);
console.log('Second station registration, rotated paid preview and saves, adjacent edits and circuit closure passed.');

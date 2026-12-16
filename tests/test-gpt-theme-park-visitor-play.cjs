'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const V=require(root+'simulation/visitors/visitors.js');
const C=require(root+'simulation/facilities/carnival.js');
const Play=require(root+'ui/pov/visitor-play.js');
const Water=require(root+'ui/pov/water-blaster-play.js');

const park=M.defaults(),id='carnival_water_blaster';
const point=(x,z)=>({x,z});
assert(M.placePaths(park,'plaza',point(16,37),point(22,37)).ok);
assert(M.placePaths(park,'garden',point(19,38),point(19,39)).ok);
const site=M.shopPlacement(park,id,point(17,37),0);
const {build}=M.place(park,id,site.x,site.z,site.rot);
const sim=C.create(()=>.5),graph=V.graph(park.builds);
const pay=fee=>{payments+=fee;park.cash+=fee;};
let open=true,running=true,payments=0,view,paints=0;
sim.sync(park.builds,graph);
const game=sim.games.get(M.ownerKey(build));
const entry=game.entry;
const provider=Water.create({model:M,carnival:C,getSimulation:()=>sim,isOpen:()=>open,isRunning:()=>running,pay});
const play=Play.create({providers:[provider],paint:v=>{view=v;paints++;}});
const pose={...V.center(entry),y:.15,eyeHeight:1.6,heading:Math.atan2(-game.front.dx,-game.front.dz),pitch:0};
const tick=dt=>sim.tick(dt,pay,open);
const cash=park.cash;

assert(!play.interact(pose),'management mode is inactive');
play.enter();
assert(!play.interact(pose),'construction blocks admission');
park.minutes=build.completesAt;M.finishConstruction(park.builds,park.minutes);
sim.sync(park.builds,graph);
M.setGuestPrice(build,7.25);
const fee=M.guestPrice(build);
assert.equal(fee,7.25);
assert(!play.interact({...pose,heading:pose.heading+Math.PI}),'must face the booth');
assert(!play.interact({...pose,x:pose.x+12}),'must be on nearby connected frontage');
running=false;
assert(!play.interact(pose),'paused simulation blocks entry');
running=true;
play.update(pose);
assert.equal(view.price,fee);
const priorPaints=paints;
play.update(pose);
assert.equal(paints,priorPaints,'unchanged HUD needs no paint');
const guest={...V.center(entry),id:1,node:M.adjacentKeys(entry).find(key=>game.route[key]===entry),target:null,inside:true,stage:'wandering',money:30,pace:2};
assert(sim.reserveAt(guest,game));
assert.equal(sim.walkUpStatus(game,entry,true),null,'travelling reservation does not block physical access');
assert.equal(game.waiting.length,1,'travelling reservation remains intact');
assert(sim.cancelWaiting(guest,game));
for(let i=0;i<10&&game.exiting.length;i++)tick(.25);
game.players=Array.from({length:game.def.capacity},(_,slot)=>({slot}));
assert(!play.interact(pose),'occupied station capacity blocks admission');
game.players=[];
assert(play.interact(pose));
assert.equal(game.players.length,1);
assert(play.position);
assert(Math.cos(play.position.heading-pose.heading)>.999);
assert(sim.protects(build));
assert(!play.interact(pose));
assert.equal(payments,fee);
assert.equal(park.cash,cash+fee);
assert.equal(build.carnivalRevenue,fee);
assert(!play.input('primary'),'wait for round to start');
assert(play.cancel());
assert(!play.cancel());
assert.equal(game.players.length,0);
assert.equal(game.sessions,0);
assert.equal(play.position,null);
assert.equal(payments,fee,'cancellation adds no second charge');

assert(play.interact(pose));
tick(.1);
for(let i=0;i<12;i++)assert(play.input('primary'));
play.update(pose);
assert.equal(view.progress,1);
tick(game.def.seconds);
play.update(pose);
assert.equal(game.sessions,1);
assert.equal(view.tickets,1);
assert.equal(view.money,50-fee*2);
assert.equal(game.winner,1);
assert.equal(play.position,null);
play.update(pose);
assert.equal(view.tickets,1);
assert(!play.interact(pose),'result animation keeps the booth busy');
tick(2.1);

assert(play.interact(pose));
open=false;
tick(.1);
play.update(pose);
assert.equal(game.players.length,0);
assert.equal(game.sessions,1);
assert.equal(play.position,null);
assert.equal(view.message,'The booth closed');
assert(!play.interact(pose));
open=true;
build.open=false;
assert(!play.interact(pose));
build.open=true;
assert(play.interact(pose));
build.open=false;
play.update(pose);
assert.equal(play.position,null,'closure is observed before the next simulation tick too');
build.open=true;
assert(play.interact(pose));
sim.sync(park.builds.filter(b=>b!==build),graph);
play.update(pose);
assert.equal(play.position,null,'removed booth releases the session');
assert.equal(game.players.length,0);
sim.sync(park.builds,graph);
M.setGuestPrice(build,50);
assert(!play.interact(pose),'unaffordable admission cannot reserve');
assert.equal(payments,fee*5);

M.setGuestPrice(build,fee);
assert(play.interact(pose));
play.reset();
assert.equal(view,null);
assert(!play.interact(pose));
assert.equal(sim.games.get(M.ownerKey(build)).players.length,0);
play.enter();
play.update(pose);
assert.equal(view.money,50);
assert.equal(view.tickets,0);
assert(play.interact(pose));
tick(8);
play.update(pose);
assert.equal(view.tickets,0,'timeout with an empty meter earns no ticket');
assert.equal(view.message,'Time’s up');
assert.equal(play.position,null);
console.log('Visitor play: access, capacity, payment, cancellation, results, closure and reset passed.');

// Drive the real desktop keyboard adapter and walking camera with a park fixture.
global.ParkFreeWalk=require(root+'ui/pov/free-walk.js');
global.ParkPerspectiveCamera=require(root+'rendering/pov/perspective-camera.js');
global.ParkCharacterBody=require(root+'assets/models/characters/body.js');
const Walking=require(root+'ui/pov/walking-view.js');
const element=()=>Object.assign(new EventTarget(),{hidden:false,setAttribute(){},focus(){},querySelectorAll:()=>[]});
const doc=Object.assign(new EventTarget(),{querySelector:()=>null});
const canvas=Object.assign(element(),{ownerDocument:doc,getBoundingClientRect:()=>({width:800,height:600,left:0,top:0})});
const playButton=element(),exitButton=element();
const classes=new Set();
let desktop=false,camera,notice;
const pov=Walking.connect({
 sources:{},exitButton,lookButton:element(),screen:{classList:{add:(...names)=>names.forEach(n=>classes.add(n)),remove:(...names)=>names.forEach(n=>classes.delete(n))}},
 hud:element(),name:element(),activity:element(),scene:{available:true,pick:()=>pose,setPerspective:value=>{camera=value}},
 canvas,land:M.LAND,allowed:()=>true,invalidate(){},notify:text=>{notice=text},onEnter(){},freeControls:element(),
 paths:()=>({spawn:()=>({...pose}),canStand:()=>true}),canFree:()=>true,prepareFree(){},playButton,canPlay:()=>desktop,visitorPlay:play
});
const click=target=>target.dispatchEvent(new Event('click'));
const key=(key,repeat=false)=>doc.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key,repeat}));
play.reset();
click(playButton);assert(pov.selecting,'same button on mobile');
click(canvas);
assert(pov.active&&classes.has('visitor-playing'),'mobile walks in unified mode');
assert(key('e'),'mobile retains desktop-only interaction restriction');
assert.match(view.instructions,/Mini-games on desktop/);
key('Escape');
desktop=true;
const aimPoint=provider.nearby(pose)[0].point;
pose.heading=Math.atan2(aimPoint.x-pose.x,aimPoint.z-pose.z);
pose.pitch=Math.atan2(aimPoint.y-pose.y-ParkCharacterBody.eyeHeight({scale:1,stage:'wandering'}),Math.hypot(aimPoint.x-pose.x,aimPoint.z-pose.z));
click(playButton);click(canvas);
assert(pov.active&&classes.has('visitor-playing')&&camera);
const focus={x:pose.x+Math.sin(pose.heading)*10,y:pose.y+ParkCharacterBody.eyeHeight({scale:1,stage:'wandering'}),z:pose.z+Math.cos(pose.heading)*10};
assert.equal(Math.round(camera.project(focus.x,focus.y,focus.z).x),400);
assert(!key('e'),'desktop E is consumed');
assert(pov.step(.1),'camera moves to the authored position');
assert.notEqual(Math.round(camera.project(focus.x,focus.y,focus.z).x),400);
const anchor={...play.position};
key('w');
pov.step(.1);
assert.deepEqual(play.position,anchor,'fixed station blocks walking');
const drag=(type,clientX)=>canvas.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{pointerId:1,button:0,clientX,clientY:100}));
drag('pointerdown',100);drag('pointermove',200);drag('pointerup',200);
assert.notEqual(play.position.heading,anchor.heading,'fixed station allows mouse look');
assert.equal(play.position.x,anchor.x);
tick(.1);
key(' ',true);
assert.equal(view.progress,0,'keyboard repeat is ignored');
key(' ');
assert(view.progress>0);
key('Escape');
assert(!pov.active&&!camera&&!classes.has('visitor-playing'),'one Escape exits even during a round');
assert.equal(view,null);
assert.equal(game.players.length,0,'active admission released');
canvas.requestPointerLock=()=>{doc.pointerLockElement=canvas;doc.dispatchEvent(new Event('pointerlockchange'));};
doc.exitPointerLock=()=>{doc.pointerLockElement=null;doc.dispatchEvent(new Event('pointerlockchange'));};
click(playButton);click(canvas);
assert.equal(doc.pointerLockElement,canvas,'desktop captures mouse on entry');
doc.dispatchEvent(Object.assign(new Event('mousemove'),{movementX:100,movementY:0}));
assert.notEqual(Math.round(camera.project(focus.x,focus.y,focus.z).x),400,'ordinary mouse movement looks around');
doc.exitPointerLock();
assert(!pov.active&&!camera,'browser-consumed Escape exits via pointer lock loss');
click(playButton);click(canvas);key('Escape');
assert(!pov.active&&!doc.pointerLockElement,'delivered Escape exits');
assert.equal(notice,undefined);
console.log('Visitor play keyboard and camera integration passed in the DOM fixture.');


// Minimal authored interior fixture with a raised, rotated floor and a counter.
const frame={x:10,z:20,y:2,dx:-1,dz:0};
const source={x:6,y:2,z:20,heading:Math.PI/2,pitch:0,eyeHeight:1.6};
let valid=true,starts=0,uses=0,cancels=0;
const inside=Play.space({mode:'walkable',frame,entry:{x:0,z:2,heading:Math.PI},
 exit:{x:0,z:4},bounds:{minX:-2,maxX:2,minZ:-3,maxZ:3},
 obstacles:[{minX:-.5,maxX:.5,minZ:-1,maxZ:0}],
 points:[{anchor:{x:0,y:1.6,z:0},action:'counter',instructions:'E to use counter'},
  {anchor:{x:0,y:1.6,z:2.8},exit:true,instructions:'E to leave'}]});
const fixture={id:'fixture',nearby:()=>[{point:{x:7,y:3.6,z:20}}],quote:()=>({name:'Fixture'}),
 space:()=>inside,start:()=>{starts++;return {valid:()=>valid,result:()=>null,view:()=>({name:'Fixture'}),
 input:action=>{if(action==='counter')uses++;},cancel:()=>{cancels++;}}}};
const interior=Play.create({providers:[fixture],paint:v=>{view=v}});
interior.enter();
assert(!interior.interact(source,()=>false));
assert.equal(starts,0,'invalid return blocks entry before provider can charge');
assert(interior.interact(source));
assert.equal(interior.position.y,2);
assert.equal(interior.position.x,8);
assert.equal(interior.surface.canStand(10.5,20),false,'rotated obstacle');
assert.equal(interior.surface.canStand(10,22),false,'floor edge includes walker clearance');
for(let i=0;i<12;i++)ParkFreeWalk.move(interior.position,new Set(['forward']),.15,interior.surface);
assert(interior.position.x>9&&interior.position.x<10);
const eyes=()=>({...interior.position,eyeHeight:1.6});
interior.update(eyes());
assert.equal(view.instructions,'E to use counter');
assert(interior.interact(eyes()));
assert.equal(uses,1);
interior.look(Math.PI/.0027,0);
assert(interior.interact(eyes()),'authored exit is usable from inside');
assert.equal(interior.takeReturn().x,6);
assert(interior.interact(source));
valid=false;
interior.step();
assert.equal(interior.position,null);
assert.equal(cancels,2);

// Read the actual ride seat transform without injecting a visitor into a ride.
const Motion=require(root+'simulation/rides/motion.js');
const ride={build:{id:'ferris_wheel',x:10,z:16,rot:1},def:M.items.ferris_wheel.ride,phase:'running',time:5};
let attach=true;
const seat=()=>attach?Motion.seat(ride,0):null;
const moving=Play.create({providers:[{...fixture,space:()=>Play.space({mode:'moving',frame,seat}),
 start:()=>({result:()=>null,view:()=>({name:'Seat'}),cancel(){}})}],paint(){}});
moving.enter();
assert(moving.interact(source));
assert.equal(moving.position.y,seat().y);
ride.time+=3;
moving.step();
assert.equal(moving.position.x,seat().x);
assert.equal(moving.position.y,seat().y);
assert.equal(moving.position.z,seat().z);
assert.equal(moving.surface,null);
attach=false;
moving.step();
assert.equal(moving.position,null);
console.log('IMP-04: fixed look, rotated walkable fixture, counter/exit, invalidation and live ride seat pose passed.');

// IMP-04 validation: reject incorrect authoring data before any payment/session.
const validFixed={mode:'fixed',frame,entry:{x:0,z:2,heading:Math.PI}};
const validWalk={...validFixed,mode:'walkable',bounds:{minX:-2,maxX:2,minZ:-3,maxZ:3}};
const invalidSpaces=[
 undefined,null,{}, {...validFixed,frame:undefined},{...validFixed,frame:{...frame,x:NaN}},
 {...validFixed,frame:{...frame,dx:1,dz:1}},{...validFixed,frame:{...frame,dx:0,dz:0}},
 {...validFixed,frame:{...frame,y:Infinity}},{...validFixed,entry:null},
 {...validFixed,entry:{x:0,z:NaN}},{...validFixed,entry:{x:'0',z:2}},
 {...validFixed,entry:{x:0,z:2,heading:Infinity}},
 {...validFixed,exit:{x:0,z:2,pitch:NaN}},{...validFixed,look:null},
 {...validFixed,look:{yaw:NaN}},{...validFixed,look:{yaw:-1}},
 {...validFixed,look:{minPitch:.5,maxPitch:-.5}},
 {...validWalk,bounds:{minX:2,maxX:-2,minZ:-3,maxZ:3}},
 {...validWalk,bounds:{minX:-2,maxX:2,minZ:-3,maxZ:Infinity}},
 {...validWalk,obstacles:null},{...validWalk,obstacles:[null]},
 {...validWalk,obstacles:[{minX:1,maxX:0,minZ:0,maxZ:1}]},
 {...validWalk,points:null},{...validWalk,points:[{action:'counter'}]},
 {...validWalk,points:[{anchor:{x:0,z:NaN},action:'counter'}]},
 {...validWalk,points:[{anchor:{x:0,z:1}}]},
 {...validWalk,entry:{x:0,z:3}},
 {...validWalk,entry:{x:0,z:2},obstacles:[{minX:-1,maxX:1,minZ:1,maxZ:3}]},
 {mode:'moving',frame,seat:null}
];
for(const config of invalidSpaces)assert.equal(Play.space(config),null,'reject malformed authored space');
for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
 const rotated={...frame,dx,dz};
 const fixed=Play.space({...validFixed,frame:rotated});
 assert(fixed&&Number.isFinite(fixed.position.heading));
 assert(Play.space({...validWalk,frame:rotated}));
}
let rejectedStarts=0;
const rejected=Play.create({providers:[{...fixture,space:()=>Play.space({...validFixed,look:{yaw:NaN}}),
 start(){rejectedStarts++;throw Error('invalid interaction must not start')}}],paint:v=>{view=v}});
rejected.enter();
assert(!rejected.interact(source));
rejected.update(source);
assert.equal(rejectedStarts,0);
assert.equal(view.money,50);
assert.equal(view.tickets,0);
assert.equal(view.message,'This interaction is unavailable');
assert.equal(rejected.position,null);
assert.equal(Play.space({mode:'moving',frame,seat:()=>({x:0,y:0,z:0,heading:NaN})}).sample(),null);
console.log('IMP-04 validation: malformed spaces rejected before payment, four rotations and invalid moving pose passed.');

// First public consumers of IMP-04: fixed high striker and walkable restaurant terrace.
const Strength=require(root+'assets/buildings/attractions/carnival/test-your-strength/interactions.js');
const Restaurant=require(root+'assets/buildings/shops/food/garden-restaurant/interactions.js');
const strengthPark=M.defaults();
assert(M.placePaths(strengthPark,'plaza',point(16,37),point(22,37)).ok);
const strengthSite=M.shopPlacement(strengthPark,'carnival_strength_tester',point(17,37),0);
const strengthBuild=M.place(strengthPark,'carnival_strength_tester',strengthSite.x,strengthSite.z,strengthSite.rot).build;
assert(strengthBuild);
strengthPark.minutes=strengthBuild.completesAt;M.finishConstruction(strengthPark.builds,strengthPark.minutes);
const strengthSim=C.create(()=>.5);
strengthSim.sync(strengthPark.builds,V.graph(strengthPark.builds));
const strengthGame=strengthSim.games.get(M.ownerKey(strengthBuild));
let strengthPaid=0;
const strengthProvider=Strength.create({model:M,carnival:C,getSimulation:()=>strengthSim,isOpen:()=>true,isRunning:()=>true,pay:fee=>{strengthPaid+=fee}});
const strengthPose={...V.center(strengthGame.entry),y:.15,eyeHeight:1.6,heading:Math.atan2(-strengthGame.front.dx,-strengthGame.front.dz),pitch:0};
const strengthPlay=Play.create({providers:[strengthProvider],paint:v=>{view=v}});
strengthPlay.enter();assert(strengthPlay.interact(strengthPose));
assert.equal(strengthPaid,M.guestPrice(strengthBuild));
// Mouse must hit the authored hammer, then release to lock the score.
assert(strengthPlay.pointerMode);
const target=strengthPlay.pointerTarget();
assert(target&&Number.isFinite(target.a.y));
assert(!strengthPlay.pointer('down',false),'click away does not grab hammer');
assert(!strengthPlay.input('primary'),'Space no longer strikes');
assert(strengthPlay.pointer('down',true));
assert(!strengthPlay.pointer('down',true),'duplicate press ignored');
strengthSim.tick(1.2,()=>{},true);
assert(Math.abs(C.strikePower(strengthGame,strengthGame.players[0])-1)<1e-9);
assert(strengthPlay.pointer('up'));
assert(!strengthPlay.pointer('up'),'only one strike');
assert(Math.abs(strengthGame.players[0].rate-1)<1e-9);
strengthSim.tick(C.strikeResultSeconds+.001,()=>{},true);strengthPlay.update(strengthPose);
assert.equal(view.tickets,1);assert(Math.abs(strengthGame.resultScore-1)<1e-9);assert.equal(strengthPlay.position,null);
strengthSim.tick(3,()=>{},true);assert(strengthPlay.interact(strengthPose));
assert(strengthPlay.pointer('down',true));
strengthSim.tick(1.8,()=>{},true);
assert(Math.abs(C.strikePower(strengthGame,strengthGame.players[0])-.5)<1e-9,'power comes back down');
assert(strengthPlay.pointer('cancel'));assert(!strengthPlay.pointer('up'),'cancel cannot strike');
assert(strengthPlay.pointer('down',true));
strengthSim.tick(.12,()=>{},true);assert(strengthPlay.pointer('up'));
strengthSim.tick(C.strikeResultSeconds+.001,()=>{},true);strengthPlay.update(strengthPose);
assert.equal(view.tickets,1,'weak strike gives no ticket');assert(strengthGame.resultScore<strengthGame.def.scoreTarget);
strengthSim.tick(3,()=>{},true);assert(strengthPlay.interact(strengthPose));
strengthSim.tick(21,()=>{},true);strengthPlay.update(strengthPose);
assert.equal(strengthPlay.position,null,'idle timeout returns player');assert.equal(view.tickets,1);
const hammerCam=ParkPerspectiveCamera.create({getBoundingClientRect:()=>({width:800,height:600,left:0,top:0})},M.LAND);
const placement=strengthProvider.space({game:strengthGame});
hammerCam.freePose(placement.position,1.6);
const projected=hammerCam.project(target.a.x,target.a.y,target.a.z);
assert(projected&&Play.pointerHit(target,hammerCam.project,projected.x,projected.y));
assert(!Play.pointerHit(target,hammerCam.project,0,0));

const restaurantBuild={id:'restaurant',x:10,z:10,rot:0},restaurantFront=M.shopFront(restaurantBuild);
const restaurantNode=M.tileKey(restaurantFront.middle);
const restaurantShop={id:'restaurant-fixture',build:restaurantBuild,front:restaurantFront,def:M.items.restaurant.service,access:{entry:restaurantNode,exit:restaurantNode}};
let restaurantOpen=true;
const restaurantShops={shops:new Map([[restaurantShop.id,restaurantShop]])};
const restaurantProvider=Restaurant.create({model:{...M,operationalAvailable:()=>true},getShops:()=>restaurantShops,isOpen:()=>restaurantOpen});
const restaurantPose={...V.center(restaurantNode),y:.15,eyeHeight:1.6,heading:Math.PI,pitch:0};
const restaurantPlay=Play.create({providers:[restaurantProvider],paint:v=>{view=v}});
restaurantPlay.enter();assert(restaurantPlay.interact(restaurantPose));
assert.equal(restaurantPlay.position.y,.215);assert(restaurantPlay.surface);
assert(!restaurantPlay.surface.canStand(restaurantFront.x+2.25,restaurantFront.z+3.25),'table blocked');
assert(restaurantPlay.surface.canStand(restaurantFront.x,restaurantFront.z+.8),'doorway open');
assert(!restaurantPlay.surface.canStand(restaurantFront.x+2,restaurantFront.z+.8),'front wall blocked');
assert(!restaurantPlay.surface.canStand(restaurantFront.x+4.65,restaurantFront.z-1.30),'indoor table blocked');
assert(!restaurantPlay.surface.canStand(restaurantFront.x,restaurantFront.z-3.15),'bar stool blocked');
assert(!restaurantPlay.surface.canStand(restaurantFront.x,restaurantFront.z-4.38),'counter and staff area blocked');
for(let i=0;i<30;i++)ParkFreeWalk.move(restaurantPlay.position,new Set(['forward']),.15,restaurantPlay.surface);
assert(restaurantPlay.position.z<restaurantFront.z-2.5,'walk through door toward bar');
assert(restaurantPlay.interact({...restaurantPlay.position,eyeHeight:1.6}),'menu point accessible');
restaurantPlay.update({...restaurantPlay.position,eyeHeight:1.6});
assert.equal(view.price,M.guestPrice(restaurantBuild)??restaurantShop.def.price);
assert.equal(view.money,50,'terrace and menu are free');
restaurantOpen=false;restaurantPlay.step();assert.equal(restaurantPlay.position,null);
console.log('IMP-06: hold-release high striker and free walkable restaurant interior passed.');

const Interior=require(root+'assets/buildings/shops/food/garden-restaurant/interior.js');
const Plant=require(root+'assets/models/library/vegetation.js');
const GardenModel=require(root+'assets/buildings/shops/food/garden-restaurant/model.js');
const Geometry=require(root+'assets/models/geometry.js');
const Props=require(root+'assets/models/library/props.js');
for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
 const f={x:10,z:20,dx,dz},world=(x,z)=>({x:f.x+dz*x+dx*z,z:f.z-dx*x+dz*z});
 const sp=Play.space({mode:'walkable',frame:f,entry:Interior.entry,bounds:Interior.bounds,
  obstacles:Interior.obstacles(M.items.restaurant.service.tables),points:Interior.points});
 assert(sp);
 for(const [x,z] of [[0,2],[0,.81],[0,0],[0,-2.6]]){const p=world(x,z);assert(sp.surface.canStand(p.x,p.z),'clear central route');}
 for(const [x,z] of [[2,.81],[4.65,-1.3],[0,-3.15],[7.45,-.55],[0,-4.38]]){const p=world(x,z);assert(!sp.surface.canStand(p.x,p.z),'authored collision');}
 const p={...sp.position};for(let i=0;i<30;i++)ParkFreeWalk.move(p,new Set(['forward']),.15,sp.surface);
 assert((p.x-f.x)*dx+(p.z-f.z)*dz<-2.5,'walkable doorway at every rotation');
}
const interiorVertices=[],interiorGeo=Geometry.create(()=>interiorVertices,10),interiorVisual=GardenModel.create(interiorGeo,M);
assert.equal(interiorVisual.immersive.attachments[0].build,Props.attendantBodyBuilder(interiorGeo),'same worker mesh builder');
for(const layer of interiorVisual.immersive.attachments){interiorVertices.length=0;layer.build();assert(interiorVertices.length>0&&interiorVertices.length/10<=3000&&interiorVertices.every(Number.isFinite));assert.equal(layer.pose,undefined,'static employee');}
for(const [id,p] of Object.entries(Plant.indoorPlants)){
 interiorVertices.length=0;Plant.indoorPlant(interiorGeo,id,0,0,0);
 assert(interiorVertices.length>0&&interiorVertices.every(Number.isFinite));
 for(let i=0;i<interiorVertices.length;i+=10)assert(interiorVertices[i+1]<=p.height+1e-6&&Math.hypot(interiorVertices[i],interiorVertices[i+2])<=p.radius+1e-6,'plant envelope '+id);
}
console.log('Garden Restaurant: four rotations, doorway, static employee mesh and reusable plant envelopes passed.');

// IMP-05A: physical frontage crossing is separate from admission; four rotations.
for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
 const f={x:10,z:20,dx,dz,edge:6};
 const world=(x,z)=>({x:f.x+dz*x+dx*z,z:f.z-dx*x+dz*z});
 const local=q=>({x:(q.x-f.x)*dz-(q.z-f.z)*dx,z:(q.x-f.x)*dx+(q.z-f.z)*dz});
 let open=true,hasPath=true,starts=0;
 const paving={canStand(x,z){const q=local({x,z});return hasPath&&q.z>=6.16&&q.z<=9&&Math.abs(q.x)<=1.8},height:()=>.15};
 const sp=Play.space({mode:'walkable',frame:f,entry:{x:0,y:.215,z:5.35,heading:Math.PI},
  bounds:{minX:-3,maxX:3,minZ:-3,maxZ:5.65},entrance:{halfWidth:.9},
  obstacles:[{minX:1,maxX:2,minZ:0,maxZ:1}]});
 const provider={id:'walking-test',nearby:()=>[{point:{...world(0,5),y:1.6}}],
  walkable:()=>({space:sp,valid:()=>open}),walkTarget:c=>c,quote:()=>({name:'test'}),
  start(){starts++;return null}};
 const player=Play.create({providers:[provider],paint(){}});
 player.beginWalking();player.enter();
 const pos={...world(0,7),y:.15,heading:Math.atan2(-dx,-dz),pitch:0};
 const step=(direction,n)=>{for(let i=0;i<n;i++){
  const s=player.walkSurface(paving,pos);ParkFreeWalk.move(pos,new Set([direction]),.15,s);s.finish?.();
 }};
 assert(!player.interact({...pos,eyeHeight:1.6}),'no play from outside an opt-in building');
 step('forward',15);
 assert(local(pos).z<1,'continuous entry');
 assert.equal(pos.y,.215);assert.equal(starts,0,'walking is free');
 const obstacle=world(1.5,.5);
 assert(!player.walkSurface(paving,pos).canStand(obstacle.x,obstacle.z),'furniture blocks movement');
 step('back',15);assert(local(pos).z>6.16,'continuous exit');
 step('forward',10);open=false;
 assert.equal(player.checkWalking(paving,pos),'returned');
 assert(paving.canStand(pos.x,pos.z));
 open=true;step('forward',10);hasPath=false;
 assert.equal(player.checkWalking(paving,pos),'invalid','removed exit ends POV');
}
const letters=require(root+'assets/models/library/signage.js');
for(const char of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'){
 let quads=0;letters.shopText({quad(){quads++}},char,0,0,0,1,1,'#ffffff',letters.fullAlphabet);
 assert(quads>0,'full shop glyph '+char);
}
console.log('IMP-05A: continuous frontage, four rotations, safe returns and complete signage alphabet passed.');

// IMP-05C: bounded capsule aim follows the actual mallet, not an invisible point.
for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
 const f={x:10,z:20,dx,dz},game={front:f,build:{id:'carnival_strength_tester'}};
 const candidate=strengthProvider.walkTarget({game,node:1}),shape=candidate.hitShape;
 const q=C.local(f,0,2.25);
 for(const point of [shape.a,shape.b,shape.segments[1].a,shape.segments[1].b]){
  const pose={...q,y:.20,eyeHeight:1.6,heading:Math.atan2(point.x-q.x,point.z-q.z),pitch:Math.atan2(point.y-1.8,Math.hypot(point.x-q.x,point.z-q.z))};
  assert(Play.rayHit(pose,shape),'actual hammer aim');
  assert(!Play.rayHit({...pose,heading:pose.heading+Math.PI},shape),'backward aim rejected');
 }
 assert.equal(candidate.highlight.build,game.build);
 assert(candidate.directPointer);
}

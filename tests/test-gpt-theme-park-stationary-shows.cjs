'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'../games/gpt-theme-park');
const key=p=>p.z*100+p.x,center=p=>({x:p.x*2+1,z:p.z*2+1});
let item,closed=false,early=false;
const M={items:{},TILE:2,tileKey:key,tilePosition:k=>({x:k%100,z:Math.floor(k/100)}),ownerKey:b=>b.x+':'+b.z,
 footprint:(id,x,z,rot)=>({x,z,w:rot%2?M.items[id].h:M.items[id].w,h:rot%2?M.items[id].w:M.items[id].h}),
 occupancy:()=>new Map(),queueInfo:()=>({complete:true,entry:{x:1,z:2,dx:0,dz:1},chain:[{x:1,z:2}],connections:[{x:1,z:3}],connection:{x:1,z:3}}),
 buildingPorts:()=>[{role:'exit',x:3,z:2}],constructing:()=>false,condition:()=>100,guestPrice:()=>undefined,rideMaxAge:()=>undefined,
 operationalAvailable:()=>!closed,isDown:()=>closed,setDownReason:(_b,_reason,value)=>{closed=value;},rideHappinessMultiplier:()=>1,
 upgradeEffects:{factor:()=>1,hasCapability:()=>early}};
const ctx=vm.createContext({ParkModel:M,ParkTrack:{resumeTile:()=>null},ParkCoaster:{},ParkConditionMaintenance:{resolveProfile:()=>undefined},ParkUpgradeVisuals:{normalizeAsset:()=>({})},
 ParkVisitorBalance:{decisions:{}},ParkRecreationPolicy:{weighted:pool=>pool[0]},ParkQueuePatience:{balance:{},enter(){},clear(){},tick:()=>false,appeal:()=>1},
 ParkNeeds:{walkingPace:()=>1,events:{rideEnjoyed:{moodBonus:5}},applyEvent:g=>{g.completed=(g.completed||0)+1;}},
 ParkRouteChoice:{routeMap:()=>[]},ParkMovement:{tileCenter:center}});
function load(file,name){vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file});return vm.runInContext(name,ctx);}
const Registry=load('assets/registry.js','ParkAssetRegistry');
const def={id:'fixture_show',cat:'attractions',catalogueGroup:'shows',catalogueOrder:0,w:12,h:10,height:5,cost:100,
 ports:[{role:'entrance',x:1,z:10,dx:0,dz:1},{role:'exit',x:10,z:10,dx:0,dz:1}],
 ride:{motion:'stationary',duration:60,dispatchDelay:30,price:4,appeal:['family'],slots:Array.from({length:80},(_,i)=>({x:i%10-4.5,z:Math.floor(i/10)-3.5,y:.5,heading:Math.PI,accessible:i===0||i===1}))}};
const registered=Registry.create([def]);item=registered.items.fixture_show;M.items.fixture_show=item;
assert.equal(registered.catalogue.attractions.groups.find(g=>g.key==='shows').ids[0],def.id);
assert(Object.isFrozen(item.ride.slots)&&Object.isFrozen(item.ride.slots[0]));
for(const changes of [{slots:[]},{slots:[{x:99,y:0,z:0}]},{slots:[{x:0,y:0,z:0},{x:0,y:0,z:0}]},{duration:0},{dispatchDelay:0},{walkUp:true}]){
 assert.throws(()=>Registry.create([{...def,ride:{...def.ride,...changes}}]),/Invalid stationary ride/);
}
assert.throws(()=>Registry.create([{...def,ports:[def.ports[0],{...def.ports[0],role:'exit'}]}]),/Invalid stationary ride/);
const Motion=load('simulation/rides/motion.js','ParkRideMotion'),Rides=load('simulation/rides/rides.js','ParkRides');
const b={id:def.id,x:5,z:6,rot:0};
for(let rot=0;rot<4;rot++){
 const build={...b,rot},cache=Motion.stationarySeats(build,item.ride,null);
 const f=M.footprint(build.id,build.x,build.z,rot),slot=item.ride.slots[0],a=rot*Math.PI/2;
 assert(Math.abs(cache.poses[0].x-((f.x+f.w/2)*2+slot.x*Math.cos(a)-slot.z*Math.sin(a)))<1e-9);
 assert(Math.abs(cache.poses[0].z-((f.z+f.h/2)*2+slot.x*Math.sin(a)+slot.z*Math.cos(a)))<1e-9);
 assert.equal(cache.poses[0].heading,slot.heading-a);
 assert.equal(cache.free(false),2);assert.equal(cache.free(true),0);
 cache.occupy(0);assert.equal(cache.free(true),1);cache.occupy(1);assert.equal(cache.free(true),-1);
 cache.reset();assert.equal(cache.free(true),0);
 for(let j=2;j<80;j++)cache.occupy(j);
 assert.equal(cache.free(false),-1,'ordinary visitors never use wheelchair spaces');assert.equal(cache.free(true),0);
 cache.reset();
 assert.equal(Motion.stationarySeats(build,item.ride,cache),cache);
 assert.notEqual(Motion.stationarySeats({...build,x:build.x+1},item.ride,cache),cache);
}
const rides=Rides.create(),net={distance:new Int32Array(10000),paths:[]};
rides.sync([b],net);const r=rides.rides.get(M.ownerKey(b)),cache=r.stationarySeats;
let total=0;const pay=n=>{total+=n;},tick=dt=>rides.tick(dt,pay);
function guest(mobility){return {money:100,age:30,mobility,node:r.entryKey,stage:'wandering',walk:0};}
function queue(g){assert(rides.join(g,r,pay));g.queueS=r.lane.length;}
function board(g){queue(g);tick(0);}
tick(100);assert.equal(r.phase,'loading');assert.equal(r.cycles,0);
const first=guest();board(first);assert.equal(first.seat,2);assert.equal(total,4);
const pos=[first.x,first.y,first.z,first.heading];rides.sync([b],net);assert.equal(r.stationarySeats,cache);
tick(20);assert.equal(r.phase,'loading');
const second=guest('wheelchair');board(second);assert.equal(second.seat,0);assert.equal(r.sinceBoarding,0);
early=true;tick(29);assert.equal(r.phase,'loading');tick(1);assert.equal(r.phase,'running');
const waiting=guest();queue(waiting);tick(10);assert.equal(r.riders.length,2);assert.equal(waiting.stage,'queue');
assert.deepEqual([first.x,first.y,first.z,first.heading],pos);
assert.equal(Motion.seat(r,first.seat),cache.poses[first.seat]);
tick(50);assert.equal(first.completed,1);assert.equal(second.completed,1);assert.equal(r.cycles,1);assert.equal(waiting.stage,'riding');
rides.setOpen(r,false);tick(0);assert.equal(waiting.money,100);assert.equal(waiting.completed,undefined);assert.equal(total,8);
rides.setOpen(r,true);tick(0);
const audience=Array.from({length:80},(_,i)=>guest(i<2?'wheelchair':undefined));
for(const g of audience)board(g);
assert.equal(r.phase,'running');assert.equal(r.riders.length,80);assert.equal(new Set(audience.map(g=>g.seat)).size,80);
assert.equal(total,328);rides.setOpen(r,false);tick(60);
assert(audience.every(g=>g.completed===1&&g.stage==='wandering'));assert.equal(r.cycles,2);
assert.equal(total,328);assert.equal(r.stationarySeats.free(false),2);
rides.setOpen(r,true);tick(0);
const broke=guest();queue(broke);broke.money=0;tick(0);assert.equal(broke.completed,undefined);assert.equal(r.riders.length,0);assert.equal(total,328);
// All ordinary chairs occupied: the next ordinary visitor waits, no phantom seat or fare.
const ordinary=Array.from({length:78},()=>guest());for(const g of ordinary)board(g);
const overflow=guest();queue(overflow);tick(0);
assert.equal(r.riders.length,78);assert.equal(overflow.stage,'queue');assert.equal(overflow.money,100);
tick(30);assert.equal(r.phase,'running');assert.equal(r.riders.length,78);
tick(60);assert.equal(overflow.stage,'riding');assert.equal(overflow.seat,2);
rides.setOpen(r,false);tick(0);assert.equal(overflow.money,100);
// A profile without an explicit delay inherits the original 10 seconds.
const defaultItem=Registry.create([{...def,id:'fixture_default',ride:{...def.ride,dispatchDelay:undefined}}]).items.fixture_default;
M.items.fixture_default=defaultItem;
const normal={...b,id:'fixture_default'},defaultRides=Rides.create();
defaultRides.sync([normal],net);const dr=defaultRides.rides.get(M.ownerKey(normal));
const dg={money:100,age:30,node:dr.entryKey,stage:'wandering',walk:0};
assert(defaultRides.join(dg,dr));dg.queueS=dr.lane.length;defaultRides.tick(0,()=>{});
defaultRides.tick(9,()=>{});assert.equal(dr.phase,'loading');
defaultRides.tick(1,()=>{});assert.equal(dr.phase,'running');
// Existing moving profiles still resolve and use fresh motion poses.
M.items.fixture_spinner={...def,ride:{...def.ride,motion:'spinner',spinRate:1}};
const spinner={...b,id:'fixture_spinner'},sr={build:spinner,def:M.items.fixture_spinner.ride,angle:0};
assert.equal(Motion.resolve(spinner).stationary,undefined);
const before=Motion.seat(sr,2);sr.angle=1;const after=Motion.seat(sr,2);
assert.notEqual(before.x,after.x);
console.log('Stationary show lifecycle: validated seats, rotations, cache reuse, empty/partial/full dispatch, timer reset, accessibility, queued running, closure/refunds and repeated cycles.');

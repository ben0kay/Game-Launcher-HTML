'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const C=require('../games/gpt-theme-park/simulation/facilities/carnival.js');
const Coaster=require('../games/gpt-theme-park/assets/tracks/coaster.js');

const id='carnival_water_blaster',point=(x,z)=>({x,z});
const park=M.defaults();
assert.deepEqual(M.catalogue.attractions.groups.find(g=>g.key==='carnival').ids,[id,'carnival_strength_tester']);
assert.equal(M.items.carousel.cat,'rides');
assert.deepEqual(M.buildingTags(id),['Attraction','Carnival Game','Family','Gentle','Competitive']);
assert(M.placePaths(park,'plaza',point(16,37),point(22,37)).ok);
assert(M.placePaths(park,'garden',point(19,38),point(19,39)).ok);
const placement=M.shopPlacement(park,id,point(17,37),0);
const cash=park.cash;
const {build}=M.place(park,id,placement.x,placement.z,placement.rot);
assert(build);
assert.equal(park.cash,cash-1200);
assert.equal(M.shopPaving(park,build,M.occupancy(park)),'plaza');

let seed=0;
const sim=C.create(()=>((seed+=.31)%1));
park.minutes=build.completesAt;M.finishConstruction(park.builds,park.minutes);
const network=V.graph(park.builds);
sim.sync(park.builds,network);
const game=sim.games.get(M.ownerKey(build));
assert(game.ready);
const approach=M.adjacentKeys(game.entry).find(key=>game.route[key]===game.entry);
assert(Number.isInteger(approach));
const customer=(id,node=approach)=>({...V.center(node),id,node,target:null,inside:true,stage:'wandering',pace:2,walk:0,heading:0,scale:1,shirt:'#4679ad',skin:'#e9b887',hair:'#382c30',money:10,mood:60,stamina:100});
const family=Array.from({length:4},(_,i)=>({...customer(i),family:true,groupId:'family'}));
const extra=customer(4);
assert(sim.reserve(family[0],family));
assert.equal(game.waiting.length,4);
assert(family.every(guest=>guest.stage==='headingCarnival'));
assert(!sim.reserve(extra,[extra]));
assert.equal(extra.stage,'wandering');
let paid=0;
const tick=()=>sim.tick(.1,value=>{paid+=value;});
for(const guest of family){
 Object.assign(guest,V.center(game.entry),{node:game.entry,target:null});
 assert(sim.advance(guest));
}
const waitFor=check=>{for(let i=0;i<500&&!check();i++)tick();assert(check());};
waitFor(()=>game.players.length===4);
assert.equal(paid,12);
assert(family.every(guest=>guest.money===7));
assert(family.every(guest=>V.graph(park.builds).distance[guest.node]>=0));
assert(sim.protects(build));
const access=park.builds.find(tile=>M.tileKey(tile)===game.entry&&tile.id==='plaza');
assert(sim.protects(access,V.graph(park.builds.filter(tile=>tile!==access))));
const waiting=[customer(4,game.entry),customer(5),customer(6),customer(7)];
for(const guest of waiting)assert(sim.reserve(guest,[guest]));
assert(!sim.reserve(customer(8),[]));
waitFor(()=>game.time>0);
const dir=path.join(__dirname,'../games/gpt-theme-park');
let uploads=0;
const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,
 getUniformLocation:()=>0,createBuffer:()=>({}),bufferData:(_target,data)=>{assert(data.every(Number.isFinite));uploads++;},
 isContextLost:()=>false},{get:(obj,key)=>obj[key]??(()=>{})});
const canvas={clientWidth:375,clientHeight:800,getContext:()=>gl,addEventListener(){}};
const scene=vm.runInNewContext(require('./helpers/gpt-theme-park-scene.cjs')()+'\nParkScene;',
 {performance:require('node:perf_hooks').performance,document:{getElementById:id=>id==='world'?canvas:{}},window:{devicePixelRatio:1},...require('./helpers/gpt-theme-park-scene.cjs').globals,ParkModel:M,ParkCoaster:Coaster,ParkCarnival:C});
const draw=(guests,carnivals,animate=true,minutes=600)=>scene.draw(false,0,1,park.builds,null,false,1,null,guests,animate,new Map(),null,minutes,[],[],false,carnivals);
const idle=draw([],new Map());
const idleUploads=uploads;
assert.equal(draw([],new Map(),true,1350),idle);
assert.equal(uploads,idleUploads,'lighting changes reuse the idle model');
const playing=draw(family,sim.games);
assert(playing>idle);
assert(playing>draw(family,sim.games,false),'reduced motion omits animated streams');
build.open=false;
tick();
assert.equal(game.waiting.length,0);
assert.equal(game.players.length,4);
assert(game.evacuating);
assert(waiting.slice(1).every(guest=>guest.stage==='wandering'));
waitFor(()=>game.sessions===1);
assert.equal(paid,12,'cancelled reservations stay free');
assert.deepEqual(family.map(guest=>guest.mood).sort(),[68,68,68,75]);
assert(family.every(guest=>guest.stamina===98));
assert(family.every(guest=>guest.carnivalCooldown>0));
waitFor(()=>!game.evacuating);
assert(family.every(guest=>guest.stage==='wandering'));
assert(family.every(guest=>guest.x===V.center(game.entry).x&&guest.z===V.center(game.entry).z));
assert.equal(M.buildingState(build,game),'closed');

build.open=true;
const single=customer(9,game.entry);
assert(sim.reserve(single,[single]));
waitFor(()=>game.players.length===1);
assert.equal(paid,15);
waitFor(()=>game.sessions===2);
waitFor(()=>!sim.protects(build));
waitFor(()=>game.flash===0);
const inbound=customer(10);
assert(sim.reserve(inbound,[inbound]));
waitFor(()=>inbound.stage==='wandering');
assert.equal(game.waiting.length,0);
assert.equal(paid,15,'expired reservations stay free');
assert(!sim.reserve({...customer(11),money:2},[]));
assert(game.build.condition<100);
const beforeService=park.cash;
assert(sim.service(game,park));
assert.equal(park.cash,beforeService-35);
assert.equal(game.build.condition,100);
build.price=7;build.waitLimit=6;
const save=M.normalize(structuredClone(park));
assert.deepEqual(save,park);
const reloaded=C.create();
reloaded.sync(save.builds,V.graph(save.builds));
const savedGame=reloaded.games.get(game.id);
assert.deepEqual([C.price(savedGame),C.limit(savedGame),savedGame.sessions,savedGame.revenue],[7,6,2,15]);
const moved=M.structureMovePlan(park,build,point(26,26),1);
assert(moved.ok,moved.reason);
assert.equal(moved.build.price,7);
assert.equal(moved.build.carnivalSessions,2);

for(let rot=0;rot<4;rot++){
 const rotated={id,x:12,z:12,rot};
 const front=M.frontageTiles(M.shopFront(rotated));
 assert.equal(front.length,4);
 assert.equal(new Set(front.map(M.tileKey)).size,4);
 assert(front.every(tile=>M.inside(tile.x,tile.z)));
}
const gardenOnly=park.builds.map(tile=>tile.id==='plaza'?{...tile,id:'garden'}:tile);
sim.sync(gardenOnly,V.graph(gardenOnly));
assert(!game.ready);
let draws=0,visitorCash=0;
const arriving=V.create({cap:20,random:()=>{draws=(draws+0.217)%1;return draws;},onPayment:amount=>{visitorCash+=amount;}});
const livePark=structuredClone(park);
const booth=livePark.builds.find(tile=>tile.id===id);
delete booth.carnivalSessions;delete booth.carnivalRevenue;
booth.waitLimit=4;
arriving.updateNetwork(livePark.builds);
const live=arriving.carnival.games.get(game.id),front=live.front;
let passedWaitingGuests=false;
for(let i=0;i<1600;i++){
 arriving.tick(.1);
 assert(live.waiting.length<=4);
 assert(live.players.length<=4);
 for(const entry of live.waiting.filter(e=>e.settled)){
  const {x,z}=entry.person;
  assert((x-front.x)*front.dx+(z-front.z)*front.dz<front.edge,'the waiting line stays off the plaza');
  if(arriving.guests.some(guest=>guest.stage==='wandering'&&guest.node===live.entry))passedWaitingGuests=true;
 }
}
assert(live.sessions>=1,'normal visitor routing finds and plays the game');
assert.equal(visitorCash,live.revenue);
assert(passedWaitingGuests,'public paths remain usable while others wait');
console.log('Carnival: reserved capacity, family sessions, payment, stamina, closing, rerouting, access protection, rendering and saves passed.');

const strengthId='carnival_strength_tester',sd=M.items[strengthId];
assert.deepEqual([sd.w,sd.h,sd.carnival.capacity,sd.carnival.scoreTarget],[2,5,1,.82]);
const strengthPark=M.defaults();
assert(M.placePaths(strengthPark,'plaza',point(16,37),point(22,37)).ok);
assert(M.placePaths(strengthPark,'garden',point(19,38),point(19,39)).ok);
const sp=M.shopPlacement(strengthPark,strengthId,point(17,37),0);
const {build:sb}=M.place(strengthPark,strengthId,sp.x,sp.z,sp.rot);
assert(sb);
strengthPark.minutes=sb.completesAt;M.finishConstruction(strengthPark.builds,strengthPark.minutes);
let roll=0,strengthPaid=0;
const strength=C.create(()=>roll);
strength.sync(strengthPark.builds,V.graph(strengthPark.builds));
const sg=strength.games.get(M.ownerKey(sb));assert(sg.ready);
const until=fn=>{for(let i=0;i<600&&!fn();i++)strength.tick(.1,c=>strengthPaid+=c);assert(fn());};
for(const [i,r,won] of [[0,.1,false],[1,.99,true]]){
 roll=0;const g=customer(100+i,sg.entry);
 assert(strength.reserve(g,[g]));roll=r;
 until(()=>sg.players.length===1);assert.equal(g.money,6);
 until(()=>sg.sessions===i+1);
 assert.equal(sg.winner,won?0:-1);assert.equal(sg.resultScore,.25+r*.75);
 assert.equal(g.mood,60+7+(won?7:0));
 until(()=>!sg.flash&&!strength.protects(sb));
}
assert.equal(strengthPaid,8);assert.equal(sb.carnivalRevenue,8);
const geometry=require('../games/gpt-theme-park/assets/models/geometry.js');
const props=require('../games/gpt-theme-park/assets/models/library/props.js');
const signage=require('../games/gpt-theme-park/assets/models/library/signage.js');
const verts=[],geo=geometry.create(()=>verts);
const models=require('../games/gpt-theme-park/assets/models/carnival.js');
const visual=models.create(geo,C,M)[strengthId];visual.build({x:0,z:0});
assert(verts.length>0&&verts.every(Number.isFinite));
for(let i=0;i<verts.length;i+=10)assert(Math.abs(verts[i])<=2&&verts[i+1]>=0&&verts[i+1]<=sd.height+1e-6&&Math.abs(verts[i+2])<=5);
for(let rot=0;rot<4;rot++){
 const front=M.shopFront({id:strengthId,x:12,z:12,rot});
 assert.equal(M.frontageTiles(front).length,2);
 for(const animate of [true,false]){
  for(const time of [.6,1.5,3.6,5]){
   verts.length=0;visual.effect({front,def:sd.carnival,time,players:[{settled:true,rate:.96}],flash:0},animate);
   assert(verts.length>0&&verts.every(Number.isFinite));
   for(let i=0;i<verts.length;i+=10){
    const dx=verts[i]-front.x,dz=verts[i+2]-front.z;
    assert(Math.abs(dx*front.dz-dz*front.dx)<=2&&Math.abs(dx*front.dx+dz*front.dz)<=5&&verts[i+1]>=0&&verts[i+1]<=sd.height+1e-6);
   }
  }
  verts.length=0;visual.effect({front,def:sd.carnival,time:5,players:[],flash:1,resultScore:.94},animate);
  assert(verts.length>0&&verts.every(Number.isFinite));
 }
}
console.log('Strength tester: win/loss, payment, footprint and rotated active/result meshes.');

const motion=visual.motion,hammerVertices=[];
let templates=0,pose;
motion.prepare(make=>{verts.length=0;make();hammerVertices.push(...verts);templates++;return {count:verts.length/10};});
const drawHammer=(_mesh,_a,_b,_c,_d,_e,p)=>{pose=p;};
for(let rot=0;rot<4;rot++){
 const b={id:strengthId,x:12,z:12,rot},front=M.shopFront(b);
 const g={front,def:sd.carnival,time:sd.carnival.seconds*.30,players:[{settled:true,rate:.96}]};
 motion.draw(drawHammer,b,g,0,null,true);
 let min=Infinity,max=-Infinity,xMin=Infinity,xMax=-Infinity,zMin=Infinity,zMax=-Infinity;
 // Local head centre comes from the pad-derived hammer length; transform all hammer vertices.
 const L=Math.hypot(.72+.42,.49+.20-1.18);
 const centre=[pose.x-pose.forward[0]*L,pose.y-pose.forward[1]*L,pose.z-pose.forward[2]*L];
 const pad=C.local(front,0,-.42);
 assert(Math.hypot(centre[0]-pad.x,centre[2]-pad.z)<1e-8);
 assert(Math.abs(centre[1]-.69)<1e-8);
 for(let i=0;i<hammerVertices.length;i+=10){
  const x=pose.x+hammerVertices[i]*pose.side[0]+hammerVertices[i+1]*pose.up[0]+hammerVertices[i+2]*pose.forward[0];
  const y=pose.y+hammerVertices[i]*pose.side[1]+hammerVertices[i+1]*pose.up[1]+hammerVertices[i+2]*pose.forward[1];
  const z=pose.z+hammerVertices[i]*pose.side[2]+hammerVertices[i+1]*pose.up[2]+hammerVertices[i+2]*pose.forward[2];
  min=Math.min(min,y);max=Math.max(max,y);
  const lx=(x-front.x)*front.dz-(z-front.z)*front.dx,lz=(x-front.x)*front.dx+(z-front.z)*front.dz;
  xMin=Math.min(xMin,lx);xMax=Math.max(xMax,lx);zMin=Math.min(zMin,lz);zMax=Math.max(zMax,lz);
 }
 assert(min>=.479&&max<sd.height&&xMin>=-2&&xMax<=2&&zMin>=-5&&zMax<=5);
 const impact=pose;
 motion.draw(drawHammer,b,null,0,null,true);assert.deepEqual(pose,impact);
 g.time=sd.carnival.seconds*.15;motion.draw(drawHammer,b,g,0,null,true);assert(pose.forward[1]<-.9);
 motion.draw(drawHammer,b,g,0,null,false);assert.deepEqual(pose,impact);
}
assert.equal(templates,1,'all strength testers reuse one mallet mesh');
assert.throws(()=>signage.marqueeBulbs(geo,[0,0,0],[1,1,1],{count:65}),/Invalid marquee bulbs/);
console.log('Strength tester: shared hammer pose hits pad for all rotations; cached template and reduced-motion rest.');

// IMP-05D: physical priority and mixed races, on an independent copied park.
{
 const copy=structuredClone(park),race=C.create(()=>.5);
 race.sync(copy.builds,V.graph(copy.builds));
 const g=race.games.get(game.id);g.build.open=true;M.setGuestPrice(g.build,g.def.price);
 const initial=g.sessions,fee=C.price(g);
 let money=50,fees=0;
 const wallet={spend(n){if(money<n)return false;money-=n;return true;}};
 const pay=n=>fees+=n;
 const guestAt=(id,node)=>({...customer(id,node),money:30});
 const inbound=guestAt(100,approach);
 assert(race.reserveAt(inbound,g));
 assert.equal(race.walkUpStatus(g,g.entry,true),null);
 const h=race.startWalkUp(g,g.entry,true,wallet,pay,1);
 assert(h);assert.equal(g.waiting[0].person,inbound);
 assert.equal(race.walkUpStatus(g,g.entry,true),'playing');
 assert(race.leaveWalkUp(g,h));
 assert(race.cancelWaiting(inbound,g));
 const arrived=[101,102,103].map(id=>guestAt(id,g.entry));
 for(const guest of arrived)assert(race.reserveAt(guest,g));
 assert.equal(race.walkUpStatus(g,g.entry,true),null);
 const human=race.startWalkUp(g,g.entry,true,wallet,pay,1);
 assert(human);assert.equal(g.players.length,4);
 assert.equal(new Set(g.players.map(p=>p.slot)).size,4);
 assert.equal(g.waiting.length,0);
 assert(arrived.every(guest=>guest.stage==='carnivalPlay'));
 assert.equal(fees,fee*5);
 for(let i=0;i<500&&g.time===0;i++)race.tick(.1,pay);
 assert(g.time>0);
 assert(race.playWalkUp(g,human,1));
 race.tick(g.def.seconds,pay);
 assert.equal(human.result,'won');assert.equal(g.winner,1);
 assert.equal(g.sessions,initial+1);assert.equal(g.players.length,0);
 for(let i=0;i<500&&(g.exiting.length||g.flash>0);i++)race.tick(.1,pay);
 const full=[104,105,106,107].map(id=>guestAt(id,g.entry));
 for(const guest of full)assert(race.reserveAt(guest,g));
 assert.equal(race.walkUpStatus(g,g.entry,true),'waiting');
 assert.equal(race.startWalkUp(g,g.entry,true,wallet,pay,1),null);
 assert.equal(fees,fee*5);
}
{
 const copy=structuredClone(park),race=C.create(()=>.5);
 race.sync(copy.builds,V.graph(copy.builds));
 const g=race.games.get(game.id);g.build.open=true;M.setGuestPrice(g.build,g.def.price);
 const initial=g.sessions,a={...customer(120,g.entry),money:30};
 assert(race.reserveAt(a,g));
 let paid=0;const pay=n=>paid+=n,wallet={spend:()=>true};
 const h=race.startWalkUp(g,g.entry,true,wallet,pay,1);
 assert(h);assert.equal(g.players.length,2);
 assert(race.leaveWalkUp(g,h));assert.equal(g.players.length,1);
 assert.equal(g.players[0].person,a);
 for(let i=0;i<500&&g.sessions===initial;i++)race.tick(.1,pay);
 assert.equal(g.sessions,initial+1);assert.equal(paid,C.price(g)*2);
}
{
 const copy=structuredClone(strengthPark),sim=C.create(()=>.5);
 sim.sync(copy.builds,V.graph(copy.builds));
 const g=sim.games.get(M.ownerKey(sb));g.build.open=true;M.setGuestPrice(g.build,g.def.price);
 const from=M.adjacentKeys(g.entry).find(k=>g.route[k]===g.entry);
 const npc={...customer(140,from),money:30};
 assert(sim.reserveAt(npc,g));assert.equal(sim.walkUpStatus(g,g.entry,true),null);
 let charged=0;
 const h=sim.startWalkUp(g,g.entry,true,{spend:()=>true},n=>charged+=n,0,true);
 assert(h);assert.equal(g.waiting[0].person,npc);
 assert(sim.leaveWalkUp(g,h));assert(sim.cancelWaiting(npc,g));
 const arrived={...customer(141,g.entry),money:30};
 assert(sim.reserveAt(arrived,g));assert.equal(sim.walkUpStatus(g,g.entry,true),'waiting');
 assert.equal(sim.startWalkUp(g,g.entry,true,{spend:()=>true},n=>charged+=n,0,true),null);
 assert.equal(charged,C.price(g));
}
console.log('IMP-05D: travelling reservations, arrived priority, mixed rounds, cancellation and strength capacity passed.');

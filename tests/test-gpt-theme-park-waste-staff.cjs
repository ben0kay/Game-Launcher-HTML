'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js'),V=require(root+'simulation/visitors/visitors.js'),Staff=require(root+'simulation/staff/staff.js');
const State=require(root+'simulation/waste/facility-state.js');
const Local=require(root+'simulation/staff/local-jobs.js');
const WasteService=require(root+'simulation/staff/waste-service.js');
const park=M.defaults(),tile=(x,z)=>M.tileKey({x,z}),at=(id,x,z)=>({id,x,z,rot:0});
const bin={...at('bin',20,35),wasteFill:100},receiver=at('recycling_centre',20,16),toilet=at('restroom',16,32);
park.builds=[bin,receiver,toilet,...Array.from({length:16},(_,i)=>at('plaza',19,39-i)),
 at('plaza',20,30),at('plaza',18,34),at('plaza',17,34)];
park.staff=[{id:'janitor_noah'},{id:'janitor_amina'}];
const visitors=V.create({park}),crew=Staff.create(park,()=>.5,{groundMess:()=>visitors.groundMess,wasteFacilities:()=>visitors});
function sync(){visitors.updateNetwork(park.builds);crew.sync(park.builds,visitors.network);}
sync();
const [near,other]=crew.workers;
function place(worker,x,z){const node=tile(x,z);Object.assign(worker,V.center(node),{node,target:null,hidden:false});}
place(near,19,35);place(other,19,39);other.hidden=true;
function until(check,limit=360){
 for(let i=0;i<limit&&!check();i++){park.minutes+=.1;crew.tick(.1);}
 assert(check(),'expected waste-service transition');
}
const ground=visitors.groundMess.place('litter',tile(19,36));
assert(ground);
until(()=>!!near.job);
assert.equal(near.job.provider.id,'ground-cleaning','ground rubbish takes priority over even a full bin');
until(()=>near.job?.phase==='work');
const activeGround=near.job;
for(let i=0;i<33;i++)State.recordUse(toilet,M.items.restroom.sanitation);
const protectedSite=visitors.shops.shops.get(M.ownerKey(toilet));visitors.shops.toiletRequests.add(protectedSite);
// Keep the second worker hidden: the active ground job must complete, not restart.
for(let i=0;i<8;i++){park.minutes+=.1;crew.tick(.1);assert.equal(near.job,activeGround,'active cleaning cannot be preempted');}
until(()=>!visitors.groundMess.at(ground.tile));
until(()=>near.job?.provider.id==='requested-toilet');
until(()=>!toilet.sanitationClosed);
// Reposition at a non-bin-access path to exercise approach-only interruption below.
place(near,19,36);
until(()=>!!near.job);
assert.equal(near.job.provider.id,'bin-emptying');
const startedBin=near.job;assert.equal(startedBin.phase,'approach');
let pings=0;
const found=new Set([tile(19,35),tile(19,36)]);
const local=Local.create([{id:'memory-fixture',roleIds:['janitor'],priority:1,localKey:key=>key,
 localAt(key){pings++;return found.has(key)?[key]:null;},valid:key=>found.has(key),
 target:key=>({key,entry:key})}]);
const observer={id:'memory-test',roleId:'janitor',node:tile(19,35),target:null};
local.tick(0);local.discover(observer,visitors.network,()=>false);
local.tick(3);assert.equal(local.discover(observer,visitors.network,()=>false)?.target.entry,tile(19,35));
found.delete(tile(19,35));const before=pings;
local.rescan(observer);
assert.equal(local.discover(observer,visitors.network,()=>false)?.target.entry,tile(19,36));
assert.equal(pings,before,'remembered routing does not query discovery providers again');
// A burst of remembered work shares the observation budget.
const observers=['memory-a','memory-b','memory-c'].map(id=>({id,roleId:'janitor',node:tile(19,35),target:null}));
local.tick(0);for(const w of observers)local.discover(w,visitors.network,()=>false);
local.tick(3);assert.equal(observers.filter(w=>local.discover(w,visitors.network,()=>false)).length,2);
local.tick(.1);assert.equal(observers.filter(w=>local.discover(w,visitors.network,()=>false)).length,1);
for(const w of observers)local.rescan(w);
const burstPings=pings;local.tick(0);
assert.equal(observers.filter(w=>local.discover(w,visitors.network,()=>false)).length,2);
assert.equal(pings,burstPings,'remembered work does not repeat discovery');
local.tick(.1);assert.equal(observers.filter(w=>local.discover(w,visitors.network,()=>false)).length,1);
assert.equal(pings,burstPings);

// Threshold crossing uses the same state transition as a completed toilet visit.
for(let i=0;i<33;i++)State.recordUse(toilet,M.items.restroom.sanitation);
assert(!M.operationalAvailable(toilet));
const toiletSite=visitors.shops.shops.get(M.ownerKey(toilet));
visitors.shops.toiletRequests.add(toiletSite);
const service=WasteService.create(M,park,()=>visitors);service.sync(park.builds,visitors.network);
const request=service.toiletRequest(toiletSite,near.target??near.node);assert(request?.target.safe());
const priorAccess=toiletSite.access;toiletSite.access={...priorAccess,entry:tile(19,35)};
assert.notEqual(toiletSite.access.entry,priorAccess.entry);
assert(!request.target.safe(),'a changed frontage cannot clean from the old access node');
toiletSite.access=priorAccess;
until(()=>near.job?.provider.id==='requested-toilet');
assert.notEqual(near.job,startedBin);
assert.equal(bin.wasteFill,100,'approach-only preemption does not empty the bin');
M.setDownReason(toilet,'manual',true);
until(()=>!toilet.sanitationClosed);
assert.equal(toilet.toiletCleanliness,undefined,'five-star cleaning restores 100%');
assert.deepEqual(M.downReasons(toilet),['manual']);

until(()=>park.wasteLoads?.length);
assert.equal(bin.wasteFill,undefined);
assert.equal([...visitors.bins.visualChunks()].length,0);
const saved=M.normalize(park);
assert.equal(saved?.wasteLoads?.[0]?.amount,100);
assert.equal(saved.wasteLoads[0].owner,near.record.id);
const funds=park.cash;park.cash=0;crew.tick(.1);
assert.equal(park.wasteLoads[0].amount,100);assert(!receiver.wasteReceived);
park.cash=funds;
until(()=>near.job?.provider.id==='waste-delivery');
near.stamina=0;
place(other,19,34);
for(let i=0;i<33;i++)State.recordUse(toilet,M.items.restroom.sanitation);
visitors.shops.toiletRequests.add(toiletSite);
until(()=>other.job?.provider.id==='requested-toilet');
assert(park.wasteLoads?.length||receiver.wasteReceived===100);
until(()=>receiver.wasteReceived===100);
assert(!park.wasteLoads);
for(let i=0;i<30;i++)crew.tick(.1);
assert.equal(receiver.wasteReceived,100);
const binSite=visitors.bins.siteFor(bin);
assert.equal(visitors.bins.tryDeposit(binSite,tile(19,35),100),'accepted');
until(()=>park.wasteLoads?.length,600);
const load=park.wasteLoads[0],carrier=crew.workers.find(w=>w.record.id===load.owner);
assert(crew.dismiss(carrier));
assert.equal(load.owner,null);
assert.equal(M.normalize(park).wasteLoads[0].id,load.id);
until(()=>receiver.wasteReceived===200,800);
assert(!park.wasteLoads);
console.log('Remembered ground-first work, protected active cleaning, approach-only toilet preemption, atomic pickup, marker invalidation, saved loads and nearest eligible toilet dispatch passed.');

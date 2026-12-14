'use strict';

const assert=require('node:assert/strict');
const dir='../games/gpt-theme-park/';
const M=require(dir+'model.js');
const V=require(dir+'simulation/visitors/visitors.js');
const Registry=require(dir+'assets/registry.js');
const Definitions=require(dir+'assets/configuration.js');

const legacy={id:'restaurant'};
assert.equal(M.configuration.describe(legacy,M.configuration.schema(legacy)[1]).requested,22.5);
assert.equal(M.configuration.request(legacy,'visitCapacity',0).ok,false);
assert(!Object.hasOwn(legacy,'visitCapacity'));
assert(M.configuration.request(legacy,'visitCapacity',35).ok);
assert.equal(legacy.visitCapacity,35);
assert(M.configuration.request(legacy,'visitCapacity',35).unchanged);
assert(M.configuration.request(legacy,'visitCapacity',undefined).ok);
assert(!Object.hasOwn(legacy,'visitCapacity'));
assert(M.configuration.request(legacy,'visitSeconds',22.5).ok);
assert.equal(legacy.visitSeconds,22.5);
assert(M.configuration.request(legacy,'visitSeconds',undefined).ok);
assert(!Object.hasOwn(legacy,'visitSeconds'));

const item=M.items.carousel;
const config=Definitions.create([
 {id:'idleMode',label:'Idle mode',control:'dropdown',default:'a',choices:[{value:'a',label:'A'},{value:'b',label:'B'}],
  policy:'idle-only',applies:i=>!!i.ride},
 {id:'drainMode',label:'Drain mode',control:'toggle',default:false,policy:'close-drain-apply',applies:i=>!!i.ride}
]);
assert.throws(()=>Registry.create([{...M.items.tree,settings:['idleMode']}],config),/Unsupported setting/);
M.items.carousel=Registry.create([{...item,settings:['idleMode','drainMode']}],config).items.carousel;
const park=M.defaults(),point=(x,z)=>({x,z});
const b=M.place(park,'carousel',14,24).build;
assert(M.placeQueue(park,point(14,28),point(14,32)).ok);
assert(M.placeQueue(park,point(14,32),point(18,32)).ok);
assert(M.placePaths(park,'plaza',point(19,32),point(19,39)).ok);
assert(M.placePaths(park,'plaza',point(17,28),point(19,28)).ok);
assert(M.placePaths(park,'plaza',point(19,29),point(19,31)).ok);
park.minutes=b.completesAt;
M.finishConstruction(park.builds,park.minutes);

let payment=0;
const V1=V.create({random:()=>.4,cap:1,onPayment:amount=>payment+=amount});
V1.updateNetwork(park.builds);
const api=M.configuration,r=V1.rides.rides.get(M.ownerKey(b));
const request=(id,value)=>api.request(b,id,value,V1.configuration);
const rider=()=>({pace:2,walk:0,money:45,mood:70,elapsed:0,seat:0,stage:'riding',rideFare:5});
assert(r.ready);
assert(request('idleMode','b').ok);
r.riders.push(rider());
assert(!request('idleMode','a').ok);
assert(!request('drainMode','bad').ok);
assert(!M.isDown(b));
assert(request('drainMode',true).pending);
assert(M.isDown(b));
assert.equal(b.open,undefined);
assert(!V1.rides.join(rider(),r));
assert(api.cancel(b,'drainMode'));
assert(V1.rides.open(r));
assert(request('drainMode',true).pending);
const copy=M.normalize(JSON.parse(JSON.stringify(park)));
const restored=copy.builds.find(build=>build.id==='carousel');
assert.deepEqual(restored.configuration,{idleMode:'b'});
assert.deepEqual(restored.pendingConfiguration,{id:'drainMode',value:true});
const V2=V.create({random:()=>.4,cap:1});
V2.updateNetwork(copy.builds);
V2.tick(.1);
assert.equal(restored.configuration.drainMode,true);
assert(!M.isDown(restored));

b.hazard=true;
V1.tick(.1);
assert.equal(payment,-5,'Undispatched riders get the existing refund');
assert.equal(b.configuration.drainMode,undefined);
assert(M.isDown(b)&&b.pendingConfiguration);
delete b.hazard;
V1.setRideOpen(r,false);
V1.tick(.1);
assert.equal(b.configuration.drainMode,true);
assert.deepEqual(M.downReasons(b),['manual']);

V1.setRideOpen(r,true);
const dispatched=rider();
r.riders.push(dispatched);r.phase='running';r.time=r.duration-.15;
assert(request('drainMode',undefined).pending);
V1.tick(.1);
assert.equal(r.riders[0],dispatched);
assert.equal(b.configuration.drainMode,true);
V1.tick(.1);
assert.equal(dispatched.ridesTaken,1);
assert.equal(b.configuration.drainMode,undefined);
assert(!M.isDown(b));
assert.equal(payment,-5);

const move=M.structureMovePlan(park,b,point(24,24));
assert(move.ok,move.reason);
assert.deepEqual(move.build.configuration,{idleMode:'b'});
assert.notEqual(move.build.configuration,b.configuration);
b.configuration={idleMode:[],drainMode:'yes',unknown:17};
b.pendingConfiguration={id:'drainMode',value:1};
const cleaned=M.normalize(park).builds.find(build=>build.id==='carousel');
assert.equal(cleaned.configuration,undefined);
assert.equal(cleaned.pendingConfiguration,undefined);
console.log('CORE-16 descriptors, validation, independent configuration, safe drain, refunds, persistence and relocation passed.');

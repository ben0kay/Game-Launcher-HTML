'use strict';

const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const V=require(root+'simulation/visitors/visitors.js');
const R=require(root+'simulation/rides/rides.js');
const S=require(root+'simulation/facilities/shops.js');
const C=require(root+'simulation/facilities/carnival.js');
const F=require(root+'simulation/facilities/facilities.js');

const at=(id,x,z)=>({id,x,z,rot:0});
const paths=[at('plaza',19,39),at('plaza',19,38)];
for(let x=10;x<=30;x++)paths.push(at('plaza',x,37));
const ride=at('mini_roundabout',17,34);
const shop=at('restroom',11,35);
const booth=at('carnival_water_blaster',25,34);
const bench=at('bench',21,36);
const builds=[...paths,ride,shop,booth,bench];
const rides=R.create(),shops=S.create(()=>.5);
let staff=0;
const carnival=C.create(()=>.5,()=>staff);
const registry=F.create(rides,shops,carnival);
const sync=(layout=builds)=>registry.sync(layout,V.graph(layout));
const descriptor=build=>registry.get(M.ownerKey(build));
const availability=(build,expected,state)=>{
 const row=descriptor(build);
 assert.equal(row.available,expected,build.id);
 assert.equal(row.operational.available,expected,build.id);
 assert.equal(row.operational.state,state,build.id);
};

sync();
for(const b of [ride,shop,booth,bench]){
 availability(b,true,'active');
 for(const [field,value,state] of [
  ['open',false,'closed'],['breakdown',true,'broken'],['hazard',true,'hazard'],['upgradeWork',{},'retrofit']
 ]){
  b[field]=value;
  availability(b,false,state);
  delete b[field];
 }
}
for(const b of [shop,booth]){
 b.completesAt=10;
 sync();
 availability(b,false,'construction');
 delete b.completesAt;
}
sync([ride,shop,booth,bench]);
for(const b of [ride,shop,booth,bench])availability(b,false,'setup');
sync();

const game=carnival.games.get(M.ownerKey(booth));
game.def={...game.def,staffRequired:1};
availability(booth,false,'active');
staff=1;
availability(booth,true,'active');
booth.condition=0;
availability(booth,false,'broken');
assert.equal(M.hasBreakdown(booth),true);
assert.equal(M.operationalAvailable(booth),false);
delete booth.condition;

const operation=rides.rides.get(M.ownerKey(ride));
operation.riders.push({});
ride.open=false;
availability(ride,false,'closing');
operation.riders.length=0;
operation.evacuating=true;
delete ride.open;
availability(ride,false,'closing');
operation.evacuating=false;
availability(ride,true,'active');

// Admitted indoor guests retain their exit and complete the quoted service
// after closure. Admission checks cannot be reused as a service/exit gate.
shop.price=3;
shop.visitSeconds=1;
const entry=descriptor(shop).entry;
const guest={...V.center(entry),node:entry,target:null,stage:'wandering',
 pace:2,walk:0,stamina:100,money:10,toilet:90,mood:80,elapsed:0};
assert(registry.admit(M.ownerKey(shop),guest));
shop.hazard=true;
availability(shop,false,'hazard');
assert(registry.protects(shop));
let paid=0;
for(let i=0;i<150;i++)shops.tick(.1,fee=>paid+=fee);
assert.equal(paid,3);
assert.equal(guest.money,7);
assert.equal(guest.toilet,0);
assert.equal(guest.node,entry);
assert.equal(guest.stage,'wandering');

console.log('CORE-13C/D: live provider availability, staffing, closure precedence and occupied shop payment/egress passed.');

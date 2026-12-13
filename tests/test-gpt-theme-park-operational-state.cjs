'use strict';
const assert=require('node:assert/strict');
const Operational=require('../games/gpt-theme-park/simulation/facilities/operational-state.js');
const Registry=require('../games/gpt-theme-park/simulation/facilities/registry.js');
function run(O=Operational,R=Registry){
 const constructing=b=>!!b?.completesAt;
 const implicitBreakdown=b=>b.id==='carnival'&&b.condition<40;
 const {isDown,downReasons,buildingState,resolve}=O.create({constructing,implicitBreakdown});
 let cases=0;
 for(const id of ['ride','shop','carnival','amenity','staff','synthetic'])
 for(let mask=0;mask<64;mask++){
  const b={id,open:!(mask&1),breakdown:!!(mask&2),hazard:!!(mask&4),condition:mask&8?30:100};
  if(mask&16)b.upgradeWork={id:'test'};
  if(mask&32)b.completesAt=10;
  const broken=b.breakdown||implicitBreakdown(b),reasons=[...(!b.open?['manual']:[]),...(broken?['breakdown']:[]),...(b.hazard?['hazard']:[]),...(b.upgradeWork?['retrofit']:[])];
  assert.deepEqual(downReasons(b),reasons);
  assert.equal(isDown(b),!!reasons.length);
  for(const ready of [true,false])for(const evacuating of [true,false])for(const occupied of [true,false]){
   const op={ready,evacuating,queue:occupied?[1]:[],riders:[]};
   const closing=evacuating||!!(reasons.length&&occupied);
   const expected=closing?'closing':broken?'broken':b.hazard?'hazard':b.upgradeWork?'retrofit':!b.open?'closed':constructing(b)?'construction':!ready?'setup':'active';
   assert.equal(buildingState(b,op),expected);
   const actual=resolve(b,{...op,connected:true,exitAllowed:occupied,ongoingAllowed:occupied});
   assert.equal(actual.state,expected);assert.equal(actual.available,expected==='active');
   assert.equal(actual.exitAllowed,occupied);assert.equal(actual.ongoingAllowed,occupied);
   cases++;
  }
 }
 assert.equal(isDown(null),false);assert.deepEqual(downReasons(null),[]);
 assert.equal(resolve({id:'shop'},{connected:false}).available,false);
 assert(resolve({id:'shop'},{connected:false}).blockers.includes('access'));
 assert.equal(resolve({id:'shop'}).connected,null);assert.equal(resolve({id:'shop'}).exitAllowed,null);
 assert.equal(resolve({id:'shop'},{checks:{staffed:false}}).available,false);
 assert(resolve({id:'shop'},{checks:{staffed:false}}).blockers.includes('check:staffed'));
 assert.throws(()=>resolve({id:'shop'},{checks:{staffed:'yes'}}),/boolean/);
 assert.equal(buildingState({id:'ride'},{broken:true,ready:true}),'broken');
 assert.equal(buildingState({id:'ride'},{}),'setup');
 // Read-only descriptor hook, live flags, audience, busy and legacy callbacks.
 const build={id:'synthetic'},record={build},site={id:'one',build,available:true,busy:false,eligible:()=>true};
 let calls=0,admitted=0,cancelled=0,protectedCount=0,allowed=true,connected=true;
 const registry=R.create({resolveOperational:resolve,eligible:()=>allowed});
 const provider={id:'test',find:id=>id===site.id?record:null,records:()=>[record],describe:()=>site,
  operational:()=>{calls++;return {connected,ready:true,exitAllowed:true}},
  sync(){},admit(){admitted++;return true},cancel(){cancelled++;return true},protects(){protectedCount++;return true}};
 registry.register(provider);
 assert.equal(registry.get('one').operational.available,true);
 site.busy=true;assert.equal(registry.get('one').state,'busy');
 build.open=false;assert.equal(registry.get('one').operational.state,'closed');assert.equal(registry.get('one').available,true);
 assert.equal(registry.get('one').operational.exitAllowed,true);
 build.open=true;connected=false;assert.equal(registry.get('one').operational.available,false);
 site.available=false;assert.equal(registry.get('one').state,'unavailable');
 const before=calls;
 assert(registry.admit('one',{}));assert(registry.cancel('one',{}));assert(registry.protects(build));
 assert.equal(calls,before);assert.equal(admitted,1);assert.equal(cancelled,1);assert.equal(protectedCount,1);
 allowed=false;assert.equal(registry.get('one').operational.available,false);assert(!registry.admit('one',{}));
 assert.throws(()=>registry.register({...provider,id:'bad',operational:true}),/invalid operational/);
 const legacy=R.create();legacy.register({...provider,id:'legacy',operational:undefined});
 assert(!Object.hasOwn(legacy.get('one'),'operational'));
 return cases;
}
module.exports={run};
if(require.main===module){
 const M=require('../games/gpt-theme-park/model.js');
 for(const id of ['coaster','restroom','carnival_water_blaster','bench','staff_lounge']){
  const b={id,condition:100};assert.equal(M.operationalState(b,{connected:true}).available,true);
  assert.equal(M.buildingState(b),'active');
  b.open=false;assert.equal(M.operationalState(b,{connected:true}).available,false);
  assert.equal(M.buildingState(b),'closed');assert.deepEqual(M.downReasons(b),['manual']);
 }
 console.log('CORE-13A/B: '+run()+' legacy state combinations, independent egress, specialist checks, optional registry hooks and model facade passed.');
}

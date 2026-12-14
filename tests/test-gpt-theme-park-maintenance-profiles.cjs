'use strict';

const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const path=require('node:path');
const root=process.argv[2]?path.resolve(process.argv[2],'games/gpt-theme-park'):path.resolve(__dirname,'../games/gpt-theme-park');
const M=require(path.join(root,'model.js'));

function trace(){
 const builds=Object.keys(M.items).filter(id=>M.maintainable({id}))
  .map((id,x)=>({id,x,z:0,rot:0}));
 const state=M.defaults(),snapshots=[];
 let seed=9147,draws=0;
 const random=()=>{draws++;return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296};
 for(let step=0;step<18;step++){
  const operations=new Map();
  for(const b of builds){
   b.condition=[100,40,25,24,2,0][step%6];
   if(step%3===0){delete b.breakdown;delete b.wearMultiplier;}
   b.open=step%4!==0;
   b.durabilityBonus=step-9;
   b.resistanceBonus=9-step;
   const ride=M.items[b.id].ride;
   if(ride&&step%3!==0)operations.set(M.ownerKey(b),{def:ride,phase:step%2?'running':'loading',riders:Array(step%5)});
  }
  M.tickWear(builds,37,random,step%3===0?null:operations);
  snapshots.push(builds.map(b=>[b.id,b.condition,b.wearMultiplier,M.downReasons(b),M.repairCost(b)]),draws);
  if(step%4===0)snapshots.push(builds.map(b=>[M.repairBuilding(b,state),state.cash]));
 }
 return createHash('sha256').update(JSON.stringify(snapshots)).digest('hex');
}
if(process.argv[2]){console.log(trace());process.exit(0);}
// OPS-04A intentionally changes the full catalogue RNG stream. Preserve deterministic trace coverage; the explicit curve, legacy and wear assertions below check the changed behavior independently.
assert.equal(trace(),'4d09b52f88f53ba1cb6dcf5e91eb717ac4c1d582829d4ad40caa969c07372215');

const Registry=require(path.join(root,'assets/registry.js'));
const Maintenance=require(path.join(root,'simulation/maintenance/condition.js'));
const definition={id:'test_motor',cat:'scenery',w:1,h:1,height:1,cost:150,capabilities:{maintenance:'condition'},
 maintenanceProfile:{profile:'mechanical',threshold:30,fixedRepairCost:17,closeBelowThreshold:true}};
const {items}=Registry.create([definition]);
const motor={id:definition.id,condition:30};
let paid=0,draws=0;
const engine=Maintenance.create({items,constructing:()=>false,condition:b=>b.condition,durability:()=>50,resistance:()=>50,
 isDown:b=>engine.implicitBreakdown(b),setDownReason:(b,reason,value)=>{b[reason]=value},
 upgradeEffects:{factor:()=>1},recordPaidRepair:(_state,cost)=>paid+=cost});
assert(!engine.implicitBreakdown(motor),'threshold equality does not force closure');
engine.tickWear([motor],60,()=>{draws++;return .5;});
assert.equal(draws,2);
assert(engine.implicitBreakdown(motor));
const state={cash:30};
assert(engine.repairBuilding(motor,state));
assert.deepEqual([motor.condition,state.cash,paid],[100,13,17]);
for(const input of [{profile:'unknown'},{profile:'mechanical',threshold:0},{profile:'ordinary',fixedRepairCost:-1},
 {profile:'ordinary',closeBelowThreshold:true},{profile:'ordinary',extra:true},null]){
 assert.throws(()=>Registry.create([{...definition,maintenanceProfile:input}]),/Invalid maintenance profile/);
}
assert.throws(()=>Registry.create([{...definition,capabilities:{}}]),/Invalid maintenance profile/);
console.log('CORE-14: seeded deterministic wear, closure and repair trace, plus synthetic legacy profile validation passed.');

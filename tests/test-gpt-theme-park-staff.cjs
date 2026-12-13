'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model.js');
const V=require('../games/gpt-theme-park/simulation/visitors/visitors.js');
const Staff=require('../games/gpt-theme-park/simulation/staff/staff.js');
const point=(x,z)=>({x,z});
const key=(x,z)=>M.tileKey(point(x,z));
const park={...M.defaults(),speed:0};
const crew=Staff.create(park,()=>.6);
assert.equal(crew.workers.length,0);
assert(M.catalogue.facilities.ids.includes('recruitment'));
const centre=M.place(park,'recruitment',16,34).build;
assert(centre&&M.constructing(centre),'centre uses staged construction');
assert.deepEqual(M.footprint(centre.id,centre.x,centre.z,centre.rot),{x:16,z:34,w:5,h:3});
assert.deepEqual(M.normalize(structuredClone(park)),park,'in-progress office saves');
park.minutes+=12;M.finishConstruction(park.builds,park.minutes);
assert(M.placePaths(park,'plaza',point(16,37),point(22,37)).ok);
assert(M.placePaths(park,'plaza',point(26,37),point(27,37)).ok);
const sync=()=>crew.sync(park.builds,V.graph(park.builds));
sync();
const before=park.cash;
assert(!crew.hire({...centre},'maya').ok);
const result=crew.hire(centre,'maya');
assert(result.ok);
const worker=result.worker;
assert.equal(park.cash,before-M.staffCandidates.maya.cost);
assert(!crew.hire(centre,'maya').ok);
assert.equal(worker.node,null);
assert.equal(worker.target,key(18,37));
assert(worker.z<V.center(worker.target).z,'spawns at the entrance, before reaching pavement');
assert(!crew.setPatrol(worker,[key(16,37),key(26,37)]));
assert(!crew.setPatrol(worker,[key(16,37),key(16,37)]));
assert(crew.setPatrol(worker,[key(17,37),key(21,37)]));
const seen=[];
for(let i=0;i<250;i++){
 crew.tick(.1);
 if(worker.node===key(17,37)||worker.node===key(21,37)){
  if(seen.at(-1)!==worker.node)seen.push(worker.node);
 }
}
assert.deepEqual(seen.slice(0,3),[key(17,37),key(21,37),key(17,37)]);
assert(worker.hunger>M.staffCandidates.maya.hunger);
assert(worker.stamina<100,'walking uses stamina');
const saved=M.normalize(structuredClone(park));
assert.deepEqual(saved,park);
const restored=Staff.create(saved);
restored.sync(saved.builds,V.graph(saved.builds));
assert(restored.workers[0].routes);
assert.equal(restored.workers[0].hunger,worker.hunger);
const divider=park.builds.find(b=>b.x===19&&b.z===37);
park.builds=park.builds.filter(b=>b!==divider);
sync();
assert.equal(worker.routes,null);
park.builds.push(divider);sync();
assert(worker.routes);
park.cash=1;
assert(!crew.hire(centre,'lucas').ok);
assert.equal(park.cash,1);
console.log('Mechanic hiring, entrance spawn, connected patrols, shared needs, route recovery and saves passed.');

const restPark=M.defaults();
const office=M.place(restPark,'recruitment',16,34).build;
restPark.minutes+=12;M.finishConstruction(restPark.builds,restPark.minutes);
const lounge=M.place(restPark,'staff_lounge',21,34).build;
assert(lounge);restPark.minutes=lounge.completesAt;M.finishConstruction(restPark.builds,restPark.minutes);
assert(M.placePaths(restPark,'plaza',point(16,37),point(23,37)).ok);
assert.deepEqual(M.buildingTags('staff_lounge'),['Staff','Staff only','Rest','Seating']);
const restingCrew=Staff.create(restPark,()=>.5);
const restNet=V.graph(restPark.builds);
restingCrew.sync(restPark.builds,restNet);
assert.equal(restingCrew.loungeInfo(lounge).capacity,10);
const first=restingCrew.hire(office,'maya').worker;
const second=restingCrew.hire(office,'lucas').worker;
const front=key(23,37);
for(const mechanic of [first,second]){
 Object.assign(mechanic,V.center(front),{node:front,target:null,stamina:25,mood:75});
 assert(restingCrew.setPatrol(mechanic,[key(20,37),key(23,37)]));
}
// Use a single-seat fixture to verify the approach reservation prevents overbooking.
const def=M.items.staff_lounge.staffRest;
def.capacity=1;
try{
 restingCrew.sync(restPark.builds,restNet);
 restingCrew.tick(.1);
 assert(first.rest?.build===lounge);
 assert.equal(second.rest,undefined);
 for(let i=0;i<40&&first.stage!=='staffResting';i++)restingCrew.tick(.1);
 assert.equal(first.stage,'staffResting');
 assert.deepEqual(restingCrew.loungeInfo(lounge).occupants,[first]);
 assert(restingCrew.protects(lounge));
 assert(restingCrew.protects(restPark.builds.find(b=>M.tileKey(b)===front)));
 const stamina=first.stamina;
 for(let i=0;i<20;i++)restingCrew.tick(.1);
 assert(first.stamina>stamina);
 const mood=first.mood,unused=first.stamina;
 assert(restingCrew.eject(first));
 assert(!restingCrew.eject(first));
 assert.equal(first.stamina,unused);
 assert(first.mood<mood);
 assert(Staff.walkingPace(first)<first.pace);
 for(const stamina of [0,10,25,50,75,100])assert(Math.abs(Staff.walkingPace({pace:2,stamina})-2*(.55+.45*stamina/100))<1e-10,'staff pace remains unchanged');
 for(let i=0;i<50&&first.rest;i++)restingCrew.tick(.1);
 assert.equal(first.rest,null);
 assert(first.routes);
 assert.deepEqual(first.record.patrol,[key(20,37),key(23,37)]);
 for(let i=0;i<60&&!second.rest;i++)restingCrew.tick(.1);
 assert(second.rest);
 let recovered=false;
 for(let i=0;i<450;i++){
  restingCrew.tick(.1);
  if(second.stamina===100){recovered=true;break;}
 }
 assert(recovered);
 for(let i=0;i<50&&second.rest;i++)restingCrew.tick(.1);
 assert.equal(second.rest,null,'fully rested staff go back out automatically');
 assert.deepEqual(M.normalize(structuredClone(restPark)),restPark,'stamina saves and reloads');
}finally{def.capacity=10;}
console.log('Staff Lounge capacity, reserved entry, recovery, early return, reduced pace and saved stamina passed.');

const oldPark=M.defaults();
oldPark.staff=[{id:'sam',home:'',energy:42}];
const migratedStamina=M.normalize(oldPark);
assert.equal(migratedStamina.staff[0].stamina,42);
assert(!Object.hasOwn(migratedStamina.staff[0],'energy'));
assert.equal(Staff.create(migratedStamina).workers[0].stamina,42);

// Older saves keep the original 2x2 building and adjacent path.
const old={...M.defaults(),builds:[{id:'recruitment',x:16,z:35,rot:0},{id:'plaza',x:16,z:37,rot:0}],staff:[{id:'maya',home:'16:35'}]};
const migrated=M.normalize(old);
assert(migrated);assert.equal(migrated.builds[0].id,'recruitment_legacy');
assert.equal(M.footprint('recruitment_legacy',16,35).w,2);
assert.deepEqual(M.normalize(structuredClone(migrated)),migrated);
const legacyCrew=Staff.create(migrated);legacyCrew.sync(migrated.builds,V.graph(migrated.builds));
assert.equal(legacyCrew.workers[0].target,key(16,37));
assert(legacyCrew.hire(migrated.builds[0],'lucas').ok);
const upgrade=M.structureMovePlan(migrated,migrated.builds[0],point(10,15));
assert(upgrade.ok,upgrade.reason);assert.equal(upgrade.build.id,'recruitment');assert.equal(upgrade.f.w,5);assert.equal(upgrade.build.layout,2);
console.log('Recruitment office: 5x3, construction, central access, legacy save and relocation upgrade passed.');

const oldLounge={...M.defaults(),builds:[{id:'staff_lounge',x:10,z:10,rot:0},{id:'plaza',x:10,z:12,rot:0}]};
const restoredLounge=M.normalize(oldLounge);assert(restoredLounge);assert.equal(restoredLounge.builds[0].id,'staff_lounge_legacy');assert.equal(M.items.staff_lounge_legacy.staffRest.capacity,4);assert.deepEqual(M.normalize(structuredClone(restoredLounge)),restoredLounge);assert.equal(M.items.staff_lounge.w,5);assert.equal(M.items.staff_lounge.h,3);
const loungeUpgrade=M.structureMovePlan(restoredLounge,restoredLounge.builds[0],point(20,20));assert(loungeUpgrade.ok,loungeUpgrade.reason);assert.equal(loungeUpgrade.build.id,'staff_lounge');assert.equal(loungeUpgrade.build.layout,2);

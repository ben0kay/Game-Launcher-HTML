'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const V=require(root+'simulation/visitors/visitors.js');
const Staff=require(root+'simulation/staff/staff.js');
const key=(x,z)=>M.tileKey({x,z});
function fixture({count=2,saved,centre=true,wait=120}={}){
 const park=saved??M.defaults();
 if(!saved){
  assert(M.placePaths(park,'plaza',{x:19,z:28},{x:19,z:39}).ok);
  if(centre)park.builds.push({id:'trauma_centre',x:14,z:19,rot:0});
  park.staff=['medic_mina','medic_nadia'].slice(0,count).map(id=>({id}));
 }
 let open=true;
 const sim=V.create({random:()=>.4,park,parkOpen:()=>open,medicalOptions:{maxWaitMinutes:wait},cap:0});
 const crew=Staff.create(park,()=>.5,{jobProviders:[sim.medical.provider,sim.facilities.medical.staffProvider]});
 const building=park.builds.find(b=>b.id==='trauma_centre');
 function sync(){sim.updateNetwork(park.builds);crew.sync(park.builds,sim.network);}
 sync();
 function add(severity,z=35){
  assert.equal(sim.spawnGuests(1,sim.guests.length+1),1);
  const guest=sim.guests.at(-1),node=key(19,z);
  Object.assign(guest,V.center(node),{inside:true,stage:'wandering',external:null,node,target:null});
  return sim.triggerMedical(guest,severity);
 }
 function tick(){sim.tick(.25);crew.tick(.25);park.minutes+=.25;}
 function until(match,limit=2200){
  for(let n=0;n<limit&&!match();n++)tick();
  assert(match(),'Medical transition timed out: '+JSON.stringify(park.medical.active));
 }
 return {park,sim,crew,building,add,tick,until,sync,close:()=>{open=false},
  info:()=>sim.facilities.medical.info(building),
  save:()=>M.normalize(JSON.parse(JSON.stringify(park)))};
}

const major=fixture({count:1});
assert(major.crew.assign(major.crew.workers[0],major.building).ok);
major.until(()=>major.crew.workers[0].job?.target.standby&&major.crew.workers[0].job.phase==='work');
const patient=major.add('major');
major.until(()=>patient.status==='transporting');
assert.equal(major.info().reserved,1);
assert.equal(patient.team.jobs.filter(Boolean).length,1);
assert.equal(patient.team.jobs[0].worker.medicalCarry,'escort');
assert.equal(patient.guest.medicalBasis,undefined);
const from=patient.guest.z;
major.tick();
assert.notEqual(patient.guest.z,from);
major.until(()=>patient.status==='recovering');
assert.equal(major.info().occupied,1);
assert(patient.guest.medicalIndoor);
assert(major.crew.workers.every(w=>!w.medicalCarry));
assert(patient.recoveryTime>=60&&patient.recoveryTime<=120);
major.until(()=>major.info().careStaff&&patient.recovery>0);
const savedMajor=major.save();
const returned=fixture({saved:savedMajor});
assert.equal(returned.info().occupied,1);
assert.equal(returned.park.medical.active[0].recovery,savedMajor.medical.active[0].recovery);
returned.until(()=>returned.sim.medical.statistics().resolved===1);
assert.equal(returned.info().occupied,0);
assert.equal(returned.crew.workers[0].record.assignment.provider,'medical-centre');
assert.equal(returned.sim.guests[0]?.medicalIndoor,undefined);

const critical=fixture();
const severe=critical.add('critical');
critical.until(()=>severe.status==='transporting');
assert.equal(critical.info().reserved,1);
assert.equal(new Set(severe.team.jobs.map(j=>j.worker)).size,2);
const moving=()=>[...critical.sim.medical.transportPoses()][0];
assert.equal(moving().critical,true);
assert.equal(moving().offsets.length,3);
assert.deepEqual(severe.team.jobs.map(j=>j.worker.medicalCarry),['front','rear']);
assert.deepEqual(severe.guest.medicalBasis.forward,[0,1,0]);
critical.tick();
for(const {worker} of severe.team.jobs)assert(Math.abs(Math.hypot(worker.x-moving().x,worker.z-moving().z)-1.20)<1e-7);
const inTransit=critical.save();
const resumed=fixture({saved:inTransit});
assert.equal(resumed.info().reserved,1);
assert.equal(resumed.sim.medical.statistics().assigned,0);
resumed.until(()=>resumed.info().occupied===1);
assert(resumed.park.medical.active[0].recoveryTime>=180&&resumed.park.medical.active[0].recoveryTime<=300);
resumed.until(()=>resumed.sim.medical.statistics().resolved===1);
assert.equal(resumed.info().occupied,0);
assert.equal(resumed.sim.guests[0]?.departureReason,'medicalAssistance');

const interrupted=fixture({wait:45});
const losing=interrupted.add('critical');
interrupted.until(()=>losing.status==='transporting');
assert(interrupted.crew.dismiss(losing.team.jobs[1].worker));
assert.equal(interrupted.info().reserved,0);
assert.equal(interrupted.sim.medical.hasTransport(),false);
assert.equal(losing.guest.medicalBasis,undefined);
assert(interrupted.crew.workers.every(w=>!w.medicalCarry));
interrupted.until(()=>interrupted.sim.medical.statistics().unmet===1);
assert.equal(interrupted.sim.medical.recent()[0].reason,'timeout');
assert.equal(interrupted.info().occupied,0);
assert(interrupted.crew.workers.every(w=>w.job?.provider.id!=='medical-response'));

const reserved=fixture();
const first=reserved.add('major',34),second=reserved.add('major',35);
reserved.until(()=>reserved.info().reserved===2);
assert.notEqual(first.bed.bed,second.bed.bed);
assert.notEqual(first.team.jobs[0].worker,second.team.jobs[0].worker);
reserved.building.open=false;
reserved.tick();
assert.equal(reserved.info().reserved,0);
reserved.close();
reserved.tick();
reserved.until(()=>reserved.sim.medical.statistics().unmet===2);

const understaffed=fixture({count:1,wait:15});
const alone=understaffed.add('critical');
understaffed.until(()=>alone.status==='awaiting-transport');
assert.equal(understaffed.info().reserved,0);
understaffed.until(()=>alone.phase==='assisting');
understaffed.tick();
assert.equal(alone.guest.medicalBasis,undefined);
assert.equal(understaffed.sim.medical.hasTransport(),false);
assert.deepEqual([...understaffed.sim.medical.transportPoses()],[]);
understaffed.until(()=>understaffed.sim.medical.statistics().unmet===1);
assert.equal(understaffed.sim.medical.recent()[0].reason,'timeout');

const unserved=fixture({count:0,centre:false,wait:2});
unserved.add('major');
unserved.until(()=>unserved.sim.medical.statistics().unmet===1);
assert.equal(unserved.sim.guests[0]?.departureReason,'medicalAssistance');
const unservedCritical=fixture({count:0,centre:false,wait:2});
const unaided=unservedCritical.add('critical');
unservedCritical.until(()=>unaided.phase==='assisting');
unservedCritical.tick();
assert.equal(unaided.guest.medicalBasis,undefined);
assert.equal(unaided.guest.y,0);
assert.deepEqual([...unservedCritical.sim.medical.transportPoses()],[]);
assert.equal(unservedCritical.sim.medical.hasTransport(),false);
const assistedSave=unservedCritical.save();
const restoredAssistance=fixture({saved:assistedSave});
restoredAssistance.tick();
assert(restoredAssistance.sim.guests.every(g=>!g.medicalBasis));
assert.deepEqual([...restoredAssistance.sim.medical.transportPoses()],[]);
restoredAssistance.until(()=>restoredAssistance.sim.medical.statistics().unmet===1);
assert.equal(restoredAssistance.sim.guests[0]?.departureReason,'medicalAssistance');
for(const id of ['medicalWaiting','medicalResponding','medicalTransport','medicalRecovery','medicalDischarge','medicalTreatment']){
 assert.equal(unservedCritical.sim.thoughtInfo(id).art,'injured-leg');
}
console.log('MED-03 major/critical care, synchronized transport, exclusive claims, saves and fallback passed.');

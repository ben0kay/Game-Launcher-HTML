'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js'),V=require(root+'simulation/visitors/visitors.js');
const Clean=require(root+'simulation/maintenance/cleanliness.js'),Needs=require(root+'simulation/visitors/needs.js');
const Rating=require(root+'simulation/progression/park-rating.js');
const park=M.defaults(),tile=(x,z)=>M.tileKey({x,z}),at=(id,x,z)=>({id,x,z,rot:0});
const bin=at('bin',20,37),toilet={...at('restroom',16,33),toiletCleanliness:30,sanitationClosed:true};
park.builds=[bin,toilet,...Array.from({length:8},(_,i)=>at('plaza',19,39-i)),
 ...[16,17,18].map(x=>at('plaza',x,35)),at('plaza',18,36),at('plaza',18,37),at('plaza',20,36)];
const c=Clean.create(M),visitors=V.create({park,cleanliness:c});
visitors.updateNetwork(park.builds);
const ground=visitors.groundMess,rate=(x,z)=>c.drainAt((x+.5)*M.TILE,(z+.5)*M.TILE);
const source=ground.place('litter',tile(19,35));
assert.equal(rate(19,37),.15);
assert.equal(rate(18,36),.15);
assert.equal(rate(18,37),0);
assert.equal(rate(19,38),0);
const walker={inside:true,stage:'wandering',x:19.5*M.TILE,z:35.5*M.TILE};
assert.equal(c.visitorDrain(walker,'walking'),.15);

const B=require(root+'simulation/visitors/behaviour-settings.js');
for(const [age,expected] of [[8,.25],[16,.5],[35,1],[72,1.25]]){
 const p=V.profileForAge(age,'walking',2,()=>.5);
 assert.equal(p.personality.cleanlinessSensitivity,expected);
 for(const roll of [0,1]){
  const varied=V.profileForAge(age,'walking',2,()=>.5,B,roll);
  assert(Math.abs(varied.personality.cleanlinessSensitivity-expected*(roll?1.1:.9))<1e-12);
 }
 const guest={...walker,personality:p.personality};
 assert(Math.abs(c.visitorDrain(guest,'walking')-.15*expected)<1e-12);
}
assert.equal(B.normalizeTuning({ageProfiles:[{cleanlinessSensitivity:.4}]}).ageProfiles[0].cleanlinessSensitivity,.4);
assert.equal(c.visitorDrain({...walker,personality:{cleanlinessSensitivity:NaN}},'walking'),.15);

assert.equal(c.visitorDrain({...walker,stage:'shopLine'},'waiting'),.15,'outdoor counter queue on public paving is exposed');
assert.equal(c.visitorDrain({...walker,stage:'shopLine',x:20.5*M.TILE,z:37.5*M.TILE},'waiting'),0,'non-public facility tile is not exposed');
for(const override of [{inside:false},{role:'janitor'},{stage:'riding'},{stage:'shopInside'}])
 assert.equal(c.visitorDrain({...walker,...override},'walking'),0);
for(const [x,z] of [[18,35],[19,36],[19,34],[17,35]])assert(ground.place('litter',tile(x,z)));
assert.equal(rate(19,35),.60);
assert.equal(c.visitorDrain({...walker,personality:{cleanlinessSensitivity:1.25}},'walking'),.60);
assert.equal(c.visitorDrain({...walker,personality:{cleanlinessSensitivity:.25}},'walking'),.15);
ground.remove(source.id);
assert.equal(rate(19,35),.60);
ground.remove(ground.at(tile(17,35)).id);
assert(Math.abs(rate(19,35)-.45)<1e-12);
const site=visitors.bins.siteFor(bin),score=c.snapshot().score;
assert(site.access.length>1);
assert.equal(visitors.bins.tryDeposit(site,site.access[0],100),'accepted');
assert.equal(c.snapshot().counts.bin.affected,1);
assert(c.snapshot().score<score);
assert.equal(rate(19,38),.25);
assert(visitors.bins.take(site,site.access[0],()=>true));
assert.equal(rate(19,38),.15);
assert.equal(c.snapshot().counts.bin.affected,0);
assert.equal(c.snapshot().counts['dirty-toilet'].affected,1);
const dirty=c.snapshot().score;
visitors.shops.cleanToilet(visitors.shops.shops.get(M.ownerKey(toilet)),100);
assert(c.snapshot().score>dirty);
assert.equal(c.snapshot().counts['dirty-toilet'].affected,0);
const loaded=M.normalize(park),next=Clean.create(M),reload=V.create({park:loaded,cleanliness:next});
reload.updateNetwork(loaded.builds);
assert.equal(next.snapshot().score,c.snapshot().score);
const rating=Rating.create(park);
rating.register({id:'cleanliness',label:'Cleanliness',weight:c.ratingWeight,read:()=>c.snapshot().score});
assert.equal(rating.update(20).score,null,'cleanliness alone does not satisfy New Park evidence');

function mood(hz,exposure){
 const g={id:1,visitTime:0,hunger:0,thirst:0,toilet:0,stamina:100,mood:50,elapsed:0,patience:1000};
 const metrics={calls:0,flushes:0,deferred:0};
 for(let i=0;i<100;i++){
  const dt=.05,loss=exposure&&i<50?.6*dt:0;
  if(hz)Needs.accumulateRoutine(g,dt,hz,0,false,metrics,'walking',loss);
  else Needs.tick(g,dt,'walking',0,loss);
 }
 Needs.flushRoutine(g);
 return g.mood;
}
for(const hz of [0,20,10,5])assert(Math.abs((mood(hz,false)-mood(hz,true))-1.5)<1e-9);
// LITTER-06: one development-only registered type exercises the same store,
// source field, save contract, and generic janitor provider. No public vomit.
const Ground=require(root+'simulation/waste/ground-mess.js');
const Cleaning=require(root+'simulation/staff/ground-cleaning.js');
const Calendar=require(root+'simulation/time-climate/calendar.js');
Ground.register({id:'review-mess',name:'Review mess',model:'litter',cleaningMinutes:5,
 presentation:'pickup',cleanliness:1,moodDrain:.4});
const mixedPark=M.defaults();
mixedPark.builds=park.builds.map(build=>({...build}));
const mixedField=Clean.create(M),mixedVisitors=V.create({park:mixedPark,cleanliness:mixedField});
mixedVisitors.updateNetwork(mixedPark.builds);
const mixed=mixedVisitors.groundMess,origin=tile(19,35);
const paper=mixed.place('litter',origin),second=mixed.place('review-mess',origin);
assert(paper&&second);assert.notEqual(second.tile,origin);assert.equal(mixed.count(),2);
assert.equal(mixed.type(second.type).model,'litter');
assert(Math.abs(mixedField.drainAt(19.5*M.TILE,35.5*M.TILE)-.55)<1e-12);
const mixedSave=M.normalize(mixedPark);
assert.equal(mixedSave.groundMess.length,2);
const rebuilt=Clean.create(M),restored=V.create({park:mixedSave,cleanliness:rebuilt});
restored.updateNetwork(mixedSave.builds);
assert.equal(rebuilt.snapshot().counts['ground-review-mess'].affected,1);
assert.equal(rebuilt.snapshot().score,mixedField.snapshot().score);
const provider=Cleaning.create(()=>mixed),job=provider.target(second);
assert(job.safe());assert(job.advance({stars:3},5));job.complete();
assert.equal(mixed.count('review-mess'),0);assert.equal(mixedField.snapshot().counts['ground-review-mess'].affected,0);
assert(Math.abs(mixedField.drainAt(19.5*M.TILE,35.5*M.TILE)-.15)<1e-12);
assert(!mixedPark.wasteLoads?.length);
const replacement=mixed.place('litter',second.tile);assert(replacement);job.complete();
assert.equal(mixed.at(replacement.tile),replacement,'stale cleaning completion cannot delete replacement');
mixedSave.builds=mixedSave.builds.filter(build=>!(M.publicPath(build.id)&&M.tileKey(build)===second.tile));
restored.updateNetwork(mixedSave.builds);
assert.equal(restored.groundMess.count('review-mess'),0);
assert.equal(rebuilt.snapshot().counts['ground-review-mess'].affected,0);
rebuilt.reset();assert.equal(rebuilt.snapshot().score,100);assert.equal(rebuilt.hasDrain,false);

const witness={visitTime:0,mood:50};
assert(Needs.rememberWithCooldown(witness,{kind:'dirtySurroundings',subject:'rubbish nearby'}));
assert(!Needs.rememberWithCooldown(witness,{kind:'dirtySurroundings',subject:'rubbish nearby'}));
witness.visitTime=Calendar.toSimulationSeconds(30);
assert(Needs.rememberWithCooldown(witness,{kind:'dirtySurroundings',subject:'rubbish nearby'}));
assert.equal(witness.mood,50,'observational memory cannot charge another mood penalty');
assert(witness.experiences.length<=5);
console.log('Cleanliness radius, overlapping cap, live bin/toilet changes, save reconstruction, rating evidence and duration-weighted exposure passed.');
console.log('LITTER-06 mixed registered mess, shared cleaning, stale claim, demolition, reset, outdoor waiting and memory cooldown passed.');

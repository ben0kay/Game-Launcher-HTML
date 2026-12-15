'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const Traits=require(root+'simulation/visitors/spawn-traits.js'),Clean=require(root+'simulation/maintenance/cleanliness.js');

const equal=(a,b,msg)=>assert.equal(a,b,msg);
const ordinary={id:1,mood:80},all=Traits.create([{id:'ignore-rubbish',label:'Rubbish immunity',chance:1}]),none=Traits.create([{id:'ignore-rubbish',label:'Rubbish immunity',chance:0}]);
const flags=all.inject(ordinary);
assert(Traits.has(ordinary,'ignore-rubbish'));equal(none.inject(ordinary),flags,'no reroll');assert(Object.isFrozen(flags));
assert(!Traits.has({},'ignore-rubbish'));
const no=none.inject({id:2,mood:80});equal(no,none.inject({id:3,mood:90}),'shared empty flags');
assert(Object.isFrozen(no));assert.throws(()=>Traits.create([{id:'bad',label:'Invalid',chance:2}]));
assert.throws(()=>Traits.create([Traits.defaults[0],Traits.defaults[0]]));
const extra={id:'ignore-rain',label:'Weather tolerant',chance:.2};
const expanded=Traits.create([extra,...Traits.defaults]),reordered=Traits.create([...Traits.defaults,extra]);
let immune=0,rain=0,both=0,misconduct=0,injury=0;const counts=[0,0,0,0];
for(let id=1;id<=10000;id++){
 const mood=68+(id%27),a={id,mood,age:8+(id%4)*20},b={...a},d={...a};
 Traits.inject(a);expanded.inject(b);reordered.inject(d);
 if(Traits.has(a,'misconduct-prone'))misconduct++;
 if(Traits.has(a,'injury-prone'))injury++;
 equal(Traits.has(a,'injury-prone'),Traits.has(b,'injury-prone'),'injury trait independent of extensions');
 equal(Traits.has(a,'misconduct-prone'),Traits.has(b,'misconduct-prone'),'misconduct trait independent of extensions');
 equal(Traits.has(a,'ignore-rubbish'),Traits.has(b,'ignore-rubbish'),'extension independent');
 equal(Traits.has(b,'ignore-rain'),Traits.has(d,'ignore-rain'),'order independent');
 equal(Traits.has(b,'ignore-rubbish'),Traits.has(d,'ignore-rubbish'));
 if(Traits.has(a,'ignore-rubbish')){immune++;counts[id%4]++}
 if(Traits.has(b,'ignore-rain')){rain++;if(Traits.has(b,'ignore-rubbish'))both++}
}
assert(immune>400&&immune<600,'five percent distribution');
assert(misconduct>70&&misconduct<130,'one percent misconduct distribution');
assert(injury>400&&injury<600,'five percent injury susceptibility distribution');
assert(rain>1800&&rain<2200&&both>60&&both<140,'independent traits');
assert(counts.every(n=>n>80&&n<170),'all age cohorts represented');
const M={TILE:2,KEY_COUNT:25,tilePosition:k=>({x:k%5,z:Math.floor(k/5)}),inside:(x,z)=>x>=0&&x<5&&z>=0&&z<5,tileKey:({x,z})=>z*5+x};
const field=Clean.create(M);field.syncCoverage({paths:new Set([12]),distance:new Int8Array(25)});
field.register({id:'litter',radius:2,rate:.15,weight:.35});field.upsert('litter',1,12,1);
const walker={inside:true,stage:'wandering',x:5,z:5,personality:{cleanlinessSensitivity:1.25}},immunity={...walker,id:1,mood:80};
all.inject(immunity);
const score=field.snapshot();equal(field.visitorDrain(immunity,'walking'),0);assert(Math.abs(field.visitorDrain(walker,'walking')-.1875)<1e-12);
field.register({id:'bin',radius:2,rate:.10});field.upsert('bin',2,12,1);
equal(field.visitorDrain(immunity,'walking'),0);equal(field.visitorDrain({...walker,stage:'riding'},'walking'),0);
assert(field.drainAt(5,5)>.15);assert(field.snapshot().score<=score.score);
console.log('Lifetime visitor traits: immutable one-time assignment, 5% distribution, independent extension, unchanged ordinary exposure and rubbish immunity passed.',{immune,rain,both,counts});

const V=require(root+'simulation/visitors/visitors.js'),Model=require(root+'model.js');
const sim=V.create({random:()=>.5,cap:200});
sim.updateNetwork([{id:'plaza',x:19,z:39}]);
equal(sim.spawnGuests(200,200),200);
assert(sim.guests.every(g=>Object.hasOwn(g,'spawnTraits')&&Object.isFrozen(g.spawnTraits)));
const count=sim.guests.filter(g=>Traits.has(g,'ignore-rubbish')).length;
assert(count>0&&count<200,'shared real spawn path injects trait');
const first=sim.guests[0],assigned=first.spawnTraits;
sim.tick(.1);equal(first.spawnTraits,assigned,'simulation does not reroll');
console.log('Actual visitor spawn integration passed.');

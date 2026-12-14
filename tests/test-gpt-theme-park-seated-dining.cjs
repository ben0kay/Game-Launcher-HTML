'use strict';
// Isolated actual amenity and disposal modules: deterministic graph and needs adapters.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'../games/gpt-theme-park');
function load(file,deps){
 const mod={exports:{}};
 new Function('require','module',fs.readFileSync(path.join(base,file),'utf8'))(key=>{
  if(!Object.hasOwn(deps,key))throw Error('Unexpected dependency '+key);
  return deps[key];
 },mod);return mod.exports;
}
const calendar={toSimulationSeconds:n=>n};
const balance=load('simulation/visitors/behaviour-settings.js',{'../time-climate/calendar.js':calendar});
const Needs={relieve:(g,need,n)=>g[need]=Math.max(0,g[need]-n),applyEvent:(g,e)=>g.mood+=e.moodBonus??0,remember:()=>{}};
const model={items:{table:{name:'Test table',amenity:{seconds:14,diningPreference:1.5,allSides:true,slots:[{x:0,z:.65,y:.3,heading:Math.PI}]} }},inside:(x,z)=>x>=0&&x<12&&z===0,tileKey:p=>p.x,ownerKey:b=>b.x,sceneryAppearance:()=>null,operationalAvailable:(b,ready)=>ready&&!b.closed};
const net={paths:new Set(Array.from({length:12},(_,i)=>i)),distance:Array.from({length:12},(_,i)=>i),neighbors:n=>[n-1,n+1].filter(i=>i>=0&&i<12)};
const movement={center:n=>({x:n*2+1,z:1}),walk:(g,p)=>{Object.assign(g,p);return true}};
const amenities=load('simulation/facilities/amenities.js',{'../../model.js':model,'../visitors/route-choice.js':{routeMap:(_n,d)=>net.distance.map(i=>i<d?i+1:i>d?i-1:-1)},'../visitors/urgency.js':{earlyEligible:()=>true},'../visitors/behaviour-settings.js':balance,'../visitors/needs.js':Needs,'../movement.js':movement});
const wasteModule=load('simulation/waste/disposal.js',{'../time-climate/calendar.js':calendar,'../visitors/needs.js':Needs,'../visitors/behaviour-settings.js':balance});
const rest=amenities.create(()=>{}),build={id:'table',x:1,z:0,rot:0};
rest.sync([build],net);
let rolls=0;
const waste=wasteModule.create({bins:{at:()=>[]},mess:{place:()=>{}},network:()=>net,random:()=>{rolls++;return 0},tryUrgent:()=>null});
const make=()=>({node:0,target:null,x:1,z:1,stage:'wandering',inside:true,age:79,mobility:'walking',hunger:80,stamina:95,mood:60,visitTime:0,personality:{diningPreference:1}});
const food={minutes:20,units:1},effects={hunger:{relief:50}};
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const guest=make();
assert.equal(waste.purchase(guest,food,effects,'fed'),true);
assert.equal(waste.purchase(guest,food,effects,'fed'),false);
assert.equal(guest.hunger,80);
assert.equal(waste.beginPending(guest,rest),true);
assert.equal(guest.stage,'headingRest');
assert.equal(guest.waste[0].ready,undefined);
guest.visitTime=4;waste.update(guest);assert.equal(guest.hunger,80);
const other=make();assert.equal(waste.purchase(other,food,effects,'fed'),true);
assert.equal(waste.beginPending(other,rest),false);
assert.equal(other.waste[0].phase,'walking');
assert.equal(waste.beginPending(other,rest),false);assert.equal(rolls,2);
other.visitTime=20;waste.update(other);near(other.hunger,30);near(other.mood,60);
assert.ok(other.waste[0].deadline>20);waste.update(other,30);near(other.hunger,30);
guest.node=1;guest.target=null;rest.advance(guest);rest.tick(.1);
assert.equal(guest.stage,'resting');assert.equal(guest.waste[0].ready,24);near(guest.heading,Math.PI);
guest.visitTime=5;waste.update(guest);near(guest.hunger,77.25);
guest.visitTime=24;waste.update(guest);near(guest.hunger,25);near(guest.mood,62);
assert.ok(guest.waste[0].deadline>24);rest.tick(.1);assert.equal(guest.stage,'wandering');assert.equal(rest.sites.get(1).claims.size,0);
const interrupted=make();waste.purchase(interrupted,food,effects,'fed');assert.equal(waste.beginPending(interrupted,rest),true);
interrupted.node=1;interrupted.target=null;rest.advance(interrupted);rest.tick(.1);
interrupted.visitTime=5;waste.update(interrupted);rest.release(interrupted);
interrupted.visitTime=20;waste.update(interrupted);near(interrupted.hunger,28.75);near(interrupted.mood,60.5);
const lost=make();waste.purchase(lost,food,effects,'fed');assert.equal(waste.beginPending(lost,rest),true);
rest.sync([],net);assert.equal(lost.waste[0].phase,'walking');lost.visitTime=3;waste.update(lost);assert.equal(lost.waste[0].ready,23);
lost.visitTime=23;waste.update(lost);near(lost.hunger,30);
rest.sync([{...build,x:10}],net);const far=make();waste.purchase(far,food,effects);assert.equal(waste.beginPending(far,rest),false);
const legacy=make();waste.purchase(legacy,food);assert.equal(legacy.waste[0].ready,20);waste.update(legacy,20);assert.ok(legacy.waste[0].deadline>20);
assert.equal(balance.ageProfiles[0].diningPreference,.4);assert.equal(balance.ageProfiles[3].diningPreference,.8);
console.log('FURN-01: delayed consumption, capacity, radius, fallback, partial bonus and legacy waste passed.');

// Rubbish patience is independent of meal duration and other patience systems.
for(const [trait,budget] of [[.1,24],[.5,24],[.8,24],[1,30],[1.15,34.5],[1.3,39],[1.5,39],[2,39],[undefined,30]]){
 const g=make();g.personality.patience=trait;
 assert(waste.purchase(g,food));g.visitTime=19;waste.update(g);assert.equal(g.waste[0].deadline,undefined);
 g.visitTime=20;waste.update(g);near(g.waste[0].deadline,20+budget);
}
console.log('Waste patience: 24–39 park-minute clamp, 30-minute baseline and delayed readiness passed.');

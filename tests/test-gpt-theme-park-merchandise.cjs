'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.join(__dirname,'../games/gpt-theme-park'),read=name=>fs.readFileSync(path.join(dir,name),'utf8');
const Items=require(path.join(dir,'assets/visitor-items.js'));
const M=require(path.join(dir,'model.js')),V=require(path.join(dir,'simulation/visitors/visitors.js')),Shops=require(path.join(dir,'simulation/facilities/shops.js'));
const scripts=[...read('index.html').matchAll(/<script src="(assets\/models\/(?:geometry\.js|model-detail\.js|detail-primitives\.js|characters\/[^"?]+\.js))\?v=\d+"/g)].map(([,name])=>read(name));
const templates=vm.runInNewContext(scripts.join('\n')+'\nParkCharacterTemplates.create(ParkGeometry)');
const park=M.defaults(),p=(x,z)=>({x,z});
assert(M.placePaths(park,'plaza',p(16,37),p(22,37)).ok);
assert(M.placePaths(park,'garden',p(19,38),p(19,39)).ok);
const b=M.place(park,'balloon_shop',17,35,0).build;assert(b);park.minutes+=8;M.finishConstruction(park.builds,park.minutes);
const shops=Shops.create(()=>.5);shops.sync(park.builds,V.graph(park.builds));const shop=shops.shops.get(M.ownerKey(b));assert(shop.access);
const customer=(id,money)=>({id,...V.center(shop.access.entry),node:shop.access.entry,stage:'wandering',pace:2,walk:0,money,mood:80,scale:1,skin:'#e0a77d',hair:'#4d392f',shirt:'#3a9cc2',mobility:'walking',appearance:{style:'crop',top:'tee',bottom:'trousers',head:1,shoulder:1,waist:.94,torso:1,hairColor:'#4d392f',topColor:'#3a9cc2',bottomColor:'#405474',shoes:'#343e46',accent:'#eee3ce'}});
const poor=customer(1,2);assert(!shops.join(poor,shop));assert(!poor.merchandise);
const g=customer(2,10),before=templates.guestTemplate(g);assert(shops.join(g,shop));assert(!g.merchandise);
M.setGuestPrice(b,5);let paid=0;
for(let i=0;i<300&&g.stage!=='wandering';i++)shops.tick(.1,n=>paid+=n);
assert.equal(g.stage,'wandering');assert.equal(g.money,7);assert.equal(paid,3);assert.equal(g.merchandise.carry.id,'balloon');
assert(!shops.canEnter(g,shop));assert(!Items.acquire(g,'balloon'));
const retired=[];const retire=t=>retired.push(t);
const after=templates.guestTemplate(g,'high',retire);assert(after.length>before.length);assert.equal(templates.guestTemplate(g),after);assert.equal(retired.length,0,'carry purchase preserves base templates');
for(const stage of ['shopEntry','shopInside','shopExit','shopLine','carnivalPlay']){g.stage=stage;assert.equal(templates.guestTemplate(g),before,'stowed in '+stage)}
g.stage='wandering';assert.equal(templates.guestTemplate(g),after);
for(const detail of ['high','medium','low']){
 const mesh=templates.guestTemplate(g,detail);assert(mesh.every(Number.isFinite));
 for(let i=0;i<mesh.length;i+=10)assert(Math.hypot(mesh[i],mesh[i+1],mesh[i+2])+.055<2.5,'carry fits conservative crowd bound');
}
g.stage='riding';const stowed=templates.guestTemplate(g);const without={...g,id:3,merchandise:undefined};assert.deepEqual(stowed,templates.guestTemplate(without));
g.stage='wandering';assert.equal(templates.guestTemplate(g),after);
assert(Items.acquire(g,'park_tshirt'));assert.equal(g.merchandise.top.top,'tee');assert.equal(g.appearance.topColor,'#3a9cc2');assert.notEqual(templates.guestTemplate(g,'high',retire),after);assert(retired.includes(before)&&retired.includes(after),'obsolete garment templates retired');
assert(!Items.acquire(g,'park_tshirt'));assert(!Items.acquire(g,'unknown'));
assert(!Items.acquire({...g,role:'mechanic',merchandise:undefined},'balloon'));
const broke=customer(4,10);assert(shops.join(broke,shop));broke.money=0;
for(let i=0;i<300&&broke.stage!=='wandering';i++)shops.tick(.1,n=>paid+=n);
assert(!broke.merchandise);assert.equal(broke.money,0);assert.equal(paid,3);assert.equal(broke.lastIndoorShop,undefined);assert.equal(shop.served,1);assert(!shops.canEnter(customer(5,NaN),shop));
const html=read('index.html'),sw=read('park-sw.js');assert(html.indexOf('assets/visitor-items.js?v=3')<html.indexOf('assets/registry.js?'));assert(sw.includes('assets/visitor-items.js?v=3'));
console.log('MERCH-01: purchase quote, affordability, slot limits, template invalidation, wearable overlay, stowing and culling bounds passed.');

const rain=M.weather.types.light_rain,sun=M.weather.types.sunny;
const u=M.place(park,'umbrella_shop',20,35,0).build;assert(u);park.minutes+=8;M.finishConstruction(park.builds,park.minutes);
let current=rain;const retail=Shops.create(()=>.5,null,null,null,()=>current);retail.sync(park.builds,V.graph(park.builds));const umbrellaShop=retail.shops.get(M.ownerKey(u));assert(umbrellaShop.access);
const wet={...customer(12,20),...V.center(umbrellaShop.access.entry),node:umbrellaShop.access.entry,rainwearPreference:'umbrella'};
assert(Items.acquire(wet,'balloon'));const balloon=templates.guestTemplate(wet);
current=sun;assert(!retail.canEnter(wet,umbrellaShop));current=rain;assert(retail.join(wet,umbrellaShop));let sales=0;
for(let i=0;i<300&&wet.stage!=='wandering';i++)retail.tick(.1,n=>sales+=n);
assert.equal(sales,5);assert.equal(wet.money,15);assert.equal(wet.merchandise.carry.id,'balloon');assert.equal(wet.merchandise.weatherCarry.id,'umbrella');assert.equal(wet.rainwearEquipped.id,'umbrella');assert(!retail.canEnter(wet,umbrellaShop));
const umbrella=templates.guestTemplate(wet);assert.notEqual(umbrella,balloon);assert(umbrella.every(Number.isFinite));assert.equal(templates.guestTemplate(wet),umbrella);
wet.stage='shopInside';assert.notEqual(templates.guestTemplate(wet),umbrella);wet.stage='wandering';assert.equal(templates.guestTemplate(wet),umbrella);
Items.syncWeather(wet,sun);assert.equal(wet.rainwearEquipped,null);assert.equal(templates.guestTemplate(wet),balloon);
const colors=new Set();for(let i=0;i<20;i++){assert(Items.syncWeather(wet,rain));colors.add(wet.rainwearEquipped.color);assert(!Items.syncWeather(wet,rain));for(const lod of ['high','medium','low']){const mesh=templates.guestTemplate(wet,lod);assert(mesh.every(Number.isFinite));for(let j=0;j<mesh.length;j+=10)assert(Math.hypot(mesh[j],mesh[j+1],mesh[j+2])+.055<2.5);}Items.syncWeather(wet,sun);}
assert(colors.size>1);assert.equal(wet.money,15);assert.equal(wet.merchandise.weatherCarry.id,'umbrella');assert.equal(templates.guestTemplate(wet),balloon);

const decisions=Items.createWeatherDecisions(),population=Array.from({length:1000},(_,i)=>({id:i+1,inside:true,age:i%90}));
assert(!decisions.active());for(const g of population)assert(!decisions.check(g));
decisions.setWeather(rain);for(const g of population)decisions.check(g);
assert(population.every(g=>!g.rainwearRolled));
decisions.advance(5);for(const g of population)decisions.check(g);
const midway=population.filter(g=>g.rainwearRolled).length;assert(midway>400&&midway<600);
decisions.advance(5);for(const g of population)decisions.check(g);
assert(population.every(g=>g.rainwearRolled));
const first=population.map(g=>g.rainwearPending),n=first.filter(Boolean).length;assert(n>150&&n<250);
assert(!decisions.setWeather(rain));for(const g of population)assert(!decisions.check(g));
decisions.setWeather(sun);for(const g of population){decisions.clear(g);assert(!decisions.check(g));}
decisions.setWeather(rain);for(const g of population)decisions.check(g);
decisions.advance(10);for(const g of population)decisions.check(g);
assert(population.some((g,i)=>!first[i]&&g.rainwearPending));assert(population.some((g,i)=>first[i]&&!g.rainwearPending));
const later={id:2001,inside:true};decisions.check(later);assert(!later.rainwearRolled);decisions.advance(10);assert(decisions.check(later));
assert(!decisions.check({...wet,inside:true}),'owner never rolls');
const seekers=Array.from({length:5},(_,i)=>({...customer(3000+i,20),...V.center(umbrellaShop.access.entry),node:umbrellaShop.access.entry,rainwearPreference:'umbrella',rainwearTrip:true}));
current=rain;
assert.equal(retail.weatherDestination(seekers[0]),umbrellaShop);
assert(!retail.browseOffer(seekers[0])?.pool.includes(umbrellaShop));
for(const g of seekers.slice(0,4))assert(retail.join(g,umbrellaShop));
assert(!retail.join(seekers[4],umbrellaShop));assert.equal(umbrellaShop.line.length,0);
current=sun;for(const g of seekers)decisions.clear(g);
for(let i=0;i<300;i++)retail.tick(.1,n=>sales+=n);
assert.equal(sales,5);assert(seekers.every(g=>!g.merchandise&&g.money===20));
console.log('RAINWEAR-03: staggered repeat rain decisions, late arrival, ownership, no queue and canceled payment passed.');

// Proximity uses entrance coordinates, not insertion order or retained BFS distance fields.
const Urgency=require(path.join(dir,'simulation/visitors/urgency.js'));
const near={def:{effects:{toilet:{threshold:60},hunger:{threshold:60}}}},far={def:{effects:{toilet:{threshold:60},hunger:{threshold:60}}}},drink={def:{effects:{thirst:{threshold:60}}}};
const needs={toilet:90,hunger:90,thirst:90,stamina:90};
const baseChoices=[{shop:far,weight:1},{shop:near,weight:1},{shop:drink,weight:1}];
const baseline=Urgency.distribution(needs,baseChoices,null,{explore:1});
const ranked=Urgency.distribution(needs,[{...baseChoices[0],distance:100},{...baseChoices[1],distance:4},{...baseChoices[2],distance:25}],null,{explore:1});
assert.deepEqual(ranked.probabilities,baseline.probabilities);
assert(!ranked.options.some(o=>o.shop===far));assert(ranked.options.some(o=>o.shop===near&&o.channel==='toilet'));assert(ranked.options.some(o=>o.shop===near&&o.channel==='food'));assert(ranked.options.some(o=>o.shop===drink&&o.channel==='drink'));
assert.equal(require(path.join(dir,'simulation/visitors/route-choice.js')).distanceTo,undefined);
console.log('Facility proximity: per-need destination ranking and unchanged channel probabilities passed.');

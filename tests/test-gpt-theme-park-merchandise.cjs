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
const html=read('index.html'),sw=read('park-sw.js');assert(html.indexOf('assets/visitor-items.js?v=1')<html.indexOf('assets/registry.js?'));assert(sw.includes('assets/visitor-items.js?v=1'));
console.log('MERCH-01: purchase quote, affordability, slot limits, template invalidation, wearable overlay, stowing and culling bounds passed.');

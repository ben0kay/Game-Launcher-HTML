'use strict';
const assert=require('node:assert/strict'),B=require('../games/gpt-theme-park/simulation/visitors/behaviour-settings.js'),P=require('../games/gpt-theme-park/simulation/visitors/recreation-policy.js'),V=require('../games/gpt-theme-park/simulation/visitors/visitors.js'),M=require('../games/gpt-theme-park/model.js'),S=require('../games/gpt-theme-park/simulation/facilities/shops.js');
assert.equal(B.ageProfiles.length,4);assert.equal(B.queue.toleranceMultiplier,1.5);assert.equal(B.visit.needPace,.65);
const guest={personality:{activity:1,shopping:.45,carnival:.4}},offers={ride:{appeal:.7},shopping:{},carnival:{appeal:.65}};
const odds=P.distribution(guest,offers);assert(Math.abs(Object.values(odds).reduce((a,b)=>a+b,0)-1)<1e-9);
assert(odds.ride>odds.shopping&&odds.explore>0);assert.equal(P.distribution(guest,{}).explore,1);
assert.equal(P.distribution(guest,{shopping:{}}).ride,0);assert(P.distribution(guest,{shopping:{}}).shopping<.5);
assert(P.distribution({personality:{shopping:.95}},offers).shopping>odds.shopping);
let counts={};for(let i=0;i<10000;i++){const id=P.choose(guest,offers,()=>((i+.5)/10000));counts[id]=(counts[id]??0)+1}
for(const [id,probability] of Object.entries(odds))assert(Math.abs((counts[id]??0)/10000-probability)<.0002);
for(const age of [8,16,30,75]){const p=V.profileForAge(age,'walking',2,()=>.5);assert(p.personality.shopping>0&&p.personality.shopping<1);assert(p.personality.carnival>0&&p.personality.carnival<1)}
const shopBuild={id:'balloon_shop',x:20,z:37,rot:0},builds=[shopBuild,...[39,38,37,36,35].map(z=>({id:'plaza',x:19,z,rot:0})),{id:'plaza',x:20,z:39},{id:'plaza',x:21,z:39},{id:'plaza',x:20,z:38},{id:'plaza',x:21,z:38},{id:'plaza',x:20,z:36},{id:'plaza',x:21,z:36}];
const shops=S.create(()=>.5),net=V.graph(builds);shops.sync(builds,net);const shop=[...shops.shops.values()][0];assert(shop.access,'connected gift shop fixture');
const people=Array.from({length:12},(_,id)=>({id,stage:'wandering',node:net.roots[0],money:50,visitTime:0}));
let claims=0;for(const g of people){const offer=shops.browseOffer(g);if(offer&&shops.reserveBrowse(g,offer.pool[0])){g.stage='headingShop';g.shopId=shop.id;claims++}}
assert.equal(claims,4);assert.equal(shops.browseOffer(people[11]),null);shops.releaseBrowse(people[0]);assert(shops.browseOffer(people[11]));
people[1].visitTime=46;shops.tick(.1,()=>{});assert(!shops.hasBrowse(people[1],shop));assert(shops.browseOffer(people[11]));
console.log('Shared visitor balance, probability parity, age preferences and bounded gift-shop travel claims passed.');

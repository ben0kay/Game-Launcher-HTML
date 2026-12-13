'use strict';
const assert=require('node:assert/strict');
const M=require('../games/gpt-theme-park/model');
const V=require('../games/gpt-theme-park/visitors');
const p=(x,z)=>({x,z});
const s=M.defaults();
assert(M.catalogue.manage.ids.includes('land'));
assert(!M.place(s,'land',1,1).ok);
assert(!M.buyLand(s,p(0,40)).ok,'public frontage stays clear');
assert(!M.buyLand(s,p(-8,8)).ok,'plots cannot be bought in isolation');
assert(!M.place(s,'tree',-1,6).ok);
assert(!M.buyLand({...s,cash:499},p(-1,6)).ok);

const west=M.buyLand(s,p(-1,7),p(-6,7));
assert(west.ok);
assert.deepEqual(west.plots,[p(-3,6),p(-6,6)]);
assert.equal(s.cash,M.defaults().cash-1000);
assert(!M.buyLand(s,p(-3,6)).ok);
assert(M.place(s,'tree',-1,6).ok);
assert(!M.place(s,'lemonade',-1,8).ok,'every footprint tile must be owned');
assert(M.placePaths(s,'garden',p(-6,7),p(2,7)).ok);
assert.deepEqual(M.tilePosition(M.tileKey(p(-6,7))),p(-6,7));
assert.notEqual(M.tileKey(p(-1,7)),M.tileKey(p(39,6)));

assert(M.buyLand(s,p(18,0),p(23,-6)).ok);
assert(M.place(s,'carousel',18,-6).ok);
assert(M.placeQueue(s,p(18,-2),p(18,-1)).ok);
assert(M.placePaths(s,'garden',p(19,-2),p(21,-2)).ok);
for(const [a,b] of [[-1,13],[14,28],[29,39]])assert(M.placePaths(s,'garden',p(19,a),p(19,b)).ok);
// Advance the construction clock before checking the completed ride's route.
s.minutes=s.builds.find(b=>b.id==='carousel').completesAt;
assert(M.finishConstruction(s.builds,s.minutes));
const v=V.create();
v.updateNetwork(s.builds);
assert(v.network.distance[M.tileKey(p(21,-2))]>=0);
assert(v.rides.rides.get('18:-6').ready,'rides can operate on new land');
assert.equal(v.network.roots.length,1);
assert.deepEqual(M.normalize(structuredClone(s)),s);
assert.equal(M.normalize({...s,parcels:[p(-6,6),p(-3,6)]}),null,'isolated saved parcels are invalid');
assert.equal(M.normalize({...s,parcels:undefined}),null,'saves cannot contain construction on unowned land');

const walls=M.boundary(s);
const crosses=(wall,n)=>wall.start<=n&&wall.end>n;
assert(!walls.some(w=>!w.alongX&&w.line===0&&crosses(w,7)),'old shared boundary opens up');
assert(walls.some(w=>!w.alongX&&w.line===-6&&crosses(w,7)),'outer wall moves with purchase');
assert(!walls.some(w=>w.alongX&&w.line===40&&crosses(w,19)),'gate opening remains');
assert(M.availableLand(s).some(q=>q.x===-9&&q.z===6));
// A large rectangle spans more than the old 15-tile cap.
const large=M.defaults();
const rectangle=M.landPlan(large,p(-1,0),p(-6,20));
assert(rectangle.ok);
assert.equal(rectangle.plots.length,14);
assert.equal(rectangle.cost,7000);
assert.deepEqual(M.landPlan(large,p(-6,20),p(-1,0)).plots,rectangle.plots);
assert.equal(large.cash,M.defaults().cash,'preview never spends');
assert(M.buyLand(large,p(-1,0),p(-6,20)).ok);
assert.equal(large.cash,M.defaults().cash-7000);
assert.deepEqual(M.normalize(structuredClone(large)),large);
const brush=M.defaults(),stroke=new Map();
M.landStroke(stroke,p(-1,7),p(-7,7));
M.landStroke(stroke,p(-7,7),p(-7,13));
M.landStroke(stroke,p(-7,13),p(-7,7));
const shaped=M.landSelection(brush,stroke.values());
assert(shaped.ok);
assert.equal(shaped.plots.length,5,'L shape, not its bounding rectangle');
assert.equal(shaped.cost,2500);
assert(!shaped.plots.some(q=>q.x===-3&&q.z===12));
assert(!M.buyLandBrush({...brush,cash:2499},stroke.values()).ok);
assert(M.buyLandBrush(brush,stroke.values()).ok);
assert.equal(brush.cash,M.defaults().cash-2500);
assert.deepEqual(M.normalize(structuredClone(brush)),brush);
const diagonal=new Map();
M.landStroke(diagonal,p(-1,7),p(-12,18));
assert(M.landSelection(M.defaults(),diagonal.values()).ok,'fast diagonal stroke stays connected');
assert.equal(M.landSelection(M.defaults(),[p(-30,9)]).ok,false);
assert(!M.landPlan(M.defaults(),p(0,40),p(39,50)).ok);
console.log('Land purchase, drag, perimeter, build limits, gate and ride navigation, and saves passed.');

// LAND-VIS-01: real terrain builder with recorded box calls; no per-tile work added.
{
 const Terrain=require('../games/gpt-theme-park/assets/models/environment/terrain.js');
 const palette={ground:'#53884a',grass:'#8dcd58',grass2:'#95d363'};
 const calls=[],noop=()=>{};
 const terrain=Terrain.create({palette,box:(...args)=>calls.push(args),surface:(color,material)=>({color,material})},M,noop,noop,noop,noop);
 terrain.land([]);
 const initial=calls.slice(),background=initial.filter(a=>a[1]===.001),owned=initial.filter(a=>a[1]===.037);
 assert(background.length>0&&owned.length>0);
 assert.deepEqual([...new Set(background.map(a=>a[6].color))].sort(),['#778763','#7c8c68']);
 assert(background.every(a=>a[6].material==='meadow'));
 assert(owned.every(a=>[palette.grass,palette.grass2].includes(a[6].color)));
 const park=M.defaults();assert(M.buyLand(park,{x:-1,z:6},{x:-1,z:6}).ok);
 calls.length=0;terrain.land(park.parcels);
 assert.deepEqual(calls.slice(0,initial.length),initial);
 assert.equal(calls.length,initial.length+park.parcels.length);
 const plot=park.parcels[0],size=M.PLOT*M.TILE;
 assert.deepEqual(calls[initial.length],[plot.x*M.TILE+size/2,.037,plot.z*M.TILE+size/2,size,.008,size,{color:palette.grass2,material:'meadow'}]);
 console.log('Land ownership colours: muted background, unchanged starter grass, bright purchased overlay and unchanged terrain batching passed.');
}

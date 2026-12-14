'use strict';
const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js'),V=require(root+'simulation/visitors/visitors.js'),Shops=require(root+'simulation/facilities/shops.js'),Crowd=require(root+'rendering/crowd.js'),Registry=require(root+'assets/registry.js'),definitions=require(root+'assets/definitions.js');
const id='hedge_maze',item=M.items[id],def=item.service,graph=def.walkthrough;
assert(M.catalogue.attractions.groups.find(g=>g.key==='experiences').ids.includes(id));
assert(!M.catalogue.attractions.groups.find(g=>g.key==='experiences').future.includes('Hedge maze'));
assert(Object.isFrozen(graph)&&Object.isFrozen(graph.nodes)&&Object.isFrozen(graph.layout));
for(const n of graph.nodes.filter(Boolean))assert(n.neighbors.length>0);
assert.throws(()=>Registry.create(definitions.map(d=>d.id===id?{...d,service:{...d.service,walkthrough:{...d.service.walkthrough,layout:Array(9).fill('#########')}}}:d)),/Invalid walk-through/);
for(let rot=0;rot<4;rot++){
 const b={id,x:15,z:15,rot},front=M.shopFront(b),entry=M.tileKey(front.middle);
 const distance=new Int32Array(M.KEY_COUNT).fill(-1);distance[entry]=0;
 const net={paths:new Set([entry]),distance,neighbors:()=>[]};
 const shops=Shops.create(()=>.37);shops.sync([b],net);const site=shops.shops.get(M.ownerKey(b));
 assert.equal(site.access.entry,entry);assert.strictEqual(site.door,site.walkthrough.points[graph.entry]);
 const g={...V.center(entry),node:entry,stage:'wandering',pace:3,walk:0,money:40,mood:50,boredom:20,elapsed:25,visitTime:0,stamina:100,personality:{experience:1}};
 assert(shops.attractionOffer(g,'experience').pool.includes(site));assert.equal(shops.browseOffer(g),null);
 assert(shops.reserveBrowse(g,site));assert(shops.join(g,site));
 let paid=0,moved=false,seen=new Set(),last={x:g.x,z:g.z};
 for(let i=0;i<1000;i++){
  shops.tick(.1,n=>paid+=n,i<130);
  assert(Math.hypot(g.x-last.x,g.z-last.z)<=.300001,'no teleport');
  last={x:g.x,z:g.z};
  if(g.shopWalkthrough){
   assert(Crowd.visibleGuest(g));const s=g.shopWalkthrough,n=graph.nodes[s.node];seen.add(s.node);
   if(s.next!==null)assert(n.neighbors.includes(s.next),'walk only along adjacent corridor');
   assert(shops.protects(b));moved||=seen.size>1;
   // Transform actual position back into the authored tile grid.
   const dx=g.x-front.x,dz=g.z-front.z;
   const x=front.dz*dx-front.dx*dz,z=front.dx*dx+front.dz*dz;
   const c=Math.floor((x+item.w)/2),r=Math.floor((z+item.h)/2);
   assert.equal(graph.layout[r]?.[c],'.','guest stays in a corridor');
  }
  if(g.stage==='wandering')break;
 }
 assert(moved);assert.equal(g.stage,'wandering');assert.equal(g.node,entry);assert.equal(g.shopWalkthrough,undefined);
 assert.equal(site.served,1);assert.equal(paid,4);assert.equal(g.money,36);assert.equal(g.mood,62);
 assert(!shops.protects(b));
}
assert(!Crowd.visibleGuest({stage:'shopInside'}));
assert(Crowd.visibleGuest({stage:'shopInside',shopSeat:0}));
console.log('Hedge Maze: registered graph, all four rotations, visible corridor walking, safe closure and single payment passed.');

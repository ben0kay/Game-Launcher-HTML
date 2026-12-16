'use strict';
const assert=require('node:assert/strict'),root='../games/gpt-theme-park/';
global.ParkFreeWalk=require(root+'ui/pov/free-walk.js');
const Play=require(root+'ui/pov/visitor-play.js'),Provider=require(root+'assets/buildings/shops/clothing/umbrella-shop/interactions.js'),M=require(root+'model.js');
const G=require(root+'assets/models/geometry.js'),Props=require(root+'assets/models/library/props.js'),Art=require(root+'assets/buildings/shops/clothing/umbrella-shop/model.js');
for(const rot of [0,1,2,3]){
 const build={id:'umbrella_shop',x:10,z:10,rot},front=M.shopFront(build),node=M.tileKey(front.left);
 const shop={id:'fixture',build,front,def:M.items.umbrella_shop.service,access:{entry:node,exit:node}};
 const shops={shops:new Map([[shop.id,shop]])};let open=true;
 const provider=Provider.create({model:{...M,operationalAvailable:()=>true},getShops:()=>shops,isOpen:()=>open});
 const world=(x,z)=>({x:front.x+front.dz*x+front.dx*z,z:front.z-front.dx*x+front.dz*z});
 const c=provider.nearby(world(-.30,2.5))[0],area=provider.walkable(c);assert(area?.valid());
 for(const [x,z] of [[0,1.5],[0,.5],[0,-.20]]){const p=world(x,z);assert(area.space.surface.canStand(p.x,p.z));}
 for(const [x,z] of [[1.15,.87],[-1.17,-.03],[0,-.69]]){const p=world(x,z);assert(!area.space.surface.canStand(p.x,p.z));}
 const p=world(-.30,2.1);assert(area.space.portal.contains(p.x,p.z));
 assert.equal(provider.quote(provider.walkTarget(c)).price,M.guestPrice(build)??shop.def.price);
 open=false;assert(!area.valid());
}
const verts=[],geo=G.create(()=>verts,10),visual=Art.create(geo,M);
assert.equal(visual.immersive.attachments[0].build,Props.attendantBodyBuilder(geo));
assert.equal(visual.immersive.attachments.length,6,'two cashier layers and four bounded merchandise layers');
for(const layer of visual.immersive.attachments){verts.length=0;layer.build();assert(verts.length&&verts.length/10<=3000&&verts.every(Number.isFinite));}
console.log('Umbrella Shop: four rotations, open doorway, collision, read-only price, closure and shared cashier.');

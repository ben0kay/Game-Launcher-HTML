'use strict';

const assert=require('node:assert/strict');
const root='../games/gpt-theme-park/';
const M=require(root+'model.js');
const C=require(root+'simulation/tracks/clearance.js');
const T=require(root+'simulation/tracks/track-core.js');
const P=require(root+'simulation/tracks/profiles.js');
const Registry=require(root+'assets/registry.js');

for(const item of Object.values(M.items)){
 if(item.capabilities?.placement!=='landPurchase')assert(Number.isFinite(item.height)&&item.height>0,item.id);
}
const {height,...tree}=M.items.tree;
assert.throws(()=>Registry.create([tree]),/Invalid height/);
assert.throws(()=>Registry.create([{...tree,height:Infinity}]),/Invalid height/);
assert(Registry.create([M.items.land]).items.land);
assert.deepEqual(M.fixedClearance({id:'restaurant',x:10,z:20,rot:1})[0],
 C.box(19.89,39.89,12.22,18.22,0,M.items.restaurant.height));
assert.equal(M.fixedClearance({id:'tree',x:0,z:0,rot:0,sceneryVariant:{yaw:0,height:1.1}},{paved:true})[0].maxY,
 height*1.1+.14);

const point=(x,y,z)=>({x,y,z});
const section=(id,samples,rest={})=>({id,samples,radius:.12,below:.3,above:.4,...rest});
const index=C.create();
const a=section('lower',[point(1,3,1),point(7,3,7)]);
const b=section('upper',[point(1,10,1),point(7,10,7)]);
assert.strictEqual(index.coverage(a),index.coverage(a));
assert(index.coverage(a).some(cell=>cell.x===0&&cell.z===1),'corner contact is reserved');
assert(!index.coverage(a).some(cell=>cell.x===0&&cell.z===3));
index.set('ride',a);
assert(index.conflict('another ride',b),'initial restrictions also block vertically separated sections');
index.set('ride',b);
assert.deepEqual(index.at(1,1).map(entry=>[entry.minY,entry.maxY]),[[2.7,3.4],[9.7,10.4]]);
assert(index.remove('ride','lower'));
assert.equal(index.at(1,1).length,1);
assert(index.remove('ride','upper'));
assert(!index.occupied(1,1));

const loop=section('loop',[point(1,6,1),point(1,6,9),point(9,6,9),point(9,6,1),point(1,6,1)],
 {supports:[C.box(4.1,4.1,.6,.6,0,6)]});
const coverage=index.coverage(loop);
assert(!coverage.some(cell=>cell.x===1&&cell.z===2),'interior stays empty');
assert(coverage.some(cell=>cell.x===2&&cell.z===2&&cell.support),'support has independent occupancy');
assert(!index.place('loop',loop,{blocked:cell=>cell.support}).ok,'asset lookup can reject a support base');
assert(!index.occupied(2,2),'validation does not commit draft coverage');
assert(index.place('loop',loop).ok);
assert(index.occupied(2,2),'new fixed assets can query committed occupancy');

const start={...point(1,4,1),yaw:0,pitch:0,handle:6},end={...point(7,7,7),yaw:Math.PI/2,pitch:0,handle:6};
const draft=P.create([{id:'fixture',mode:'pillar',sockets:['rail'],
 anchors:{entry:{...start,socket:'rail'},exit:{...end,socket:'rail'}},
 envelope:{radius:.12,below:.3,above:.4},span:{min:2,max:20},cost:25,
 support:{width:.5,depth:.5},editor:['position','height'],placementRadius:.12}]).get('fixture');
const curve=P.pillarSection(draft,'curve',start,end,{steps:4,supports:[start]});
assert(P.compatible({profile:draft,...draft.anchors.entry},{profile:draft,...draft.anchors.entry}));
assert(!P.compatible({profile:draft,socket:'rail'},{profile:draft,socket:'rail'}));
const curvedTiles=new Set(index.coverage(curve).map(cell=>cell.x+':'+cell.z));
for(const p of T.pillarSegment(start,end,256))assert(curvedTiles.has(Math.floor(p.x/2)+':'+Math.floor(p.z/2)));
assert.equal(P.builtins.get('splash_channel').placementRadius,.79);
console.log('Track clearance: validated dimensions, rotated bounds, curved coverage, corner contact, supports, occupancy and release passed.');

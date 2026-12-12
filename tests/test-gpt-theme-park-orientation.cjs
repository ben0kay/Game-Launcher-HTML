'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),M=require('../games/gpt-theme-park/model.js');
const app=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/app.js'),'utf8');
const scene=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/scene.js'),'utf8');
for(const id of ['carousel','ferris_wheel','coaster','splash','burger','lemonade','balloon_shop','recruitment','staff_lounge','carnival_water_blaster','bench','iron_bench','bin']){
 assert(M.hasFacing(id),id);assert(M.wheelRotates(id));
 for(let rot=0;rot<4;rot++){
  const f=M.footprint(id,10,10,rot),a=M.placementFacing(id,f,rot);
  assert.deepEqual([a.dx,a.dz],[[0,1],[-1,0],[0,-1],[1,0]][rot]);
  assert.equal(a.x,(f.x+f.w/2)*2+a.dx*f.w);assert.equal(a.z,(f.z+f.h/2)*2+a.dz*f.h);
 }
}
for(const id of ['tree','flower','grand_fountain','plaza','queue','land']){assert(!M.hasFacing(id));assert(!M.wheelRotates(id))}
assert(M.wheelRotates('hedge_row'));
const park=M.defaults(),point=(x,z)=>({x,z});
assert(M.placePaths(park,'plaza',point(16,37),point(22,37)).ok);
const t=point(17,36),map=M.occupancy(park);
assert.equal(M.shopPlacement(park,'burger',t,2,map).rot,0,'automatic frontage');
assert.equal(M.shopPlacement(park,'burger',t,2,map,true).rot,2,'manual rotation takes priority');
const b=M.place(park,'burger',16,35).build;
const moved=M.structureMovePlan(park,b,point(21,35),2,undefined,true);
assert(moved.ok);assert.equal(moved.build.rot,2);
const rotate=app.slice(app.indexOf(' function rotateBuild('),app.indexOf(" $('staff-close').onclick"));
const wheel=app.slice(app.indexOf(' function placementWheel('),app.indexOf(" canvas.addEventListener('pointerdown'"));
const handlers={},zooms=[],updates=[];
const api=vm.runInNewContext('(()=>{let selected="burger",moving=null,trackEdit=null,removing=false,patrolDraft=null,rotation=0,manualRotation=false,ghost={rot:2},lastPointer=null;const pointers=new Map();const isPath=()=>["plaza","queue"].includes(selected),isLand=()=>selected==="land";'+rotate+wheel+';return {set:(id,rot=0)=>{selected=id;rotation=rot;ghost={rot};manualRotation=false;moving=null;trackEdit=null},move:id=>moving={build:{id}},track:()=>trackEdit={},read:()=>({rotation,manualRotation})}})()',{
 M,canvas:{addEventListener:(k,v)=>handlers[k]=v},S:{zoom:n=>zooms.push(n)},active:()=>true,point:e=>({x:e.clientX,y:e.clientY}),cameraChange:fn=>fn(),updateGhost:()=>updates.push(1),invalidate(){}
});
const scroll=(dy,shiftKey=false)=>handlers.wheel({deltaY:dy,shiftKey,preventDefault(){}});
scroll(100);assert.equal(api.read().rotation,3);assert(api.read().manualRotation);assert.equal(zooms.length,0);
api.set('burger',3);scroll(-100);assert.equal(api.read().rotation,2);
scroll(100,true);assert.equal(zooms.length,1);
for(const id of ['plaza','land','tree',null]){api.set(id);scroll(100);assert.equal(api.read().rotation,0)}
assert.equal(zooms.length,5);api.set(null);api.move('bench');scroll(-100);assert.equal(api.read().rotation,3);
api.set('carousel');api.track();scroll(100);assert.equal(zooms.length,6);
// Execute the actual arrow builder and ensure the head extends beyond the footprint in each orientation.
const arrow=scene.slice(scene.indexOf(' function facingArrow('),scene.indexOf(' function accessArrow('));
const pts=[],collect=(...args)=>pts.push(...args.slice(0,-1));
const draw=vm.runInNewContext(arrow+'\nfacingArrow;', {quad:collect,tri:collect});
for(let rot=0;rot<4;rot++){
 pts.length=0;const a=M.placementFacing('bench',M.footprint('bench',10,10,rot),rot);draw(a);
 assert(pts.every(p=>p.every(Number.isFinite)));assert(pts.some(p=>(p[0]-a.x)*a.dx+(p[2]-a.z)*a.dz>1.7));
}
console.log('Orientation: asset capabilities, four rotations, manual frontage, move, wheel/zoom routing and visible arrow geometry passed.');

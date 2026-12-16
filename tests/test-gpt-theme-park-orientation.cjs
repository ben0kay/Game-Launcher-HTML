'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),M=require('../games/gpt-theme-park/model.js');
const app=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/app.js'),'utf8');
const overlays=require('../games/gpt-theme-park/rendering/overlays.js');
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
// Only the production rotation function belongs in this isolated input harness.
const rotate=app.match(/^ function rotateBuild\([^\n]+$/m)?.[0];assert(rotate);
const Input=require('../games/gpt-theme-park/ui/input/gestures.js');
const handlers={},zooms=[],updates=[],pans=[],orbits=[],placements=[];
const api=vm.runInNewContext(`(()=>{
 let selected="burger",moving=null,trackEdit=null,removing=false,patrolDraft=null,rotation=0,manualRotation=false,ghost={rot:2},lastPointer=null;
 let gesture=false,pinchDistance=0,touchLocked=false,pathDrag=null,mobileTile=null,mobilePan=false,touchSeen=false,pathAnchor=null;
 const pointers=new Map(),isPath=()=>["plaza","queue"].includes(selected),isQueue=()=>selected==="queue",isLand=()=>selected==="land";
 const placementActive=()=>!!(selected||moving||trackEdit||removing),mobilePreview=()=>false,tileAt=p=>p,active=()=>true;
 const assetHover={clear(){},move(){}};
 const currentTool=()=>placementActive()?{rotate:()=>!trackEdit&&!removing&&(moving?M.items[moving.build.id].cat!=='paths':!isPath()&&!isLand())}:null;
 function activeRotationAsset(){const id=moving?.build.id??selected;return currentTool()?.rotate()&&M.wheelRotates(id)?id:null}
 function updateGhost(){if(manualRotation)ghost={rot:rotation};updates.push(lastPointer)}
 function resetPointerGesture(){gesture=false;pinchDistance=0;touchLocked=false}
 function cameraChange(fn){fn();updateGhost()}
 const equipRideAccess=()=>false,build=p=>placements.push(p),setCategory=()=>{selected=null;moving=null},extendLandStroke=()=>{};
 `+rotate+`;
 Input.connectPointer({canvas,S,pointers,active,assetHover,currentTool,mobilePreview,placementActive,
  tileAt,updateGhost,invalidate,build,isPath,isQueue,equipRideAccess,activeRotationAsset,rotateBuild,cameraChange,
  input:{get pathDrag(){return pathDrag},set pathDrag(v){pathDrag=v},get lastPointer(){return lastPointer},
   set lastPointer(v){lastPointer=v},set mobileTile(v){mobileTile=v},get pathAnchor(){return pathAnchor}}});
 return {set:(id,rot=0)=>{selected=id;rotation=rot;ghost={rot};manualRotation=false;moving=null;trackEdit=null;removing=false;lastPointer=null},move:id=>moving={build:{id}},track:()=>trackEdit={},remove:()=>removing=true,read:()=>({rotation,manualRotation,lastPointer})}})()`,{
 M,Input,canvas:{addEventListener:(k,v)=>handlers[k]=v,setPointerCapture(){},classList:{toggle(){},remove(){},add(){}}},S:{zoom:n=>zooms.push(n),pan:(...p)=>pans.push(p),rotate:n=>orbits.push(n)},point:e=>({x:e.clientX,y:e.clientY}),invalidate(){},updates,placements
});
const scroll=(dy,shiftKey=false)=>handlers.wheel({deltaY:dy,shiftKey,clientX:100,clientY:100,preventDefault(){}});
const mouse=(name,x,y=100,button=1)=>handlers[name]({pointerId:1,pointerType:'mouse',button,clientX:x,clientY:y,altKey:false,preventDefault(){}});
const drag=(dx,button=1)=>{mouse('pointerdown',100,100,button);mouse('pointermove',100+dx,100,button);mouse('pointerup',100+dx,100,button)};
api.set('burger',2);scroll(100);scroll(-100,true);assert.equal(api.read().rotation,2);assert(!api.read().manualRotation);assert.equal(zooms.length,2);assert(zooms[0]>1&&zooms[1]<1);
mouse('pointerdown',100);mouse('pointermove',148);assert.equal(api.read().rotation,2,'old threshold no longer rotates');
mouse('pointermove',243);assert.equal(api.read().rotation,2);assert(!api.read().manualRotation);
mouse('pointermove',244);assert.equal(api.read().rotation,3);assert(api.read().manualRotation);
assert.deepEqual(api.read().lastPointer,{x:100,y:100},'held preview stays anchored');
mouse('pointermove',230);assert.equal(api.read().rotation,3,'small reverse does not snap');
mouse('pointermove',101);assert.equal(api.read().rotation,3,'reverse needs full threshold');
mouse('pointermove',100);assert.equal(api.read().rotation,2);
mouse('pointermove',388);assert.equal(api.read().rotation,0,'two full steps');
mouse('pointermove',244);assert.equal(api.read().rotation,3);
scroll(100);assert.equal(api.read().rotation,3);assert.deepEqual(api.read().lastPointer,{x:100,y:100});
mouse('pointerup',244);assert.deepEqual(api.read().lastPointer,{x:244,y:100});
assert.equal(pans.length,0);assert.equal(placements.length,0);
api.set('carousel');drag(288);assert.equal(api.read().rotation,2);
api.set(null);api.move('bench');drag(-144);assert.equal(api.read().rotation,3);
for(const id of ['plaza','queue','land','tree']){api.set(id);drag(288);assert.equal(api.read().rotation,0,id);scroll(100)}
api.set('carousel');api.track();drag(288);assert.equal(api.read().rotation,0);
api.set(null);api.remove();drag(288);assert.equal(pans.length,0,'non-rotatable placement never pans on MMB');
api.set('burger');mouse('pointerdown',100);mouse('pointermove',100,180);assert.equal(api.read().rotation,0);mouse('pointercancel',100,180);assert.equal(api.read().lastPointer,null);
drag(70,0);assert.equal(pans.length,1,'LMB still pans');drag(70,2);assert.equal(orbits.length,1,'RMB still orbits');
api.set(null);drag(70);assert.equal(pans.length,2,'MMB pans in normal browsing');
assert.equal(placements.length,0);
// Execute the actual arrow builder and ensure the head extends beyond the footprint in each orientation.
const pts=[],collect=(...args)=>pts.push(...args.slice(0,-1));
const {facingArrow:draw}=overlays.create({quad:collect,tri:collect},M);
for(let rot=0;rot<4;rot++){
 pts.length=0;const a=M.placementFacing('bench',M.footprint('bench',10,10,rot),rot);draw(a);
 assert(pts.every(p=>p.every(Number.isFinite)));assert(pts.some(p=>(p[0]-a.x)*a.dx+(p[2]-a.z)*a.dz>1.7));
}
console.log('Orientation: asset capabilities, four rotations, manual frontage, move, MMB rotation, wheel zoom and pan routing and visible arrow geometry passed.');

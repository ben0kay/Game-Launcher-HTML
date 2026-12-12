'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/app.js'),'utf8');
const start=src.indexOf(" canvas.addEventListener('pointerdown',e=>{");
const end=src.indexOf(" document.addEventListener('keydown'",start);
const twist=src.slice(src.indexOf(' function touchTwist('),src.indexOf(' function cameraChange('));
const handlers=src.slice(start,end);
const harness=new Function(`
 let gesture=false,pinchDistance=0,touchLocked=false,mobileTile=null,mobilePan=false,touchSeen=false,pathDrag=null,lastPointer=null;
 let preview=true,placing=true,removing=false,trackEdit=null,moving=null,selected='tree',patrolDraft=null,commits=0,pans=0,zooms=0,rotates=0;
 const pointers=new Map(),events={},canvas={addEventListener(k,fn){events[k]=fn},setPointerCapture(){},classList:{add(){},remove(){},toggle(){}}};
 const S={pan(){pans++},zoom(){zooms++},rotate(){rotates++}};
 const active=()=>true,point=e=>({x:e.clientX,y:e.clientY}),tileAt=p=>p?{x:Math.floor(p.x/10),z:Math.floor(p.y/10)}:null,placementActive=()=>placing,mobilePreview=()=>preview;
 const isPath=()=>false,isLand=()=>false,isQueue=()=>false,equipRideAccess=()=>false,updateGhost=()=>{},invalidate=()=>{},build=()=>{commits++};
 function positionMobile(p){const t=tileAt(p);if(t)mobileTile=t;lastPointer=null}
 function resetPointerGesture(){gesture=false;pinchDistance=0;touchLocked=false;canvas.classList.remove('dragging')}
 ${twist}
 ${handlers}
 return {send(type,id,x,y,pointerType='touch'){events[type]({pointerId:id,clientX:x,clientY:y,pointerType,button:0,altKey:false,preventDefault(){}})},state:()=>({mobileTile,commits,pans,zooms,rotates,touchLocked}),pan(v){mobilePan=v},browse(){preview=false;placing=false;selected=null},twist:touchTwist};
`);
const h=harness(),e=(...args)=>h.send(...args);
e('pointerdown',1,15,25);e('pointermove',1,25,35);e('pointerup',1,25,35);
assert.deepEqual(h.state().mobileTile,{x:2,z:3});assert.equal(h.state().commits,0);
e('pointerdown',1,65,35);e('pointermove',1,68,36);assert.deepEqual(h.state().mobileTile,{x:2,z:3},'first contact and small jitter must not move the pinned preview');e('pointerdown',2,90,35);e('pointermove',2,55,50);
assert(h.state().touchLocked);assert(h.state().pans&&h.state().zooms&&h.state().rotates);assert.deepEqual(h.state().mobileTile,{x:2,z:3});
e('pointerup',2,55,50);e('pointermove',1,95,95);e('pointerup',1,95,95);
assert.deepEqual(h.state().mobileTile,{x:2,z:3});assert(!h.state().touchLocked);assert.equal(h.state().commits,0);
h.pan(true);e('pointerdown',3,10,10);e('pointermove',3,90,90);e('pointerup',3,90,90);assert.deepEqual(h.state().mobileTile,{x:2,z:3});assert.equal(h.state().commits,0);
h.pan(false);e('pointerdown',4,45,55);e('pointerup',4,45,55);assert.deepEqual(h.state().mobileTile,{x:4,z:5});assert.equal(h.state().commits,0);
e('pointerdown',5,45,55);e('pointerdown',6,60,55);e('pointercancel',5,45,55);e('pointercancel',6,60,55);assert(!h.state().touchLocked);assert.equal(h.state().commits,0);
h.browse();e('pointerdown',7,15,15);e('pointerup',7,15,15);assert.equal(h.state().commits,1);
assert(Math.abs(h.twist([{x:0,y:0},{x:-10,y:.1}],[{x:0,y:0},{x:-10,y:-.1}]))<.03);
assert(src.includes('build(null,false,mobileTile)'));console.log('Mobile placement gesture regressions passed');

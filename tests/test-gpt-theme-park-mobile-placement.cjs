'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/app.js'),'utf8');
const helpers=src.slice(src.indexOf(' function seedMobileTile('),src.indexOf(' function cameraChange('));
const Input=require('../games/gpt-theme-park/ui/input/gestures.js');
const harness=new Function('Input',`
 let gesture=false,pinchDistance=0,touchLocked=false,mobileTile=null,mobilePan=false,touchSeen=false,pathDrag=null,lastPointer=null;
 let preview=true,placing=true,removing=false,trackEdit=null,moving=null,selected='tree',patrolDraft=null,commits=0,pans=0,zooms=0,rotates=0;
 const M={TILE:1},pointers=new Map(),events={},canvas={getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),addEventListener(k,fn){events[k]=fn},setPointerCapture(){},classList:{add(){},remove(){},toggle(){}}};
 let yaw=0,scale=1;const S={pick(x,y){return {x:scale*(x*Math.cos(yaw)-y*Math.sin(yaw))/10,z:scale*(x*Math.sin(yaw)+y*Math.cos(yaw))/10}},pan(){pans++},zoom(){zooms++},rotate(){rotates++}};
 const active=()=>true,point=e=>({x:e.clientX,y:e.clientY}),tileAt=p=>{if(!p)return null;const w=S.pick(p.x,p.y);return {x:Math.floor(w.x),z:Math.floor(w.z)}},placementActive=()=>placing,mobilePreview=()=>preview;
 const assetHover={clear(){},move(){}},currentTool=()=>null;
 const isPath=()=>false,isLand=()=>false,isQueue=()=>false,equipRideAccess=()=>false,updateGhost=()=>{},invalidate=()=>{},build=()=>{commits++};
 ${helpers}
 Input.connectPointer({canvas,S,pointers,active,assetHover,currentTool,mobilePreview,
  placementActive,tileAt,updateGhost,invalidate,build,isPath,isQueue,equipRideAccess,startMobileDrag,positionMobile,
  input:{get mobileTile(){return mobileTile},set mobileTile(v){mobileTile=v},
   get mobilePan(){return mobilePan},set pathDrag(v){pathDrag=v},get pathDrag(){return pathDrag},
   set lastPointer(v){lastPointer=v},set touchSeen(v){touchSeen=v}}});
 return {send(type,id,x,y,pointerType='touch'){events[type]({pointerId:id,clientX:x,clientY:y,pointerType,button:0,altKey:false,preventDefault(){}})},state:()=>({mobileTile,commits,pans,zooms,rotates }),pan(v){mobilePan=v},browse(){preview=false;placing=false;selected=null},seed:seedMobileTile,view(a,s){yaw=a;scale=s}};
`);
const h=harness(Input),e=(...args)=>h.send(...args);
h.seed();assert.deepEqual(h.state().mobileTile,{x:5,z:5});
e('pointerdown',1,15,25);assert.deepEqual(h.state().mobileTile,{x:5,z:5});
e('pointermove',1,25,35);e('pointerup',1,25,35);
assert.deepEqual(h.state().mobileTile,{x:6,z:6});assert.equal(h.state().commits,0);
e('pointerdown',1,65,35);e('pointermove',1,68,36);assert.deepEqual(h.state().mobileTile,{x:6,z:6},'first contact and small jitter must not move the pinned preview');e('pointerdown',2,90,35);e('pointermove',2,55,50);
assert(h.state().pans&&h.state().zooms&&h.state().rotates);assert.deepEqual(h.state().mobileTile,{x:6,z:6});
e('pointerup',2,55,50);e('pointermove',1,95,95);e('pointerup',1,95,95);
assert.deepEqual(h.state().mobileTile,{x:6,z:6});assert.equal(h.state().commits,0);
h.pan(true);e('pointerdown',3,10,10);e('pointermove',3,90,90);e('pointerup',3,90,90);assert.deepEqual(h.state().mobileTile,{x:6,z:6});assert.equal(h.state().commits,0);
h.pan(false);e('pointerdown',4,45,55);e('pointerup',4,45,55);assert.deepEqual(h.state().mobileTile,{x:6,z:6},'stationary taps never jump the preview');
e('pointerdown',4,80,80);e('pointermove',4,60,70);e('pointerup',4,60,70);assert.deepEqual(h.state().mobileTile,{x:4,z:5},'successive drag starts at current preview, not finger');
h.view(Math.PI/2,2);e('pointerdown',4,30,30);e('pointermove',4,40,30);e('pointerup',4,40,30);assert.deepEqual(h.state().mobileTile,{x:4,z:7},'ground projection respects camera rotation and zoom');
e('pointerdown',5,45,55);e('pointerdown',6,60,55);e('pointercancel',5,45,55);e('pointercancel',6,60,55);assert.equal(h.state().commits,0);
h.browse();e('pointerdown',7,15,15);e('pointerup',7,15,15);assert.equal(h.state().commits,1);
assert(src.includes('build(null,false,mobileTile)'));console.log('Mobile relative placement gesture regressions passed');

'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),M=require('../games/gpt-theme-park/model.js');
const app=fs.readFileSync(path.join(__dirname,'../games/gpt-theme-park/app.js'),'utf8');
const helpers=app.slice(app.indexOf(' const touchUI='),app.indexOf(' // Priority preserves'));
const mobileHelpers=app.slice(app.indexOf(' function mobilePreview(){'),app.indexOf(' function cameraChange('));
const touchState='touchLocked=false,mobileTile=null,mobilePan=false,touchSeen=false,';
const toolWiring=app.slice(app.indexOf(' const placementTools='),app.indexOf(' const placementControls='));
const dispatch=app.slice(app.indexOf(' function build('),app.indexOf(' function commitDemolition('));
const mobileScope='const inPark=true;'+toolWiring+dispatch;
const events=app.slice(app.indexOf(" canvas.addEventListener('pointerdown'"),app.indexOf(" const cursorHint="));
const s=M.defaults();assert(M.place(s,'carousel',10,10).ok);
const start=M.buildingPorts(s.builds[0]).find(p=>p.role==='entrance'),handlers={},pans=[],commits=[],builds=[],zooms=[];
const canvas={addEventListener:(k,fn)=>{handlers[k]=fn},setPointerCapture(){},classList:{toggle(){},remove(){},add(){}}};
const S={project:(x,y,z)=>({x:x*10,y:z*10}),pan:(...v)=>pans.push(v),zoom:v=>zooms.push(v),rotate(){}};
const noop=()=>{};
const ctx={M,S,canvas,ParkPlacementTools:require('../games/gpt-theme-park/ui/placement/tool-registry'),
 assetHover:{clear:noop,move:noop},paintMovePreview:noop,commitMove:noop,commitTrack:noop,
 previewDemolition:noop,commitDemolition:noop,previewLand:noop,previewPath:noop,previewScenery:noop,
 previewBuilding:noop,commitBuilding:(...args)=>builds.push(args),inspectAt:(...args)=>builds.push(args),state:s,visitors:{rides:{rides:new Map()}},rideMarkers:new Map(),patrolDraft:null,choose(){},matchMedia:()=>({matches:true}),occupied:M.occupancy(s),revision:1,active:()=>true,isPath:()=>true,isQueue:()=>true,isLand:()=>false,queueBusy:()=>false,point:e=>({x:e.clientX,y:e.clientY}),tileAt:p=>p?{x:Math.floor(p.x/20),z:Math.floor(p.y/20)}:null,updateGhost(){},invalidate(){},commitPath:(a,b)=>{commits.push([a,b]);const r=M.placeQueue(s,a,b);ctx.occupied=M.occupancy(s);return r.ok?r:null},build:(...v)=>builds.push(v),setCategory(){},undoPoint(){},extendLandStroke(){},console};
vm.runInNewContext('let gesture=false,pinchDistance=0,'+touchState+'pathDrag=null,lastPointer=null,trackEdit=null,moving=null,selected="queue",removing=false;const pointers=new Map();'+helpers+mobileScope+mobileHelpers+events,ctx);
const event=(name,x,z,type='touch',id=1)=>handlers[name]({pointerType:type,pointerId:id,button:0,clientX:x,clientY:z,altKey:false,preventDefault(){}});
const x=(start.x+.5)*20,z=(start.z+.5)*20;
const tapAt=(x,z,type='touch')=>{event('pointerdown',x,z,type);event('pointerup',x,z,type)};
event('pointerdown',40,40);event('pointermove',90,60);event('pointerup',90,60);assert(pans.length&&commits.length===0&&builds.length===0,'drag pans');
tapAt(40,40);assert.equal(commits.length,0,'invalid queue start');
tapAt(x,z);assert.equal(commits.length,0,'first tap only selects start');
event('pointerdown',x,z);event('pointermove',x+45,z+22);event('pointerup',x+45,z+22);assert.equal(commits.length,0,'drag does not build');
event('pointerdown',x,z);event('pointerdown',x+40,z,'touch',2);event('pointermove',x+70,z,'touch',2);event('pointerup',x+70,z,'touch',2);event('pointerup',x,z);assert(zooms.length);assert.equal(commits.length,0);
tapAt(x+45,z+22);assert.deepEqual(JSON.parse(JSON.stringify(commits[0])),[{x:start.x,z:start.z},{x:start.x+2,z:start.z}],'touch end snaps after panning');
tapAt(x+65,z+22,'mouse');assert.equal(commits[1][1].z,start.z+1,'mouse diagonal remains subject to validation');
assert.equal(M.queueInfo(s,M.ownerKey(s.builds[0])).chain.length,3,'invalid diagonal did not build');
tapAt(x+45,z+62,'mouse');assert.deepEqual(JSON.parse(JSON.stringify(commits[2])),[{x:start.x+2,z:start.z},{x:start.x+2,z:start.z+3}],'next click continues from committed tail');
assert.equal(M.queueInfo(s,M.ownerKey(s.builds[0])).chain.length,6);
console.log('Continuous queue gestures: pan, pinch, tap selection, touch snapping, invalid desktop endpoint and continuation passed.');

 // Exercise the actual shortcut helper and pointer handlers with mutable selected tool.
 const accessHandlers={},equipped=[],laid=[],inspected=[],panEvents=[];
 const park=M.defaults();assert(M.place(park,'coaster',10,10,1).ok);
 const ride=park.builds[0],ports=M.buildingPorts(ride),entry=ports.find(p=>p.role==='entrance'),exit=ports.find(p=>p.role==='exit');
 const warning={...entry,kind:'entrance'},marker={getBoundingClientRect:()=>({left:50,right:74,top:80,bottom:104})};
 const rc={...ctx,state:park,occupied:M.occupancy(park),canvas:{...canvas,addEventListener:(k,fn)=>accessHandlers[k]=fn},S:{...S,pan:(...v)=>panEvents.push(v)},visitors:{rides:{rides:new Map([[M.ownerKey(ride),{id:M.ownerKey(ride),warnings:[warning]}]])}},rideMarkers:new Map([[M.ownerKey(ride)+':entrance',marker]]),equipped,laid,inspected};
 const api=vm.runInNewContext('(()=>{let gesture=false,pinchDistance=0,'+touchState+'pathDrag=null,lastPointer=null,trackEdit=null,moving=null,selected=null,removing=false,patrolDraft=null;const pointers=new Map();const isPath=()=>!!selected&&M.items[selected].cat==="paths",isQueue=()=>selected==="queue",isLand=()=>selected==="land",setCategory=()=>{selected=null;pathAnchor=null},choose=id=>{selected=id;pathAnchor=null;equipped.push(id)},commitPath=(a,b)=>{const r=isQueue()?M.placeQueue(state,a,b):M.placePaths(state,selected,a,b);if(!r.ok)return null;occupied=M.occupancy(state);laid.push([a,b]);return r},inspectAt=p=>inspected.push(p);'+helpers+mobileScope+mobileHelpers+events+';return {set:id=>{selected=id;pathAnchor=null},selected:()=>selected,anchor:()=>pathAnchor?.start}})()',rc);
 const click=(x,y,type='mouse')=>{for(const name of ['pointerdown','pointerup'])accessHandlers[name]({pointerType:type,pointerId:1,button:0,clientX:x,clientY:y,altKey:false,preventDefault(){}})};
 const center=t=>[(t.x+.5)*20,(t.z+.5)*20];
 click(...center(entry));assert.equal(api.selected(),'queue');assert.equal(laid.length,0);assert.equal(inspected.length,0);
 assert.deepEqual(JSON.parse(JSON.stringify(api.anchor())),{x:entry.x,z:entry.z},'blue entrance immediately anchors queue');
 api.set(null);click(...center(exit),'touch');assert.equal(api.selected(),'plaza');assert.equal(laid.length,0);
 click(...center(exit));assert.equal(laid.length,0,'first click selects start');click(...center(exit));assert.equal(laid.length,1,'second click lays one tile');
 api.set(null);click(62,92);assert.equal(api.selected(),'queue','floating marker selects queue');
 assert.deepEqual(JSON.parse(JSON.stringify(api.anchor())),{x:entry.x,z:entry.z},'warning anchors real entrance tile');
 click(62,92);assert.equal(laid.length,1,'invalid warning screen tile does not lay queue');
 const tail={x:entry.x+entry.dx*2,z:entry.z+entry.dz*2};
 click(...center(tail));assert.equal(laid.length,2,'one click lays segment after shortcut');
 assert.deepEqual(JSON.parse(JSON.stringify(api.anchor())),tail,'next segment starts at committed tail');
 api.set('tree');click(...center(exit));assert.equal(api.selected(),'tree','non-path tool not interrupted');
 api.set(null);
 for(const [name,xx,yy] of [['pointerdown',...center(entry)],['pointermove',center(entry)[0]+40,center(entry)[1]],['pointerup',center(entry)[0]+40,center(entry)[1]]])accessHandlers[name]({pointerType:'touch',pointerId:1,button:0,clientX:xx,clientY:yy,altKey:false,preventDefault(){}});
 assert.equal(api.selected(),null);assert(panEvents.length);assert.equal(park.builds.length,5);
 console.log('Ride access shortcuts: rotated tiles, warning, touch switch, no accidental placement, same-tool build, pan and other tools passed.');

// RMB orbit shares the pointer handlers, but never consumes a placement cancel.
const orbitHandlers={},turns=[],cancelled=[],undos=[],middlePans=[],normalClicks=[];
const orbitCtx={...ctx,canvas:{...canvas,addEventListener:(k,v)=>orbitHandlers[k]=v},S:{...S,rotate:a=>turns.push(a),pan:(...v)=>middlePans.push(v)},cancelled,undos,normalClicks};
const orbit=vm.runInNewContext('(()=>{let gesture=false,pinchDistance=0,'+touchState+'pathDrag=null,lastPointer=null,trackEdit=null,moving=null,selected=null,removing=false,patrolDraft=null;const pointers=new Map();const isPath=()=>selected==="queue",isQueue=()=>isPath(),isLand=()=>selected==="land",setCategory=()=>{cancelled.push(1);selected=null;moving=null;removing=false},undoPoint=()=>undos.push(1),inspectAt=p=>normalClicks.push(p);'+helpers+mobileScope+mobileHelpers+events+';return {mode:m=>{selected=m==="placement"?"burger":null;moving=m==="move"?{build:{id:"bench"}}:null;trackEdit=m==="track"?{}:null;removing=m==="remove";patrolDraft=m==="patrol"?{}:null}}})()',orbitCtx);
const mouse=(name,x,y,button=2)=>orbitHandlers[name]({pointerType:'mouse',pointerId:1,button,clientX:x,clientY:y,altKey:false,preventDefault(){}});
const drag=(button=2)=>{mouse('pointerdown',100,100,button);mouse('pointermove',150,110,button);mouse('pointerup',150,110,button)};
const tap=()=>{mouse('pointerdown',100,100);mouse('pointerup',100,100)};
drag();assert.equal(turns.length,1);assert.equal(turns[0],.4);tap();assert.equal(turns.length,1);assert.equal(normalClicks.length,0);
for(const m of ['placement','move','track','remove','patrol']){orbit.mode(m);const before=turns.length;drag();assert.equal(turns.length,before+1,m+' right drag must orbit without cancelling')}
for(const m of ['placement','move','remove']){orbit.mode(m);tap()}
assert.equal(cancelled.length,3);orbit.mode('track');tap();assert.equal(undos.length,1);
orbit.mode('normal');drag(1);assert.equal(middlePans.length,1);
console.log('RMB orbit, normal click, construction cancel, track undo, patrol exclusion and middle pan passed.');

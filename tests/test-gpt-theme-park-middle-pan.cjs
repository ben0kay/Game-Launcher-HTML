'use strict';
const assert=require('node:assert/strict');
const Input=require('../games/gpt-theme-park/ui/input/gestures.js');
function run(Input,assert){
 for(const mode of ['normal','building','paving','scenery','demolition','direct-editor']){
  const events={},pointers=new Map(),pans=[],turns=[],builds=[],drags=[],rotations=[],input={};
  const canvas={addEventListener(k,fn){events[k]=fn},setPointerCapture(){},classList:{add(){},remove(){},toggle(){}}};
  const tool=mode==='scenery'||mode==='demolition'||mode==='direct-editor'?{directDrag:mode==='direct-editor',dragStart(){drags.push('start');return {start:{x:1,z:1}}},dragMove(){drags.push('move')},dragCommit(){drags.push('commit')},dragCancel(){drags.push('cancel')}}:mode==='normal'?null:{};
  const noop=()=>{};
  Input.connectPointer({canvas,S:{pan:(...d)=>pans.push(d),rotate:n=>turns.push(n),zoom:noop},pointers,input,isInPark:()=>true,active:()=>true,assetHover:{hold:noop,clear:noop,move:noop},cameraChange:fn=>fn(),placementActive:()=>mode!=='normal',mobilePreview:()=>false,currentTool:()=>tool,updateGhost:noop,invalidate:noop,rotateBuild:n=>rotations.push(n),isQueue:()=>false,isPath:()=>mode==='paving',tileAt:()=>({x:1,z:1}),equipRideAccess:()=>false,build:()=>builds.push(1),cancelPlacement:noop});
  const send=(name,x,y,button=1)=>events[name]({pointerType:'mouse',pointerId:1,button,buttons:name==='pointerup'?0:button===1?4:button===2?2:1,clientX:x,clientY:y,altKey:false,timeStamp:100,preventDefault(){}});
  send('pointerdown',100,100);send('pointermove',300,135);send('pointerup',300,135);
  assert(pans.length===1&&pans[0][0]===200&&pans[0][1]===35,mode+' middle pans');
  assert(!turns.length&&!builds.length&&!drags.length&&!rotations.length&&!pointers.size&&!input.pathDrag,mode+' no construction or rotation');
  assert(input.lastPointer.x===300&&input.lastPointer.y===135,mode+' preview resumes on release');
  send('pointerdown',300,135);send('pointercancel',300,135);
  assert(input.lastPointer===null&&!pointers.size,mode+' cancel clears gesture');
  if(mode==='scenery'||mode==='demolition'||mode==='direct-editor'){
   send('pointerdown',100,100,0);send('pointermove',150,120,0);send('pointerup',150,120,0);
   assert(drags.join(',')==='start,move,commit',mode+' left drag still commits');
  }
  send('pointerdown',100,100,2);send('pointermove',150,120,2);send('pointerup',150,120,2);
  assert(turns.length===1,mode+' right drag still rotates camera');
 }
}
run(Input,assert);
console.log('Middle mouse pan and unchanged construction gestures passed.');

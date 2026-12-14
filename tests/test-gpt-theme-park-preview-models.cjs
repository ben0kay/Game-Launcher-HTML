'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm');
const source=require('./helpers/gpt-theme-park-scene.cjs'),M=source.globals.ParkModel;
let uploads=0,faces=0;
const gl=new Proxy({getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:(_p,k)=>k,createBuffer:()=>({}),bufferData:()=>uploads++,getContextAttributes:()=>({stencil:true}),isContextLost:()=>false},{get:(o,k)=>o[k]??(()=>{})});
const canvas={clientWidth:1280,clientHeight:720,getContext:()=>gl,getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720}),addEventListener(){}};
const S=vm.runInNewContext(source()+'\nParkScene;', {document:{getElementById:id=>id==='world'?canvas:{hidden:true}},window:{devicePixelRatio:1},...source.globals,console});
assert(S.available);
const preview={width:256,height:160,getContext:()=>({clearRect(){},beginPath(){},moveTo(x,y){assert(Number.isFinite(x)&&Number.isFinite(y));assert(x>=0&&x<=256&&y>=0&&y<=160)},lineTo(x,y){assert(Number.isFinite(x)&&Number.isFinite(y));assert(x>=0&&x<=256&&y>=0&&y<=160)},closePath(){},fill(){faces++}})};
const before=uploads;
for(const id of Object.values(M.catalogue).flatMap(c=>c.ids)){
 faces=0;let count=null;const result=S.preview({id,x:0,z:0,rot:0},preview,n=>count=n);assert.equal(count,faces,id+' triangle count matches actual preview');
 if(M.items[id].capabilities?.placement==='landPurchase'){assert.equal(result,false);assert.equal(faces,0)}
 else {assert.equal(result,true,id);assert(faces>0,id+' preview is empty')}
}
assert.equal(uploads,before,'CPU previews must not upload GPU buffers');
console.log('All registered model thumbnails fit canvas; nonvisual land returns false; no GPU uploads.');

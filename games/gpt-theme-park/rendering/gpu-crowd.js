'use strict';
// Experimental WebGL1 instancing: exact local position/color templates in a
// bounded float atlas, shared vertex-index streams, compact per-instance pose.
const ParkGpuCrowd=(()=>{
 const PAGE_SIZE=32,STRIDE=8,BUDGET=96*1048576;
 const vertex=`precision highp float;
 attribute float aVertex; attribute vec4 aPose,aWalk;
 uniform highp sampler2D uAtlas; uniform vec2 uAtlasSize,uScale,uOffset; uniform vec4 uClip;
 uniform vec3 uRight,uUp,uForward,uCenter,uAmbient;
 varying mediump vec3 vColor;
 void main(){
  float x=(aVertex+0.5)/uAtlasSize.x;
  vec3 p=texture2D(uAtlas,vec2(x,(aWalk.w*2.0+0.5)/uAtlasSize.y)).xyz;
  vec3 col=texture2D(uAtlas,vec2(x,(aWalk.w*2.0+1.5)/uAtlasSize.y)).xyz;
  if(aWalk.z>0.0 && p.y<aWalk.z)
   p.z+=(p.x<0.0?aWalk.y:aWalk.x)*(1.0-p.y/aWalk.z);
  float c=cos(aPose.w),s=sin(aPose.w);
  vec3 d=vec3(aPose.x+p.x*c+p.z*s,aPose.y+p.y,aPose.z-p.x*s+p.z*c)-uCenter;
  float depth=-dot(d,uForward);gl_Position=vec4(dot(d,uRight)*uScale.x+uOffset.x,dot(d,uUp)*uScale.y+uOffset.y,depth*uClip.x+uClip.y,depth*uClip.z+uClip.w);
  vColor=col*uAmbient;
 }`;
 const fragment='precision mediump float; varying mediump vec3 vColor; void main(){gl_FragColor=vec4(vColor,1.0);}';
 const supportedPose=g=>!g.rideBasis&&g.stage!=='riding'&&g.stage!=='resting'&&g.shopSeat==null&&Number.isFinite(g.x)&&Number.isFinite(g.z)&&Number.isFinite(g.heading)&&Number.isFinite(g.scale)&&g.scale>0&&Number.isFinite(g.y??0);
 function create(gl,buffers,{vertexStride=10,budget=BUDGET}={}){
  let ext=null,maxSize=0,program=null,loc=null,instanceBuffer=null,atlasBytes=0,failed=false,validated=false;
  const groups=new Map(),accepted=new Set(),candidates=new Map(),batches=[];
  let instances=new Float32Array(0),scratch=new Float32Array(0);
  function initialize(){
   if(failed)return false;if(program)return true;
   const stages=[];
   try{
    ext=gl.getExtension('ANGLE_instanced_arrays');
    if(!ext||typeof ext.drawArraysInstancedANGLE!=='function'||!gl.getExtension('OES_texture_float')||gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)<1||gl.getParameter(gl.MAX_VERTEX_ATTRIBS)<3)throw Error('Instancing or float vertex textures unavailable');
    maxSize=gl.getParameter(gl.MAX_TEXTURE_SIZE);if(!(maxSize>=64))throw Error('Texture capacity unavailable');
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
     const sh=gl.createShader(type);if(!sh)throw Error('Shader allocation failed');stages.push(sh);gl.shaderSource(sh,source);gl.compileShader(sh);
     if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    }
    program=gl.createProgram();if(!program)throw Error('Program allocation failed');
    for(const sh of stages)gl.attachShader(program,sh);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    loc={};for(const k of ['aVertex','aPose','aWalk']){loc[k]=gl.getAttribLocation(program,k);if(loc[k]<0)throw Error('Missing '+k)}
    for(const k of ['uAtlas','uAtlasSize','uScale','uOffset','uRight','uUp','uForward','uCenter','uAmbient','uClip'])loc[k]=gl.getUniformLocation(program,k);
    instanceBuffer=buffers.createBuffer();if(!instanceBuffer)throw Error('Buffer allocation failed');return true;
   }catch(error){if(program)gl.deleteProgram(program);program=null;failed=true;return false}
   finally{for(const sh of stages)gl.deleteShader(sh)}
  }
  function releasePage(page){gl.deleteTexture(page.texture);atlasBytes-=page.bytes}
  function clear(){
   for(const group of groups.values()){for(const page of group.pages)releasePage(page);buffers.releaseBuffer(group.index)}
   groups.clear();candidates.clear();accepted.clear();batches.length=0;atlasBytes=0;
   if(instanceBuffer){buffers.releaseBuffer(instanceBuffer);instanceBuffer=null}
   if(program){gl.deleteProgram(program);program=null}validated=false;
   instances=new Float32Array(0);scratch=new Float32Array(0);
  }
  function prune(active){
   for(const [n,g] of groups){
    for(const [template,e] of g.entries)if(!active.has(e.id)){e.page.free.push(e.slot);e.page.used--;g.entries.delete(template)}
    for(let i=g.pages.length-1;i>=0;i--)if(!g.pages[i].used){releasePage(g.pages[i]);g.pages.splice(i,1)}
    if(!g.pages.length){buffers.releaseBuffer(g.index);groups.delete(n)}
   }
  }
  function groupFor(n){
   let group=groups.get(n);if(group)return group;
   const index=buffers.createBuffer();if(!index)return null;
   const data=new Float32Array(n);for(let i=0;i<n;i++)data[i]=i;
   buffers.bufferUpload(index,data,gl.STATIC_DRAW);
   group={n,index,pages:[],entries:new Map()};groups.set(n,group);return group;
  }
  function newPage(group){
   const height=2*PAGE_SIZE,bytes=group.n*height*16;
   if(atlasBytes+bytes>budget)return null;
   const texture=gl.createTexture();if(!texture)return null;
   gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,texture);
   for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST);
   for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,group.n,height,0,gl.RGBA,gl.FLOAT,null);
   if(gl.getError()!==gl.NO_ERROR){gl.deleteTexture(texture);return null}
   const page={texture,height,bytes,used:0,free:Array.from({length:PAGE_SIZE},(_,i)=>PAGE_SIZE-1-i),people:[]};
   group.pages.push(page);atlasBytes+=bytes;return page;
  }
  function entry(group,t,g,prof){
   let e=group.entries.get(t);if(e)return e;
   const page=group.pages.find(p=>p.free.length)||newPage(group);if(!page)return null;
   const n=group.n,length=n*8;if(scratch.length<length)scratch=new Float32Array(length);
   for(let i=0,j=0;i<n;i++,j+=vertexStride){
    const o=i*4,c=(n+i)*4;
    scratch[o]=t[j];scratch[o+1]=t[j+1];scratch[o+2]=t[j+2];scratch[o+3]=1;
    scratch[c]=t[j+3];scratch[c+1]=t[j+4];scratch[c+2]=t[j+5];scratch[c+3]=1;
   }
   const slot=page.free.pop();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,page.texture);
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,slot*2,n,2,gl.RGBA,gl.FLOAT,scratch.subarray(0,length));
   if(gl.getError()!==gl.NO_ERROR){page.free.push(slot);return null}
   prof?.count('uploadBytes',length*4);prof?.count('gpuTemplateUploadBytes',length*4);
   page.used++;e={page,slot,id:g.id};group.entries.set(t,e);return e;
  }
  function prepare(people,templates,active,animate,prof){
   accepted.clear();batches.length=0;candidates.clear();
   if(!initialize()){prof?.count('gpuUnavailable',1);return accepted}
   prune(active);
   for(const group of groups.values())for(const page of group.pages)page.people.length=0;
   for(let i=0;i<people.length;i++){
    const g=people[i],t=templates[i],n=t.length/vertexStride;
    if(!supportedPose(g)||!Number.isInteger(n)||n<3||n>maxSize)continue;
    if(!candidates.has(n))candidates.set(n,[]);candidates.get(n).push(i);
   }
   try{
    for(const [n,ids] of candidates){
     if(ids.length<2)continue;
     const group=groupFor(n);if(!group)continue;
     for(const i of ids){const g=people[i],e=entry(group,templates[i],g,prof);if(e)e.page.people.push({g,slot:e.slot})}
     for(const page of group.pages)if(page.people.length>=2){batches.push({group,page});for(const {g} of page.people)accepted.add(g)}
    }
   }catch(error){clear();failed=true;prof?.count('gpuUnavailable',1)}
   finally{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0)}
   prof?.count('gpuAtlasBytes',atlasBytes);prof?.count('gpuInstances',accepted.size);prof?.count('gpuBatches',batches.length);
   return accepted;
  }
  function draw(view,width,height,ambient,animate,prof,restoreProgram){
   if(!batches.length||!program)return {triangles:0,drawCalls:0};
   let triangles=0,drawCalls=0,drawFailed=false;const mark=prof?.mark();
   try{
    gl.useProgram(program);view.applyProjection(gl,loc,false,width,height);gl.uniform3f(loc.uAmbient,...ambient);gl.uniform1i(loc.uAtlas,1);
    gl.activeTexture(gl.TEXTURE1);
    for(const {group,page} of batches){
     const count=page.people.length,needed=count*STRIDE;
     if(instances.length<needed)instances=new Float32Array(Math.max(needed,instances.length*2,256));
     let o=0;
     for(const {g,slot} of page.people){
      const walking=animate&&g.mobility!=='wheelchair'&&Number.isFinite(g.walk),phase=walking?Math.sin(g.walk):0;
      instances[o++]=g.x;instances[o++]=(g.y||0)+.10+Math.abs(phase)*.055;instances[o++]=g.z;instances[o++]=g.heading;
      instances[o++]=phase*.11;instances[o++]=walking?Math.sin(g.walk+Math.PI)*.11:0;instances[o++]=walking?.48*g.scale:0;instances[o++]=slot;
     }
     const data=instances.subarray(0,needed),uploadMark=prof?.mark();buffers.bufferUpload(instanceBuffer,data,gl.DYNAMIC_DRAW);prof?.end('gpuInstanceUpload',uploadMark);prof?.count('gpuInstanceUploadBytes',data.byteLength);
     gl.bindTexture(gl.TEXTURE_2D,page.texture);gl.uniform2f(loc.uAtlasSize,group.n,page.height);
     gl.bindBuffer(gl.ARRAY_BUFFER,group.index);gl.enableVertexAttribArray(loc.aVertex);gl.vertexAttribPointer(loc.aVertex,1,gl.FLOAT,false,4,0);ext.vertexAttribDivisorANGLE(loc.aVertex,0);
     gl.bindBuffer(gl.ARRAY_BUFFER,instanceBuffer);
     for(const [key,offset] of [['aPose',0],['aWalk',16]]){const a=loc[key];gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,4,gl.FLOAT,false,32,offset);ext.vertexAttribDivisorANGLE(a,1)}
     ext.drawArraysInstancedANGLE(gl.TRIANGLES,0,group.n,count);triangles+=group.n*count/3;drawCalls++;
    }
    if(!validated){if(gl.getError()!==gl.NO_ERROR)throw Error('GPU crowd draw validation failed');validated=true}
   }catch(error){drawFailed=true;failed=true}
   finally{
    for(const key of ['aVertex','aPose','aWalk']){ext.vertexAttribDivisorANGLE(loc[key],0);gl.disableVertexAttribArray(loc[key])}
    gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(restoreProgram);prof?.end('gpuDraw',mark);
   }
   if(drawFailed)clear();return {triangles,drawCalls,failed:drawFailed};
  }
  return {prepare,draw,clear,get atlasBytes(){return atlasBytes}};
 }
 return {create,supportedPose,vertex,fragment,PAGE_SIZE,STRIDE,BUDGET};
})();
if(typeof module!=='undefined')module.exports=ParkGpuCrowd;

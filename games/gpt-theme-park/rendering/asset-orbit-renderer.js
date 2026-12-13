'use strict';
// An independent, demand-drawn WebGL model inspection viewport. No park state.
const ParkAssetOrbitRenderer=(()=>{
 const STRIDE=10,TAU=Math.PI*2,MIN_ZOOM=.45,MAX_ZOOM=8;
 const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 function bounds(data){
  if(!data||!data.length||data.length%(STRIDE*3))return null;
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let i=0;i<data.length;i++){
   if(!Number.isFinite(data[i]))return null;
   const a=i%STRIDE;if(a<3){min[a]=Math.min(min[a],data[i]);max[a]=Math.max(max[a],data[i]);}
  }
  const center=min.map((v,i)=>(v+max[i])/2);
  const radius=Math.max(.25,Math.hypot(...max.map((v,i)=>(v-min[i])/2)));
  return {center,radius};
 }
 function camera(yaw=.58,pitch=.65,zoom=1){
  yaw=((yaw%TAU)+TAU)%TAU;pitch=clamp(pitch,-Math.PI/2+.01,Math.PI/2-.01);
  const c=Math.cos(yaw),s=Math.sin(yaw),ce=Math.cos(pitch),se=Math.sin(pitch);
  return {yaw,pitch,zoom:clamp(zoom,MIN_ZOOM,MAX_ZOOM),right:[c,0,-s],up:[-s*se,ce,-c*se],forward:[s*ce,se,c*ce]};
 }
 function create(canvas,data){
  const fit=bounds(data);if(!fit)return null;
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,stencil:false,premultipliedAlpha:false});
  if(!gl)return null;
  let program=null,buffer=null,vert=null,frag=null,disposed=false;
  function dispose(){
   if(disposed)return;disposed=true;
   if(buffer)gl.deleteBuffer(buffer);
   if(program)gl.deleteProgram(program);
   if(vert)gl.deleteShader(vert);
   if(frag)gl.deleteShader(frag);
   gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
  function shader(type,source){
   const sh=gl.createShader(type);if(!sh)throw Error('Preview shader unavailable');
   gl.shaderSource(sh,source);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);throw Error('Preview shader compilation failed');}
   return sh;
  }
  try{
   vert=shader(gl.VERTEX_SHADER,`
attribute vec3 aPos;attribute vec3 aColor;attribute vec3 aNormal;
uniform vec3 uCenter,uRight,uUp,uForward;uniform vec2 uScale;uniform float uDepth;
varying mediump vec3 vColor;
void main(){
 vec3 p=aPos-uCenter;
 gl_Position=vec4(dot(p,uRight)*uScale.x,dot(p,uUp)*uScale.y,-dot(p,uForward)*uDepth,1.0);
 float light=.68+.32*max(0.0,dot(normalize(aNormal),normalize(vec3(-.45,.85,.32))));
 vColor=aColor*light;
}`);
   frag=shader(gl.FRAGMENT_SHADER,'precision mediump float;varying mediump vec3 vColor;void main(){gl_FragColor=vec4(vColor,1.0);}');
   program=gl.createProgram();if(!program)throw Error('Preview program unavailable');
   gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
   if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Preview program link failed');
   gl.deleteShader(vert);vert=null;gl.deleteShader(frag);frag=null;
   buffer=gl.createBuffer();if(!buffer)throw Error('Preview buffer unavailable');
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,data instanceof Float32Array?data:new Float32Array(data),gl.STATIC_DRAW);
   gl.useProgram(program);
   for(const [key,offset] of [['aPos',0],['aColor',12],['aNormal',24]]){
    const loc=gl.getAttribLocation(program,key);if(loc<0)throw Error('Preview attribute unavailable');
    gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,STRIDE*4,offset);
   }
   const loc=Object.fromEntries(['uCenter','uRight','uUp','uForward','uScale','uDepth'].map(k=>[k,gl.getUniformLocation(program,k)]));
   gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
   gl.uniform3fv(loc.uCenter,fit.center);gl.uniform1f(loc.uDepth,.90/fit.radius);
   const count=data.length/STRIDE;
   // Do not close over the source vertex data after upload.
   data=null;
   function draw(state,width,height,dpr=1){
    if(disposed||gl.isContextLost()||!(width>0&&height>0))return false;
    const ratio=Math.min(2,Math.max(1,dpr),1600/Math.max(width,height));
    const w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));
    if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const scale=.86*state.zoom/fit.radius,aspect=w/h;
    gl.uniform2f(loc.uScale,scale/Math.max(1,aspect),scale*Math.min(1,aspect));
    gl.uniform3fv(loc.uRight,state.right);gl.uniform3fv(loc.uUp,state.up);gl.uniform3fv(loc.uForward,state.forward);
    gl.drawArrays(gl.TRIANGLES,0,count);return true;
   }
   return {draw,dispose};
  }catch(error){dispose();return null;}
 }
 return {create,bounds,camera};
})();
if(typeof module!=='undefined')module.exports=ParkAssetOrbitRenderer;

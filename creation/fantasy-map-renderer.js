'use strict';
// FMS-04: independent indexed heightfield renderer; world generation is unchanged.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusFantasy3D=api;})(typeof globalThis!=='undefined'?globalThis:this,function rendererFactory(){
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 function surface(m,i){return m.oceanMask[i]?0:m.lakeMask[i]?Math.max(0,m.filledElevation[i]):Math.max(0,m.elevation[i])}
 function strideFor(width,zoom,quality="auto"){if(quality==="high")return 1;if(quality==="low")return Math.max(1,Math.ceil(width/192));return Math.max(1,Math.ceil(width/(zoom>=3?768:zoom>=1.65?384:192)))}
 function mesh(m,stride=1){
  const w=m.width,h=m.height,base=w*.15,step=Math.max(1,Math.floor(stride)),axis=n=>{const a=[];for(let i=0;i<n-1;i+=step)a.push(i);a.push(n-1);return a},xs=axis(w),zs=axis(h),nx=xs.length,rows=Math.max(2,Math.floor(65535/nx)),bands=[];let triangles=0,vertices=0;
  for(let start=0;start<zs.length-1;start+=rows-1){
   const end=Math.min(zs.length,start+rows),nz=end-start,v=new Float32Array(nx*nz*5),indices=new Uint16Array((nx-1)*(nz-1)*6);let p=0,k=0;
   for(let r=start;r<end;r++)for(const x of xs){const z=zs[r],i=z*w+x,L=Math.max(0,x-1),R=Math.min(w-1,x+1),U=Math.max(0,z-1),D=Math.min(h-1,z+1),dx=(surface(m,z*w+R)-surface(m,z*w+L))*base/Math.max(1,R-L),dz=(surface(m,D*w+x)-surface(m,U*w+x))*base/Math.max(1,D-U);v[p++]=x;v[p++]=surface(m,i)*base;v[p++]=z;v[p++]=dx;v[p++]=dz}
   for(let r=0;r<nz-1;r++)for(let x=0;x<nx-1;x++){const a=r*nx+x,b=a+1,c=a+nx,d=c+1;indices[k++]=a;indices[k++]=c;indices[k++]=b;indices[k++]=b;indices[k++]=c;indices[k++]=d}
   bands.push({vertices:v,indices});triangles+=indices.length/3;vertices+=v.length/5;
  }
  return {bands,triangles,vertices,stride:step,columns:nx,rows:zs.length};
 }
 function camera(m,w,h,s={}){
  const yaw=Number.isFinite(s.yaw)?s.yaw:0,pitch=clamp(Number.isFinite(s.pitch)?s.pitch:1.03,.28,1.56),zoom=clamp(Number(s.zoom)||1,.5,12),a=Math.sin(yaw),b=Math.cos(yaw),c=Math.sin(pitch),d=Math.cos(pitch),width=m.width-1,height=m.height-1,extent=Math.hypot(width,height),scale=Math.min(w/(extent+width*.08),h/(extent+width*.08))*1.12*zoom;
  return {right:[b,0,-a],up:[-a*c,d,-b*c],forward:[a*d,c,b*d],center:[width/2,0,height/2],scale:[2*scale/Math.max(1,w),2*scale/Math.max(1,h),1/(extent+width*.5)],offset:[2*(s.px||0)/Math.max(1,w),-2*(s.py||0)/Math.max(1,h)],pixels:scale,exaggeration:clamp(Number(s.exaggeration)||1,.25,2)};
 }
 function project(m,w,h,s,x,y,z){const c=camera(m,w,h,s),q=[x-c.center[0],y*c.exaggeration,z-c.center[2]],dot=a=>a.reduce((sum,v,i)=>sum+v*q[i],0);return {x:w/2+dot(c.right)*c.pixels+(s.px||0),y:h/2-dot(c.up)*c.pixels+(s.py||0)}}
 // Approximate picking against the full-resolution heightfield (not the decimated visual mesh).
 function pick(m,w,h,s,x,y){const c=camera(m,w,h,s),u=(x-w/2-(s.px||0))/c.pixels,v=-(y-h/2-(s.py||0))/c.pixels,o=c.center.map((n,i)=>n+c.right[i]*u+c.up[i]*v),f=c.forward,top=m.width*.15*c.exaggeration+.1;
  const sample=Y=>{const t=(Y-o[1])/f[1],X=o[0]+f[0]*t,Z=o[2]+f[2]*t;if(X<0||Z<0||X>m.width-1||Z>m.height-1)return null;const i=Math.round(Z)*m.width+Math.round(X);return {i,gap:Y-surface(m,i)*m.width*.15*c.exaggeration}};
  for(let k=0;k<=120;k++){const Y=top*(1-k/120),p=sample(Y);if(p&&p.gap<=.001)return p.i}return -1;
 }
 function create(canvas){
  const gl=canvas.getContext("webgl",{alpha:false,antialias:true,depth:true});if(!gl)return null;
  function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const msg=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(msg||"Shader failed")}return s}
  const vs=shader(gl.VERTEX_SHADER,"attribute vec3 position;attribute vec2 slope;uniform vec3 center,right,up,forward,scale;uniform vec2 offset,dimensions;uniform float exaggeration;varying vec2 uv;varying vec3 normal;void main(){vec3 q=vec3(position.x,position.y*exaggeration,position.z)-center;gl_Position=vec4(dot(q,right)*scale.x+offset.x,dot(q,up)*scale.y+offset.y,-dot(q,forward)*scale.z,1.0);uv=(position.xz+vec2(0.5))/dimensions;normal=normalize(vec3(-slope.x*exaggeration,1.0,-slope.y*exaggeration));}");
  const fs=shader(gl.FRAGMENT_SHADER,"precision mediump float;uniform sampler2D atlas;uniform float grid;varying vec2 uv;varying vec3 normal;void main(){vec3 c=texture2D(atlas,uv).rgb;float light=0.73+0.35*max(0.0,dot(normalize(normal),normalize(vec3(-0.65,1.0,-0.45))));vec2 q=fract(uv*vec2(12.0,8.0));float edge=1.0-step(0.012,min(min(q.x,1.0-q.x),min(q.y,1.0-q.y)));gl_FragColor=vec4(mix(c*light,vec3(0.75,0.85,0.9),edge*grid*0.28),1.0);}");
  const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||"WebGL link failed");
  const pos=gl.getAttribLocation(program,"position"),slope=gl.getAttribLocation(program,"slope"),u=Object.fromEntries(["center","right","up","forward","scale","offset","dimensions","exaggeration","atlas","grid"].map(k=>[k,gl.getUniformLocation(program,k)])),texture=gl.createTexture(),cache=new Map();let world=null,textureReady=false;
  function clear(){for(const m of cache.values())for(const b of m.bands){gl.deleteBuffer(b.v);gl.deleteBuffer(b.i)}cache.clear()}
  function setWorld(m,raster){if(world!==m){clear();world=m}gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,raster);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);textureReady=true}
  function getMesh(stride){if(cache.has(stride))return cache.get(stride);const m=mesh(world,stride),bands=m.bands.map(b=>{const v=gl.createBuffer(),i=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,b.vertices,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,b.indices,gl.STATIC_DRAW);return {v,i,count:b.indices.length}}),gpu={bands,triangles:m.triangles,vertices:m.vertices,stride};cache.set(stride,gpu);return gpu}
  function draw(s){if(gl.isContextLost()||!world||!textureReady)return null;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return null;const dpr=Math.min(globalThis.devicePixelRatio||1,2),W=Math.max(1,Math.round(w*dpr)),H=Math.max(1,Math.round(h*dpr));if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
   const c=camera(world,w,h,s),m=getMesh(strideFor(world.width,s.zoom,s.quality));gl.viewport(0,0,W,H);gl.clearColor(.045,.085,.13,1);gl.clearDepth(1);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);for(const k of ["center","right","up","forward","scale"])gl.uniform3fv(u[k],c[k]);gl.uniform2fv(u.offset,c.offset);gl.uniform2f(u.dimensions,world.width,world.height);gl.uniform1f(u.exaggeration,c.exaggeration);gl.uniform1f(u.grid,s.grid?1:0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(u.atlas,0);gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(slope);
   for(const b of m.bands){gl.bindBuffer(gl.ARRAY_BUFFER,b.v);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(slope,2,gl.FLOAT,false,20,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.i);gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_SHORT,0)}return {triangles:m.triangles,vertices:m.vertices,stride:m.stride};
  }
  return {setWorld,draw};
 }
 return {surface,strideFor,mesh,camera,project,pick,create};
});

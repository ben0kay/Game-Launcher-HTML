'use strict';
// DUN-04: pure tile-derived mesh and independent WebGL renderer; one tile = one preview unit.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusDungeon3D=api;})(typeof globalThis!=='undefined'?globalThis:this,function factory(){
 const kits={medieval:["#827b70","#b3a48d",.25,.17,"arch",.42],station:["#67899e","#b7d8e5",.16,.12,"bulkhead",.28],bunker:["#788076","#a9b2a0",.34,.20,"heavy",.46],cavern:["#806b5c","#a48c72",.29,.17,"rock",.47],industrial:["#82776c","#c2ac89",.19,.14,"beam",.33],temple:["#ae956c","#e2c697",.30,.19,"arch",.48]};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 function build(map,o={}){
  const n=map.size,t=map.tiles,owner=map.owner,[wc,tc,thick,postSize,style,colSize]=kits[map.settings.theme]||kits.medieval,palette=o.palette||["#18212c","#77756c","#555653","#c6bba3"],height=clamp(Number(o.height)||3,1.5,6),cut=o.cut!==false,wallH=cut?Math.min(.65,height):height,roof=!cut&&!!o.roof,buf=[],stats={floorTiles:0,wallEdges:0,doorways:0,pillars:0,ceilingTiles:0,triangles:0},wall=rgb(wc),trim=rgb(tc),floor=[rgb(palette[1]),rgb(palette[2])];
  function quad(a,b,c,d,color,light=1){const col=color.map(x=>clamp(x*light,0,1));for(const p of [a,b,c,a,c,d])buf.push(...p,...col)}
  function box(x,z,w,d,y,h,color){if(w<=0||d<=0||h<=0)return;const X=x+w,Z=z+d,Y=y+h;quad([x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z],color,1.08);quad([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],color,.72);quad([X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z],color,.83);quad([X,y,Z],[x,y,Z],[x,Y,Z],[X,Y,Z],color,.94);quad([x,y,Z],[x,y,z],[x,Y,z],[x,Y,Z],color,.66)}
  function plane(x,z,w,d,y,color){quad([x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],color)}
  const at=(x,z)=>x<0||z<0||x>=n||z>=n?0:t[z*n+x],own=(x,z)=>x<0||z<0||x>=n||z>=n?0:owner[z*n+x];
  // Merge consecutive same-kind floor tiles and boundary runs.
  for(let z=0;z<n;z++)for(let x=0;x<n;){const v=at(x,z);if(!v){x++;continue}let end=x+1;while(end<n&&at(end,z)===v)end++;const w=end-x;plane(x,z,w,1,0,floor[v-1]);stats.floorTiles+=w;if(roof){plane(x,z,w,1,height+.04,wall.map(x=>x*.75));stats.ceilingTiles+=w}x=end}
  function boundary(a,b,oa,ob){if(Boolean(a)!==Boolean(b))return "wall:"+(a?1:0);if((a===1&&b===2)||(a===2&&b===1))return "door:"+(oa||ob);return ""}
  function along(axis,edge,start,len,t,y,h,col){if(axis===0)box(start,edge-t/2,len,t,y,h,col);else box(edge-t/2,start,t,len,y,h,col)}
  for(const axis of [0,1])for(let edge=0;edge<=n;edge++){let start=0;const sample=i=>axis===0?boundary(at(i,edge-1),at(i,edge),own(i,edge-1),own(i,edge)):boundary(at(edge-1,i),at(edge,i),own(edge-1,i),own(edge,i));while(start<n){const kind=sample(start);if(!kind){start++;continue}let end=start+1;while(end<n&&sample(end)===kind)end++;const len=end-start;
   if(kind.startsWith("wall")){stats.wallEdges+=len;along(axis,edge,start,len,thick,0,wallH,wall);along(axis,edge,start,len,thick+.06,wallH-.1,.1,trim)}
   else if(o.doors!==false){stats.doorways++;const post=Math.min(postSize,len*.15),h=cut?Math.min(.9,height):height;along(axis,edge,start,post,thick+.07,0,h,trim);along(axis,edge,end-post,post,thick+.07,0,h,trim);if(!cut){const lintel=Math.min(.34,height*.18);along(axis,edge,start,len,thick+.07,height-lintel,lintel,trim);if(style==="arch"&&len>=2){const step=Math.min(.35,len*.13);along(axis,edge,start+post,step,thick+.04,height-lintel-.24,.24,trim);along(axis,edge,end-post-step,step,thick+.04,height-lintel-.24,.24,trim)}if(style==="bulkhead"||style==="heavy")along(axis,edge,start,len,thick+.15,height-.13,.13,wall)}}
   start=end;
  }}
  if(o.pillars!==false)for(const r of map.rooms){if(r.w<8||r.h<8)continue;for(const [x,z] of [[r.x+2,r.y+2],[r.x+r.w-3,r.y+2],[r.x+2,r.y+r.h-3],[r.x+r.w-3,r.y+r.h-3]]){let clear=true;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(own(x+dx,z+dz)!==r.id)clear=false;if(!clear||Math.abs(x-r.cx)+Math.abs(z-r.cy)<3)continue;const w=colSize,h=cut?Math.min(1.1,height):height;box(x+.5-w/2,z+.5-w/2,w,w,0,h,wall);box(x+.5-w*.65,z+.5-w*.65,w*1.3,w*1.3,0,.14,trim);if(!cut)box(x+.5-w*.65,z+.5-w*.65,w*1.3,w*1.3,height-.15,.15,trim);stats.pillars++}}
  stats.triangles=buf.length/18;return {vertices:new Float32Array(buf),stats};
 }
 function camera(size,w,h,s={}){const yaw=Number.isFinite(s.yaw)?s.yaw:.75,pitch=clamp(Number.isFinite(s.pitch)?s.pitch:.84,.25,1.48),zoom=clamp(Number(s.zoom)||1,.45,12),sin=Math.sin(yaw),cos=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),scale=Math.max(1,Math.min(w,h))/(size*1.47+12)*zoom;return {right:[cos,0,-sin],up:[-sin*sp,cp,-cos*sp],forward:[sin*cp,sp,cos*cp],scale:[2*scale/Math.max(1,w),2*scale/Math.max(1,h),1/(size*2+24)],center:[size/2,1.5,size/2],offset:[2*(s.panX||0)/Math.max(1,w),-2*(s.panY||0)/Math.max(1,h)]}}
 function create(canvas){
  const gl=canvas.getContext("webgl",{alpha:false,antialias:true,depth:true});if(!gl)return null;
  function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s)||"Shader compilation failed");return s}
  const vs=shader(gl.VERTEX_SHADER,"attribute vec3 p;attribute vec3 color;uniform vec3 center,right,up,forward,scale;uniform vec2 offset;varying vec3 v;void main(){vec3 q=p-center;gl_Position=vec4(dot(q,right)*scale.x+offset.x,dot(q,up)*scale.y+offset.y,-dot(q,forward)*scale.z,1.0);v=color;}");
  const fs=shader(gl.FRAGMENT_SHADER,"precision mediump float;varying vec3 v;void main(){gl_FragColor=vec4(v,1.0);}");
  const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||"WebGL link failed");
  const buffer=gl.createBuffer(),p=gl.getAttribLocation(program,"p"),c=gl.getAttribLocation(program,"color"),uniforms=Object.fromEntries(["center","right","up","forward","scale","offset"].map(k=>[k,gl.getUniformLocation(program,k)]));let count=0;
  function upload(mesh){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);count=mesh.vertices.length/6}
  function draw(size,state){if(gl.isContextLost())return false;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return false;const dpr=Math.min(globalThis.devicePixelRatio||1,2),W=Math.round(w*dpr),H=Math.round(h*dpr);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
   const cam=camera(size,w,h,state);gl.viewport(0,0,W,H);gl.clearColor(.055,.078,.11,1);gl.clearDepth(1);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enableVertexAttribArray(p);gl.enableVertexAttribArray(c);gl.vertexAttribPointer(p,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(c,3,gl.FLOAT,false,24,12);for(const k of ["center","right","up","forward","scale"])gl.uniform3fv(uniforms[k],cam[k]);gl.uniform2fv(uniforms.offset,cam.offset);gl.drawArrays(gl.TRIANGLES,0,count);return true;
  }
  return {upload,draw};
 }
 return {kits,build,camera,create};
});

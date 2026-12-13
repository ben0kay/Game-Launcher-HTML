import { Mesh } from "./mesh3d.js";
import { wall, prop, slidingDoor, actors } from "./models3d.js";

// Real WebGL triangle geometry, with a depth buffer. The orthographic
// projection intentionally matches the old iso ground plane exactly.
const VS="attribute vec3 aPos;attribute vec3 aColor;uniform vec2 uSize;uniform vec4 uCam;uniform float uIso;varying vec3 vColor;void main(){float sx=aPos.x-aPos.y-uCam.x+uCam.z;float sy=(aPos.x+aPos.y)*uIso-aPos.z-uCam.y+uCam.w;float depth=-((aPos.x+aPos.y)-uCam.y/uIso+aPos.z)/32768.0;gl_Position=vec4(sx/uSize.x*2.0-1.0,1.0-sy/uSize.y*2.0,depth,1.0);vColor=aColor;}";
const FS="precision mediump float;varying vec3 vColor;void main(){gl_FragColor=vec4(vColor,1.0);}";
function shader(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const err=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(err);}return s;}
function program(gl){
  const v=shader(gl,gl.VERTEX_SHADER,VS),f=shader(gl,gl.FRAGMENT_SHADER,FS),p=gl.createProgram();
  gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS)){const err=gl.getProgramInfoLog(p);gl.deleteProgram(p);throw Error(err);}return p;
}
function buildMap(m,G,api){
  m.clear();const station=G.def?.theme==="station",tile=api.tile;
  for(let ty=0;ty<G.MH;ty++)for(let tx=0;tx<G.MW;tx++){
    const i=ty*G.MW+tx,x=(tx+.5)*tile,y=(ty+.5)*tile,sol=G.solids[i];
    const mat=api.floorMats[api.matIdAt(G.matInfo,tx,ty,G.MW)]||api.floorMats.deck;
    const floor=station?(G.floorVar?.[i]%2?mat.alt:mat.base):((tx+ty)%2?"#30383c":"#333c40");
    const seam=station?"#202932":"#22292c";
    m.box(x,y,-3,tile,tile,2,seam);
    m.box(x,y,-1,tile-1.6,tile-1.6,1,floor);
    if(G.guide?.[i])m.box(x,y,.05,G.guide[i]===1?24:3,G.guide[i]===1?3:24,.12,mat.accent||"#dfb05b");
    const id=G.lightKind?.[i]||G.objKind?.[i]|| (sol===1?"wall":sol?"rubble":null);
    if(!id||id==="slidedoor")continue;
    const o=api.objectById(id)||api.objectById("wall");
    if(o.paint==="wall")wall(m,x,y,o,G.runX?.[i]||1,G.runY?.[i]||1,station,api.windowSpanAt(tx,ty));
    else prop(m,x,y,o,G.foot?.[i]);
  }
}
export function createRenderer(canvas,onLost){
  const surface=document.createElement("canvas");
  Object.assign(surface.style,{position:"absolute",inset:"0",width:"100%",height:"100%",pointerEvents:"none"});
  surface.setAttribute("aria-hidden","true");
  const gl=surface.getContext("webgl",{alpha:false,depth:true,antialias:true,preserveDrawingBuffer:false});
  if(!gl)throw Error("WebGL is unavailable");
  const p=program(gl),stat=gl.createBuffer(),dyn=gl.createBuffer();
  const aPos=gl.getAttribLocation(p,"aPos"),aColor=gl.getAttribLocation(p,"aColor");
  const uSize=gl.getUniformLocation(p,"uSize"),uCam=gl.getUniformLocation(p,"uCam"),uIso=gl.getUniformLocation(p,"uIso");
  const staticMesh=new Mesh(),dynamicMesh=new Mesh();let lastGrid=null,staticCount=0,dead=false;
  const lost=e=>{e.preventDefault();if(!dead)onLost();};
  surface.addEventListener("webglcontextlost",lost);
  canvas.parentNode.insertBefore(surface,canvas);
  function bind(buf){gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(aPos);gl.enableVertexAttribArray(aColor);gl.vertexAttribPointer(aPos,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(aColor,3,gl.FLOAT,false,24,12);}
  return {
    render(G,cam,api){
      if(dead||gl.isContextLost())throw Error("WebGL context lost");
      if(!G.solids||!G.def)return false;
      if(surface.width!==canvas.width||surface.height!==canvas.height){surface.width=canvas.width;surface.height=canvas.height;}
      const w=canvas._cssW||960,h=canvas._cssH||600;
      gl.viewport(0,0,surface.width,surface.height);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.clearColor(.036,.055,.075,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(p);
      gl.uniform2f(uSize,w,h);gl.uniform4f(uCam,cam.x,cam.y,cam.ox,cam.oy);gl.uniform1f(uIso,api.iso);
      if(lastGrid!==G.solids){buildMap(staticMesh,G,api);bind(stat);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(staticMesh.data),gl.STATIC_DRAW);staticCount=staticMesh.data.length/6;staticMesh.clear();lastGrid=G.solids;}
      bind(stat);gl.drawArrays(gl.TRIANGLES,0,staticCount);
      dynamicMesh.clear();
      const visible=(x,y)=>{const sx=x-y-cam.x+cam.ox,sy=(x+y)*api.iso-cam.y+cam.oy;return sx>-180&&sx<w+180&&sy>-180&&sy<h+180;};
      for(const d of G.doors||[])if(visible((d.tx+.5)*api.tile,(d.ty+.5)*api.tile))slidingDoor(dynamicMesh,d,api.objectById("slidedoor"),G.runX?.[d.i]||1,G.runY?.[d.i]||1);
      actors(dynamicMesh,G,visible);
      bind(dyn);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(dynamicMesh.data),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,dynamicMesh.data.length/6);
      return true;
    },
    destroy(){if(dead)return;dead=true;surface.removeEventListener("webglcontextlost",lost);gl.deleteBuffer(stat);gl.deleteBuffer(dyn);gl.deleteProgram(p);surface.remove();const ext=gl.getExtension("WEBGL_lose_context");if(ext&&!gl.isContextLost())ext.loseContext();}
  };
}

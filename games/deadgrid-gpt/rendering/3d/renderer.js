"use strict";
// GPU triangle renderer. Same orthographic projection as engine.createCamera;
// depth distinguishes the third dimension without changing mouse/touch aim.
const DeadgridRenderer3D = (() => {
  const vs="attribute vec3 position;attribute vec4 color;uniform vec2 viewport;uniform vec3 camera;uniform float depthScale;varying vec4 vColor;varying vec3 vWorld;void main(){vWorld=position;float sx=(position.x-position.y-camera.x)*camera.z;float sy=((position.x+position.y)*0.5-position.z-camera.y)*camera.z;float depth=-((position.x+position.y+position.z)-2.0*camera.y)/depthScale;gl_Position=vec4(2.0*sx/viewport.x,-2.0*sy/viewport.y,depth,1.0);vColor=color;}";
  const fs=DeadgridLighting3D.fragment;
  function shader(gl,type,src){
    const s=gl.createShader(type);if(!s)throw Error("Could not allocate shader");
    gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const e=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(e||"Shader compilation failed");}
    return s;
  }
  function makeProgram(gl){
    let v,f,p;
    try{
      v=shader(gl,gl.VERTEX_SHADER,vs);f=shader(gl,gl.FRAGMENT_SHADER,fs);p=gl.createProgram();if(!p)throw Error("Could not allocate program");
      gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
      if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)||"Program link failed");
      return p;
    }catch(e){if(p)gl.deleteProgram(p);throw e;}finally{if(v)gl.deleteShader(v);if(f)gl.deleteShader(f);}
  }
  function create(inputCanvas,onLost){
    const canvas=document.createElement("canvas");
    canvas.className="webgl-surface";canvas.setAttribute("aria-hidden","true");
    const gl=canvas.getContext("webgl",{alpha:false,depth:true,antialias:true});
    if(!gl)throw Error("WebGL is unavailable");
    let program,stat,dyn,fx,bloodBuffer=null,disposed=false;
    const lose=()=>{if(!gl.isContextLost())gl.getExtension("WEBGL_lose_context")?.loseContext();};
    try{
      program=makeProgram(gl);stat=gl.createBuffer();dyn=gl.createBuffer();fx=gl.createBuffer();
      if(!stat||!dyn||!fx)throw Error("Could not allocate mesh buffers");
    }catch(e){for(const b of [stat,dyn,fx])if(b)gl.deleteBuffer(b);if(program)gl.deleteProgram(program);lose();throw e;}
    const pos=gl.getAttribLocation(program,"position"),col=gl.getAttribLocation(program,"color");
    const viewport=gl.getUniformLocation(program,"viewport"),cam=gl.getUniformLocation(program,"camera"),depth=gl.getUniformLocation(program,"depthScale");
    const lampLoc=gl.getUniformLocation(program,"lamps[0]"),tintLoc=gl.getUniformLocation(program,"lampTints[0]"),unlit=gl.getUniformLocation(program,"unlit");
    const lampPositions=new Float32Array(DeadgridLighting3D.maxLights*4),lampTints=new Float32Array(DeadgridLighting3D.maxLights*3);
    const reduced=typeof window!=="undefined"&&window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const staticMesh=new DeadgridMesh3D.Mesh(),moving=new DeadgridMesh3D.Mesh(),glow=new DeadgridMesh3D.Mesh();
    let map=null,count=0,bloodState=null,bloodRevision=-1,bloodCount=0;
    const bloodMesh=new DeadgridMesh3D.Mesh();
    const lost=e=>{e.preventDefault();if(!disposed)onLost("WebGL context lost");};
    canvas.addEventListener("webglcontextlost",lost);
    inputCanvas.parentNode.insertBefore(canvas,inputCanvas);
    function bind(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(col);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(col,4,gl.FLOAT,false,28,12);}
    function upload(b,m,usage){bind(b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.data),usage);return m.data.length/7;}
    return {
      draw(world,camera,weapon){
        if(disposed||gl.isContextLost())throw Error("WebGL context lost");
        if(!camera.width||!camera.height)return;
        if(canvas.width!==inputCanvas.width||canvas.height!==inputCanvas.height){canvas.width=inputCanvas.width;canvas.height=inputCanvas.height;}
        gl.viewport(0,0,canvas.width,canvas.height);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
        gl.clearColor(.063,.09,.106,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
        gl.uniform2f(viewport,camera.width,camera.height);gl.uniform3f(cam,camera.x+(camera.shakeX||0),camera.y+(camera.shakeY||0),camera.zoom);gl.uniform1f(depth,Math.max(4096,(world.map.width+world.map.height)*2));
        const time=world.combat?.elapsed||0;
        DeadgridLighting3D.uniforms(world.map,camera,time,!!reduced?.matches,lampPositions,lampTints);
        gl.uniform4fv(lampLoc,lampPositions);gl.uniform3fv(tintLoc,lampTints);gl.uniform1f(unlit,0);
        if(map!==world.map){DeadgridModels3D.arena(staticMesh,world.map);DeadgridLighting3D.fixtures(staticMesh,world.map);count=upload(stat,staticMesh,gl.STATIC_DRAW);staticMesh.clear();map=world.map;}
        bind(stat);gl.drawArrays(gl.TRIANGLES,0,count);
        const combat=world.combat;
        if(combat?.blood?.length){
          if(!bloodBuffer)bloodBuffer=gl.createBuffer();
          if(bloodBuffer){
            if(bloodState!==combat||bloodRevision!==combat.bloodRevision){DeadgridBlood3D.ground(bloodMesh,world);bloodCount=upload(bloodBuffer,bloodMesh,gl.STATIC_DRAW);bloodMesh.clear();bloodState=combat;bloodRevision=combat.bloodRevision;}
            bind(bloodBuffer);if(bloodCount)gl.drawArrays(gl.TRIANGLES,0,bloodCount);
          }
        }
        moving.clear();glow.clear();DeadgridModels3D.player(moving,world,weapon);DeadgridModels3D.effects(moving,glow,world,weapon);
        if(world.combat){DeadgridCombatModels3D.draw(moving,glow,world,camera);if(world.combat.blood?.length)DeadgridBlood3D.burst(glow,world,camera);}
        DeadgridLighting3D.bulbs(moving,glow,world.map,time,!!reduced?.matches,camera);
        const n=upload(dyn,moving,gl.DYNAMIC_DRAW);if(n)gl.drawArrays(gl.TRIANGLES,0,n);
        if(glow.data.length){gl.uniform1f(unlit,1);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);const n=upload(fx,glow,gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,n);gl.depthMask(true);gl.disable(gl.BLEND);}
      },
      destroy(){
        if(disposed)return;disposed=true;canvas.removeEventListener("webglcontextlost",lost);
        for(const b of [stat,dyn,fx,bloodBuffer])if(b)gl.deleteBuffer(b);gl.deleteProgram(program);canvas.remove();lose();
      }
    };
  }
  return {create};
})();

'use strict';
const TerrainRenderer=(()=>{
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
 function perspective(fov,aspect,near,far){const f=1/Math.tan(fov/2),r=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(near+far)*r,-1,0,0,2*near*far*r,0])}
 function lookAt(eye,target,up){const z=norm(eye.map((x,i)=>x-target[i])),x=norm(cross(up,z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1])}
 function multiply(a,b){const c=new Float32Array(16);for(let col=0;col<4;col++)for(let row=0;row<4;row++)for(let k=0;k<4;k++)c[col*4+row]+=a[k*4+row]*b[col*4+k];return c}
 function create(canvas){const gl=canvas.getContext('webgl',{antialias:true,alpha:false,preserveDrawingBuffer:false});if(!gl)throw Error('WebGL unavailable');
 const vs='attribute vec3 aPosition;attribute vec3 aNormal;attribute vec3 aColor;uniform mat4 uMVP;varying vec3 vNormal;varying vec3 vColor;varying vec3 vPos;void main(){vNormal=aNormal;vColor=aColor;vPos=aPosition;gl_Position=uMVP*vec4(aPosition,1.0);}';
 const fs='precision mediump float;varying vec3 vNormal;varying vec3 vColor;varying vec3 vPos;void main(){vec3 n=normalize(vNormal);vec3 sun=normalize(vec3(-0.55,0.85,-0.38));float diff=max(dot(n,sun),0.0);float hemi=0.35+0.18*max(n.y,0.0);vec3 c=vColor*(hemi+0.65*diff);float edge=smoothstep(0.0,0.03,min(1.0-abs(vPos.x),1.0-abs(vPos.z)));c=mix(c*0.78,c,edge);gl_FragColor=vec4(c,1.0);}';
 const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const prog=gl.createProgram(),a=shader(gl.VERTEX_SHADER,vs),b=shader(gl.FRAGMENT_SHADER,fs);gl.attachShader(prog,a);gl.attachShader(prog,b);gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.deleteShader(a);gl.deleteShader(b);gl.useProgram(prog);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 const attrs=['aPosition','aNormal','aColor'].map(x=>gl.getAttribLocation(prog,x)),buffers=attrs.map(()=>gl.createBuffer()),idx=gl.createBuffer(),mvp=gl.getUniformLocation(prog,'uMVP');let count=0;const camera={yaw:-.7,pitch:.67,distance:3.6,target:.12};
 function upload(mesh){if(gl.isContextLost())return;gl.useProgram(prog);[mesh.positions,mesh.normals,mesh.colors].forEach((d,i)=>{gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i]);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);gl.enableVertexAttribArray(attrs[i]);gl.vertexAttribPointer(attrs[i],3,gl.FLOAT,false,0,0)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);count=mesh.indices.length;render()}
 function resize(){const d=Math.min(devicePixelRatio||1,1.75),w=Math.max(1,Math.round(canvas.clientWidth*d)),h=Math.max(1,Math.round(canvas.clientHeight*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}gl.viewport(0,0,w,h)}
 function render(){if(gl.isContextLost()||!canvas.clientWidth)return;resize();gl.clearColor(.047,.084,.133,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const c=camera,eye=[Math.sin(c.yaw)*Math.cos(c.pitch)*c.distance,c.target+Math.sin(c.pitch)*c.distance,Math.cos(c.yaw)*Math.cos(c.pitch)*c.distance];gl.useProgram(prog);gl.uniformMatrix4fv(mvp,false,multiply(perspective(Math.PI/4,canvas.width/canvas.height,.03,25),lookAt(eye,[0,c.target,0],[0,1,0])));if(count)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0)}
 function reset(){Object.assign(camera,{yaw:-.7,pitch:.67,distance:3.6,target:.12});render()}
 function orbit(dx,dy){camera.yaw-=dx*.007;camera.pitch=Math.max(.15,Math.min(1.48,camera.pitch+dy*.006));render()}
 function zoom(factor){camera.distance=Math.max(.8,Math.min(8,camera.distance*factor));render()}
 return {upload,render,reset,orbit,zoom,camera};
 }
 return {create,perspective,lookAt,multiply};
})();
if(typeof module!=='undefined')module.exports=TerrainRenderer;

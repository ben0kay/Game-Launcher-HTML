'use strict';
(function(B){
const C=B.config;
const vert='attribute vec3 aPosition;attribute vec4 aColor;uniform vec3 uEye,uRight,uUp,uForward,uOffset;uniform float uAspect;varying vec4 vColor;varying vec3 vPos;varying float vDepth;void main(){vec3 pos=aPosition+uOffset;vec3 q=pos-uEye;float z=dot(q,uForward);float f=1.43;gl_Position=vec4(dot(q,uRight)*f/uAspect,dot(q,uUp)*f,1.002*z-.08008,z);vColor=aColor;vPos=aPosition;vDepth=z;}';
const frag='precision mediump float;varying vec4 vColor;varying vec3 vPos;varying float vDepth;uniform float uWeapon;float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}void main(){float n=hash(floor(vPos*34.));float stain=hash(floor(vPos*2.));float grime=.76+.25*n+.14*stain;float light=.54+.28*max(0.,1.-abs(vPos.x)*.13)+.09*cos(vPos.z*1.2566);float seam=step(.98,fract(vPos.x*.5))*step(.95,fract(vPos.z*.5));vec3 c=vColor.rgb*grime*mix(light,1.5,vColor.a);c*=1.-seam*.13*(1.-uWeapon);c=mix(c,vec3(.08,.09,.075),clamp(vDepth*.016,0.,.38)*(1.-uWeapon));gl_FragColor=vec4(c,1.);}';
function create(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:true,preserveDrawingBuffer:false});if(!gl)throw Error('WebGL is unavailable.');
 function shader(type,source){const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const vs=shader(gl.VERTEX_SHADER,vert),fs=shader(gl.FRAGMENT_SHADER,frag),program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 const pos=gl.getAttribLocation(program,'aPosition'),color=gl.getAttribLocation(program,'aColor');
 const names=['Eye','Right','Up','Forward','Offset','Aspect','Weapon'],u={};for(const name of names)u[name]=gl.getUniformLocation(program,'u'+name);
 function upload(data){const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return {buffer,count:data.length/7};}
 const room=upload(B.geometry.room()),weapon=upload(B.geometry.weapon()),flash=upload(B.geometry.flash());
 gl.enable(gl.DEPTH_TEST);gl.enableVertexAttribArray(pos);gl.enableVertexAttribArray(color);
 function draw(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,28,0);gl.vertexAttribPointer(color,4,gl.FLOAT,false,28,12);gl.drawArrays(gl.TRIANGLES,0,m.count);}
 function resize(quality){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight),scale=Math.min(quality*Math.min(window.devicePixelRatio||1,1.25),Math.sqrt(C.maxPixels/(w*h))),nw=Math.max(1,Math.floor(w*scale)),nh=Math.max(1,Math.floor(h*scale));if(canvas.width!==nw||canvas.height!==nh){canvas.width=nw;canvas.height=nh;}gl.viewport(0,0,nw,nh);gl.uniform1f(u.Aspect,nw/nh);}
 function frame(p,quality){
  resize(quality);gl.clearColor(.08,.09,.075,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const s=Math.sin(p.yaw),c=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch);
  gl.uniform3f(u.Eye,p.x,p.y+Math.sin(p.bob*2)*p.gait*.018,p.z);gl.uniform3f(u.Right,c,0,s);gl.uniform3f(u.Up,-s*sp,cp,c*sp);gl.uniform3f(u.Forward,s*cp,sp,-c*cp);gl.uniform3f(u.Offset,0,0,0);gl.uniform1f(u.Weapon,0);draw(room);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform3f(u.Eye,0,0,0);gl.uniform3f(u.Right,1,0,0);gl.uniform3f(u.Up,0,1,0);gl.uniform3f(u.Forward,0,0,-1);gl.uniform1f(u.Weapon,1);
  gl.uniform3f(u.Offset,Math.sin(p.bob)*.016*p.gait,-p.reload*.15+Math.sin(p.bob*2)*.012*p.gait,p.recoil*.095);draw(weapon);if(p.flash>0)draw(flash);
 }
 return {frame,triangles:(room.count+weapon.count)/3};
}
B.renderer={create};
})(Blacksite);

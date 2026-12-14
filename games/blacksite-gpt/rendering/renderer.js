'use strict';
(function(B){
const C=B.config;
function resolution(w,h,dpr,quality){w=Math.max(1,w);h=Math.max(1,h);const cap=quality<1?921600:quality>1?C.maxPixels:1920000,scale=Math.min(quality*Math.min(dpr||1,1.5),Math.sqrt(cap/(w*h)));return {width:Math.max(1,Math.floor(w*scale)),height:Math.max(1,Math.floor(h*scale))};}
function create(canvas){
 // Preserve the final image during idle periods; no readback or postprocessing.
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,preserveDrawingBuffer:true});if(!gl)throw Error('WebGL is unavailable.');
 const buffers=[],textures=[],shaders=[],arrays=[];let program=null;const vao=gl.getExtension('OES_vertex_array_object');
 function dispose(){if(vao)for(const a of arrays)vao.deleteVertexArrayOES(a);for(const b of buffers)gl.deleteBuffer(b);for(const t of textures)gl.deleteTexture(t);for(const s of shaders)gl.deleteShader(s);if(program)gl.deleteProgram(program);}
 try{
 function shader(type,source){const s=gl.createShader(type);shaders.push(s);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
 const vs=shader(gl.VERTEX_SHADER,B.shaders.vertex),fs=shader(gl.FRAGMENT_SHADER,B.shaders.fragment);program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));for(const s of shaders)gl.deleteShader(s);shaders.length=0;gl.useProgram(program);
 const attrib=[['aPosition',3,0],['aNormal',3,12],['aUV',2,24],['aTintMaterial',4,32],['aEmissive',1,48]].map(([name,size,offset])=>({loc:gl.getAttribLocation(program,name),size,offset}));
 const names=['Eye','Right','Up','Forward','Offset','Aspect','Weapon','Detail','Contact','Bounds','Lamps[0]','LampPower','Flash','WeaponAmbient'],u={};for(const name of names)u[name]=gl.getUniformLocation(program,'u'+name);
 const stride=B.geometry.stride*4;
 function bind(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);for(const a of attrib){gl.enableVertexAttribArray(a.loc);gl.vertexAttribPointer(a.loc,a.size,gl.FLOAT,false,stride,a.offset);}}
 function upload(data){const buffer=gl.createBuffer();buffers.push(buffer);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const m={buffer,count:data.length/B.geometry.stride,vao:null};if(vao){m.vao=vao.createVertexArrayOES();arrays.push(m.vao);vao.bindVertexArrayOES(m.vao);bind(m);vao.bindVertexArrayOES(null);}return m;}
 function texture(unit,data,repeat){const t=gl.createTexture(),size=B.materials.SIZE;textures.push(t);gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);}
 const room=upload(B.geometry.room()),weapon=upload(B.geometry.weapon()),flash=upload(B.geometry.flash());
 texture(0,B.materials.detail(),true);texture(1,B.materials.contact(),false);
 gl.uniform1i(u.Detail,0);gl.uniform1i(u.Contact,1);const b=B.room.bounds;gl.uniform4f(u.Bounds,b.minX,b.minZ,b.maxX-b.minX,b.maxZ-b.minZ);gl.uniform3fv(u['Lamps[0]'],new Float32Array(B.room.lamps.flatMap(o=>[o.x,o.y,o.z])));
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.frontFace(gl.CCW);gl.clearColor(.08,.09,.075,1);
 let width=0,height=0;const flashLight=new Float32Array(4);const steady=new Float32Array(B.lighting.normal);let lastFlash=false;
 function resize(quality){const r=resolution(canvas.clientWidth,canvas.clientHeight,window.devicePixelRatio,quality);if(width===r.width&&height===r.height)return false;width=r.width;height=r.height;canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);gl.uniform1f(u.Aspect,width/height);return true;}
 function draw(m){if(vao)vao.bindVertexArrayOES(m.vao);else bind(m);gl.drawArrays(gl.TRIANGLES,0,m.count);}
 function frame(p,lighting){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const s=Math.sin(p.yaw),c=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch);
  const eyeY=p.y+Math.sin(p.bob*2)*p.gait*.018,drop=p.reload>0?Math.sin(Math.PI*p.reload/C.reloadTime)*.19:0;
  const ox=Math.sin(p.bob)*.016*p.gait,oy=-drop+Math.sin(p.bob*2)*.012*p.gait,oz=p.recoil*.095;
  const power=lighting?lighting.power:steady;gl.uniform3fv(u.LampPower,power);gl.uniform1f(u.WeaponAmbient,B.lighting.weaponAmbient(p,power));
  if(p.flash>0){B.lighting.muzzle(flashLight,p,s,c,sp,cp,eyeY,ox,oy,oz);gl.uniform4fv(u.Flash,flashLight);lastFlash=true;}else if(lastFlash){flashLight[3]=0;gl.uniform4fv(u.Flash,flashLight);lastFlash=false;}
  gl.uniform3f(u.Eye,p.x,eyeY,p.z);gl.uniform3f(u.Right,c,0,s);gl.uniform3f(u.Up,-s*sp,cp,c*sp);gl.uniform3f(u.Forward,s*cp,sp,-c*cp);gl.uniform3f(u.Offset,0,0,0);gl.uniform1f(u.Weapon,0);draw(room);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform3f(u.Eye,0,0,0);gl.uniform3f(u.Right,1,0,0);gl.uniform3f(u.Up,0,1,0);gl.uniform3f(u.Forward,0,0,-1);gl.uniform1f(u.Weapon,1);
  gl.uniform3f(u.Offset,ox,oy,oz);draw(weapon);if(p.flash>0)draw(flash);
 }
 return {frame,resize,triangles:(room.count+weapon.count)/3,flashTriangles:flash.count/3,dispose};
 }catch(e){dispose();throw e;}
}
B.renderer={create,resolution};
})(Blacksite);

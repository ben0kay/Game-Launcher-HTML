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
 const derivatives=gl.getExtension('OES_standard_derivatives'),grad=derivatives&&gl.getExtension('EXT_shader_texture_lod');const prefix=(derivatives?'#extension GL_OES_standard_derivatives : enable\n':'')+(grad?'#extension GL_EXT_shader_texture_lod : enable\n':'')+(derivatives?'#define USE_DERIVATIVES\n':'')+(grad?'#define USE_ATLAS_GRAD\n':'');
 const vs=shader(gl.VERTEX_SHADER,B.shaders.vertex),fs=shader(gl.FRAGMENT_SHADER,prefix+B.shaders.fragment);program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));for(const s of shaders)gl.deleteShader(s);shaders.length=0;gl.useProgram(program);
 const attrib=[['aPosition',3,0],['aNormal',3,12],['aUV',2,24],['aTintMaterial',4,32],['aEmissive',1,48]].map(([name,size,offset])=>({loc:gl.getAttribLocation(program,name),size,offset}));
 const names=['Eye','Right','Up','Forward','Offset','Aspect','Weapon','Detail','Contact','Bounds','LampLayout','FlickerZ','LampPower','Flash','WeaponAmbient','EnemyFlash','Model','ModelOrigin','Albedo','Surface','NormalDetail'],u={};for(const name of names)u[name]=gl.getUniformLocation(program,'u'+name);
 const stride=B.geometry.stride*4;
 function bind(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer);for(const a of attrib){gl.enableVertexAttribArray(a.loc);gl.vertexAttribPointer(a.loc,a.size,gl.FLOAT,false,stride,a.offset);}}
 function upload(data){const buffer=gl.createBuffer();buffers.push(buffer);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const m={buffer,count:data.length/B.geometry.stride,vao:null};if(vao){m.vao=vao.createVertexArrayOES();arrays.push(m.vao);vao.bindVertexArrayOES(m.vao);bind(m);vao.bindVertexArrayOES(null);}return m;}
 function texture(unit,data,repeat,size=B.materials.SIZE){const t=gl.createTexture();textures.push(t);gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);}
 const room=upload(B.geometry.room()),weapon=upload(B.geometry.weapon()),flash=upload(B.geometry.flash());
 const soldier=B.soldierView?B.soldierView.meshes():null,body=soldier?upload(soldier.body):null,arms=soldier?upload(soldier.arms):null,enemyFlash=soldier?upload(soldier.flash):null;
 const maps=B.materials.atlases();texture(0,B.materials.detail(),true);texture(1,B.materials.contact(),false);texture(2,maps.albedo,false,maps.size);texture(3,maps.normal,false,maps.size);gl.uniform1i(u.Albedo,2);gl.uniform1i(u.Surface,3);
 gl.uniform1i(u.Detail,0);gl.uniform1i(u.Contact,1);const b=B.room.bounds;gl.uniform4f(u.Bounds,b.minX,b.minZ,b.maxX-b.minX,b.maxZ-b.minZ);const l=B.room.lampLayout;gl.uniform4f(u.LampLayout,l.first,l.spacing,l.count,l.y);gl.uniform1f(u.FlickerZ,l.flickerZ);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.frontFace(gl.CCW);gl.clearColor(.08,.09,.075,1);
 let width=0,height=0;const flashLight=new Float32Array(4);const steady=new Float32Array(B.lighting.normal);let lastFlash=false,lastEnemyFlash=false;const enemyLight=new Float32Array(4),model=new Float32Array(9),identity=new Float32Array([1,0,0,0,1,0,0,0,1]);
 function neutral(){gl.uniformMatrix3fv(u.Model,false,identity);gl.uniform3f(u.ModelOrigin,0,0,0);}
 function drawEnemy(e){if(!e||!body)return;const dead=e.health<=0,fall=dead?e.fall*Math.PI*.5:0,y=dead?.32*e.fall:0;
  B.soldierView.rotation(model,e.yaw,fall);gl.uniformMatrix3fv(u.Model,false,model);gl.uniform3f(u.ModelOrigin,e.x,y,e.z);draw(body);
  const pivot=e.def.aimHeight,px=e.x+model[3]*pivot,py=y+model[4]*pivot,pz=e.z+model[5]*pivot;
  if(!dead)B.soldierView.rotation(model,e.yaw,e.pitch+e.weapon.recoilPitch*e.recoil-B.weapons.reloadPose(e));gl.uniformMatrix3fv(u.Model,false,model);gl.uniform3f(u.ModelOrigin,px+model[6]*e.recoil*e.weapon.visualKick,py+model[7]*e.recoil*e.weapon.visualKick,pz+model[8]*e.recoil*e.weapon.visualKick);draw(arms);if(e.flash>0&&!dead)draw(enemyFlash);neutral();
 }
 let lastQuality=-1;
 function resize(quality){const changed=lastQuality!==quality;if(changed){lastQuality=quality;if(u.NormalDetail!==null)gl.uniform1f(u.NormalDetail,quality>=1?1:0);}const r=resolution(canvas.clientWidth,canvas.clientHeight,window.devicePixelRatio,quality);if(width===r.width&&height===r.height)return changed;width=r.width;height=r.height;canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);gl.uniform1f(u.Aspect,width/height);return true;}
 function draw(m){if(vao)vao.bindVertexArrayOES(m.vao);else bind(m);gl.drawArrays(gl.TRIANGLES,0,m.count);}
 function frame(p,lighting,e){gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const s=Math.sin(p.yaw),c=Math.cos(p.yaw),sp=Math.sin(p.pitch),cp=Math.cos(p.pitch);
  const eyeY=p.y+Math.sin(p.bob*2)*p.gait*.018,drop=B.weapons.reloadPose(p);
  const ox=Math.sin(p.bob)*.016*p.gait,oy=-drop+Math.sin(p.bob*2)*.012*p.gait,oz=p.recoil*p.weapon.visualKick;
  const power=lighting?lighting.power:steady;gl.uniform3fv(u.LampPower,power);gl.uniform1f(u.WeaponAmbient,B.lighting.weaponAmbient(p,power));
  if(p.flash>0){B.lighting.muzzle(flashLight,p,s,c,sp,cp,eyeY,ox,oy,oz);gl.uniform4fv(u.Flash,flashLight);lastFlash=true;}else if(lastFlash){flashLight[3]=0;gl.uniform4fv(u.Flash,flashLight);lastFlash=false;}
  if(e&&e.flash>0&&e.health>0){const m=B.enemy.muzzle(e);enemyLight[0]=m[0];enemyLight[1]=m[1];enemyLight[2]=m[2];enemyLight[3]=.75*(e.flash/e.weapon.flashTime)**2;gl.uniform4fv(u.EnemyFlash,enemyLight);lastEnemyFlash=true;}else if(lastEnemyFlash){enemyLight[3]=0;gl.uniform4fv(u.EnemyFlash,enemyLight);lastEnemyFlash=false;}
  neutral();gl.uniform3f(u.Eye,p.x,eyeY,p.z);gl.uniform3f(u.Right,c,0,s);gl.uniform3f(u.Up,-s*sp,cp,c*sp);gl.uniform3f(u.Forward,s*cp,sp,-c*cp);gl.uniform3f(u.Offset,0,0,0);gl.uniform1f(u.Weapon,0);draw(room);drawEnemy(e);
  gl.clear(gl.DEPTH_BUFFER_BIT);gl.uniform3f(u.Eye,0,0,0);gl.uniform3f(u.Right,1,0,0);gl.uniform3f(u.Up,0,1,0);gl.uniform3f(u.Forward,0,0,-1);gl.uniform1f(u.Weapon,1);
  gl.uniform3f(u.Offset,ox,oy,oz);draw(weapon);if(p.flash>0)draw(flash);
 }
 return {frame,resize,triangles:(room.count+weapon.count+(body?body.count+arms.count:0))/3,flashTriangles:flash.count/3,enemyFlashTriangles:enemyFlash?enemyFlash.count/3:0,dispose};
 }catch(e){dispose();throw e;}
}
B.renderer={create,resolution};
})(Blacksite);

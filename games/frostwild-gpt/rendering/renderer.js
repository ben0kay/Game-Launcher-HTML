'use strict';
(function(F){
const C=F.config;
function create(canvas,notify){
 const gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'high-performance'});
 if(!gl)throw Error('WebGL is unavailable. Enable hardware acceleration or try another browser.');
 let weapon=null,enemies=null;
 const resources=[],buffer=()=>{const b=gl.createBuffer();if(!b)throw Error('GPU buffer allocation failed');resources.push(['deleteBuffer',b]);return b;};
 function dispose(){if(enemies){enemies.dispose();enemies=null;}if(weapon){weapon.dispose();weapon=null;}for(const [fn,value] of resources)gl[fn](value);resources.length=0;}
 try{
  const sources=F.shaders.sources(gl),prog=src=>{const p=F.webgl.program(gl,...src);resources.push(['deleteProgram',p]);return p;};
  const scene=prog(sources.scene),sky=prog(sources.sky),quad=buffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  if(gl.getError()!==gl.NO_ERROR)throw Error('GPU geometry upload failed. Try a different browser or graphics device.');
  const common=['uRight','uUp','uForward','uAspect'],su=F.webgl.uniforms(gl,scene,[...common,'uEye','uTime']),ku=F.webgl.uniforms(gl,sky,common);
  const attrs=['aPosition','aNormal','aColor','aWind','aKind'].map((n,i)=>({loc:gl.getAttribLocation(scene,n),size:i<3?3:1,offset:[0,12,24,36,40][i]})),quadLoc=gl.getAttribLocation(sky,'aPosition');
  weapon=F.weaponView.create(gl);enemies=F.enemyView.create(gl);
  const camera=F.camera.create(),stats={triangles:0,totalTriangles:0,drawCalls:0,bytes:0,width:0,height:0,loaded:0,target:0,lods:[0,0,0]};
  const stream=F.stream.create(mesh=>{
   const b=gl.createBuffer();if(!b)throw Error('Chunk GPU allocation failed');
   gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);
   if(gl.getError()!==gl.NO_ERROR){gl.deleteBuffer(b);throw Error('Chunk GPU upload failed');}
   const {vertices,...record}=mesh;return {...record,buffer:b};
  },record=>gl.deleteBuffer(record.buffer),{notify});
  let lastW=0,lastH=0,lastQ=0,lastD=0;
  function draw(p,time,quality,equipment,actors,shake,bobEnabled){
   stream.tick(p);
   const cw=canvas.clientWidth,ch=canvas.clientHeight,dpr=window.devicePixelRatio||1;
   if(cw!==lastW||ch!==lastH||quality!==lastQ||dpr!==lastD){
    const [w,h]=F.camera.resolution(cw,ch,dpr,quality);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    gl.viewport(0,0,w,h);lastW=cw;lastH=ch;lastQ=quality;lastD=dpr;stats.width=w;stats.height=h;
   }
   F.camera.update(camera,p,canvas.width/canvas.height,shake,bobEnabled);
   function view(u){gl.uniform3fv(u.uRight,camera.right);gl.uniform3fv(u.uUp,camera.up);gl.uniform3fv(u.uForward,camera.forward);gl.uniform1f(u.uAspect,camera.aspect);}
   stats.triangles=0;stats.drawCalls=0;stats.totalTriangles=0;stats.lods.fill(0);stats.loaded=stream.loaded;stats.target=stream.target;stats.bytes=stream.bytes;
   gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.clear(gl.DEPTH_BUFFER_BIT);
   gl.useProgram(scene);view(su);gl.uniform3f(su.uEye,camera.x,camera.y,camera.z);gl.uniform1f(su.uTime,time%1000);
   for(const a of attrs)gl.enableVertexAttribArray(a.loc);
   for(const c of stream.resident.values()){
    stats.totalTriangles+=c.count/3;stats.lods[c.lod]++;
    if(!F.camera.visible(camera,c))continue;
    gl.bindBuffer(gl.ARRAY_BUFFER,c.buffer);
    for(const a of attrs)gl.vertexAttribPointer(a.loc,a.size,gl.FLOAT,false,C.stride*4,a.offset);
    gl.drawArrays(gl.TRIANGLES,0,c.count);stats.triangles+=c.count/3;stats.drawCalls++;
   }
   for(const a of attrs)gl.disableVertexAttribArray(a.loc);
   enemies.draw(actors,camera,time,stats);
   // Sky at far depth: draw only where geometry has not already filled a pixel.
   gl.depthMask(false);gl.depthFunc(gl.LEQUAL);gl.useProgram(sky);view(ku);gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(quadLoc);
   gl.vertexAttribPointer(quadLoc,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disableVertexAttribArray(quadLoc);gl.depthMask(true);stats.drawCalls++;
   if(equipment){const triangles=weapon.draw(equipment,p.bob,camera.aspect);if(triangles){stats.triangles+=triangles;stats.totalTriangles+=triangles;stats.drawCalls++;}}
   return stats;
  }
  return {draw,stats,stream,dispose(){stream.dispose();dispose();}};
 }catch(e){dispose();throw e;}
}
F.renderer={create};
})(globalThis.Frost);

'use strict';
(function(F){
const C=F.config;
function create(gl){
 const precision=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision>0?'highp':'mediump';
 const v=`attribute vec3 aPosition,aNormal,aColor;attribute float aBone;uniform mat4 uBones[${F.skeletonRig.count}];uniform vec3 uEye,uRight,uUp,uForward;uniform float uAspect,uFlash;varying ${precision} vec3 vNormal,vColor;varying ${precision} float vDepth;void main(){mat4 m=uBones[int(aBone+.5)];vec3 p=(m*vec4(aPosition,1.)).xyz;vec3 d=p-uEye;float z=dot(d,uForward);gl_Position=vec4(dot(d,uRight)*${C.focal}/uAspect,dot(d,uUp)*${C.focal},${(C.far+C.near)/(C.far-C.near)}*z-${2*C.far*C.near/(C.far-C.near)},z);vNormal=mat3(m)*aNormal;vColor=mix(aColor,vec3(.98,.55,.38),uFlash*.45);vDepth=z;}`;
 const f=`precision ${precision} float;varying ${precision} vec3 vNormal,vColor;varying ${precision} float vDepth;uniform float uCoverage;void main(){if(uCoverage<1.){float threshold=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(threshold>=uCoverage)discard;}float l=max(0.,dot(normalize(vNormal),normalize(vec3(-.55,.64,.42))));vec3 c=vColor*(vec3(.62,.71,.78)+l*vec3(.65,.61,.48));float fog=1.-exp(-max(vDepth,0.)*.0135);fog=mix(fog,1.,smoothstep(105.,145.,vDepth));gl_FragColor=vec4(mix(c,vec3(.60,.69,.73),fog),1.);}`;
 const program=F.webgl.program(gl,v,f);let buffer=null;
 try{buffer=gl.createBuffer();if(!buffer)throw Error('Enemy GPU allocation failed');const mesh=F.skeletonMesh.build();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);if(gl.getError()!==gl.NO_ERROR)throw Error('Enemy GPU upload failed');
  const attrs=['aPosition','aNormal','aColor','aBone'].map((n,i)=>({loc:gl.getAttribLocation(program,n),size:i===3?1:3,offset:i*12}));
  const u=F.webgl.uniforms(gl,program,['uEye','uRight','uUp','uForward','uAspect','uFlash','uCoverage','uBones[0]']),rig=F.skeletonRig.create(),death=F.skeletonDeath.create(mesh),count=mesh.length/C.stride,bounds={x:0,y:0,z:0,r:2.4};
  function draw(actors,camera,time,stats){
   if(!actors?.length)return;gl.useProgram(program);gl.uniform3f(u.uEye,camera.x,camera.y,camera.z);gl.uniform3fv(u.uRight,camera.right);gl.uniform3fv(u.uUp,camera.up);gl.uniform3fv(u.uForward,camera.forward);gl.uniform1f(u.uAspect,camera.aspect);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   for(const a of attrs){gl.enableVertexAttribArray(a.loc);gl.vertexAttribPointer(a.loc,a.size,gl.FLOAT,false,C.stride*4,a.offset);}
   for(const e of actors){if(e.def.rig!=='skeleton')continue;const coverage=F.skeletonDeath.coverage(e);if(coverage<=0){death.forget(e);continue;}stats.totalTriangles+=count/3;bounds.x=e.x;bounds.y=e.y+.9;bounds.z=e.z;bounds.r=e.hp>0?2.4:5;if(!F.camera.visible(camera,bounds))continue;
    gl.uniformMatrix4fv(u['uBones[0]'],false,e.hp>0?F.skeletonRig.pose(rig,e,time):death.pose(e));gl.uniform1f(u.uFlash,e.hp>0?e.flash/.18:0);gl.uniform1f(u.uCoverage,coverage);gl.drawArrays(gl.TRIANGLES,0,count);stats.triangles+=count/3;stats.drawCalls++;
   }
   for(const a of attrs)gl.disableVertexAttribArray(a.loc);
  }
  return {draw,dispose(){gl.deleteBuffer(buffer);gl.deleteProgram(program);}};
 }catch(e){if(buffer)gl.deleteBuffer(buffer);gl.deleteProgram(program);throw e;}
}
F.enemyView={create};
})(globalThis.Frost);

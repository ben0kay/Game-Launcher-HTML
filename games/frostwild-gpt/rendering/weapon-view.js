'use strict';
(function(F){
// Camera-space viewmodel: one static buffer, one draw, no world or chunk invalidation.
function pose(s,bob,aspect,out){
 const ready=F.items.ready;
 if(s.attack){
  const frames=F.items.attacks[s.attack].poses;let i=1;
  while(i<frames.length-1&&s.elapsed>frames[i][0])i++;
  const a=frames[i-1],b=frames[i],t=F.clamp((s.elapsed-a[0])/(b[0]-a[0]),0,1),k=t*t*(3-2*t);
  for(let j=0;j<6;j++)out[j]=a[j+1]+(b[j+1]-a[j+1])*k;
 }else for(let j=0;j<6;j++)out[j]=ready[j];
 // Anchor the grip relative to the right edge, even on ultrawide displays.
 out[0]*=out[2]*aspect/F.config.focal;out[1]+=Math.sin(bob)*.012;
 return out;
}
// Orthonormal blade basis: Y points toward the tip, X toward a cutting edge,
// Z is the flat face. R_y(yaw) R_x(pitch) R_y(roll), columns for GLSL mat3.
function basis(p,out){
 const cp=Math.cos(p[3]),sp=Math.sin(p[3]),cy=Math.cos(p[4]),sy=Math.sin(p[4]),cr=Math.cos(p[5]),sr=Math.sin(p[5]);
 out[0]=cr*cy-sr*sy*cp;out[1]=sr*sp;out[2]=-cr*sy-sr*cy*cp;
 out[3]=sy*sp;out[4]=cp;out[5]=cy*sp;
 out[6]=sr*cy+cr*sy*cp;out[7]=-cr*sp;out[8]=-sr*sy+cr*cy*cp;
 return out;
}
const V=`attribute vec3 aPosition,aNormal,aColor;uniform vec3 uOrigin;uniform mat3 uBasis;uniform float uAspect;varying mediump vec3 vNormal,vColor,vPosition;void main(){vec3 p=uBasis*aPosition+uOrigin;vNormal=uBasis*aNormal;vColor=aColor;vPosition=p;gl_Position=vec4(p.x*${F.config.focal}/uAspect,p.y*${F.config.focal},1.0202*p.z-.10101,p.z);}`;
const P=`precision mediump float;varying mediump vec3 vNormal,vColor,vPosition;void main(){vec3 n=normalize(vNormal);vec3 l=normalize(vec3(-.48,.73,-.48));float d=max(dot(n,l),0.);float shine=pow(max(dot(n,normalize(l-normalize(vPosition))),0.),28.);float metal=smoothstep(.45,.72,vColor.b);gl_FragColor=vec4(vColor*(.53+.65*d)+vec3(.65,.75,.9)*shine*(.08+.55*metal),1.);}`;
function create(gl){
 const program=F.webgl.program(gl,V,P);let buffer=null;
 try{buffer=gl.createBuffer();if(!buffer)throw Error('Weapon GPU allocation failed');const vertices=F.weaponMesh.build();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);if(gl.getError()!==gl.NO_ERROR)throw Error('Weapon upload failed');
 const attrs=['aPosition','aNormal','aColor'].map(n=>gl.getAttribLocation(program,n)),u=F.webgl.uniforms(gl,program,['uOrigin','uBasis','uAspect']),v=new Float32Array(6),matrix=new Float32Array(9),count=vertices.length/F.config.stride;
 function draw(s,bob,aspect){if(!F.equipment.equipped(s))return 0;pose(s,bob,aspect,v);basis(v,matrix);
  gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.useProgram(program);gl.uniform3f(u.uOrigin,v[0],v[1],v[2]);gl.uniformMatrix3fv(u.uBasis,false,matrix);gl.uniform1f(u.uAspect,aspect);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(let i=0;i<attrs.length;i++){gl.enableVertexAttribArray(attrs[i]);gl.vertexAttribPointer(attrs[i],3,gl.FLOAT,false,F.config.stride*4,i*12);}gl.drawArrays(gl.TRIANGLES,0,count);for(const a of attrs)gl.disableVertexAttribArray(a);return count/3;}
 return {draw,dispose(){gl.deleteBuffer(buffer);gl.deleteProgram(program);}};
 }catch(e){if(buffer)gl.deleteBuffer(buffer);gl.deleteProgram(program);throw e;}
}
F.weaponView={create,pose,basis};
})(globalThis.Frost);

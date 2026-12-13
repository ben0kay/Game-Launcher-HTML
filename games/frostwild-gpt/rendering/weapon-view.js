'use strict';
(function(F){
// Camera-space viewmodel: one static buffer, one draw, no world or chunk invalidation.
function pose(s,bob,aspect,out){
 let x=0,y=0,rx=0,rz=0;
 if(s.attack){const frames=F.items.attacks[s.attack].poses;let i=1;while(i<frames.length-1&&s.elapsed>frames[i][0])i++;const a=frames[i-1],b=frames[i],t=F.clamp((s.elapsed-a[0])/(b[0]-a[0]),0,1),k=t*t*(3-2*t);x=a[1]+(b[1]-a[1])*k;y=a[2]+(b[2]-a[2])*k;rx=a[3]+(b[3]-a[3])*k;rz=a[4]+(b[4]-a[4])*k;}
 out[0]=Math.min(.43,aspect*.25)+x;out[1]=-.43+y+Math.sin(bob)*.012;out[2]=.86;out[3]=.28+rx;out[4]=-.32+rz;return out;
}
const V=`attribute vec3 aPosition,aNormal,aColor;uniform vec3 uOrigin;uniform vec2 uAngles;uniform float uAspect;varying mediump vec3 vNormal,vColor,vPosition;vec3 turn(vec3 p){float c=cos(uAngles.x),s=sin(uAngles.x);p=vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);c=cos(uAngles.y);s=sin(uAngles.y);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}void main(){vec3 p=turn(aPosition)+uOrigin;vNormal=turn(aNormal);vColor=aColor;vPosition=p;gl_Position=vec4(p.x*1.4281/uAspect,p.y*1.4281,1.0202*p.z-.10101,p.z);}`;
const P=`precision mediump float;varying mediump vec3 vNormal,vColor,vPosition;void main(){vec3 n=normalize(vNormal);vec3 l=normalize(vec3(-.48,.73,-.48));float d=max(dot(n,l),0.);float shine=pow(max(dot(n,normalize(l-normalize(vPosition))),0.),28.);float metal=smoothstep(.45,.72,vColor.b);gl_FragColor=vec4(vColor*(.53+.65*d)+vec3(.65,.75,.9)*shine*(.08+.55*metal),1.);}`;
function create(gl){
 const program=F.webgl.program(gl,V,P);let buffer=null;
 try{buffer=gl.createBuffer();if(!buffer)throw Error('Weapon GPU allocation failed');const vertices=F.weaponMesh.build();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);if(gl.getError()!==gl.NO_ERROR)throw Error('Weapon upload failed');
 const attrs=['aPosition','aNormal','aColor'].map(n=>gl.getAttribLocation(program,n)),u=F.webgl.uniforms(gl,program,['uOrigin','uAngles','uAspect']),v=new Float32Array(5),count=vertices.length/F.config.stride;
 function draw(s,bob,aspect){if(!F.equipment.equipped(s))return 0;pose(s,bob,aspect,v);
  gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.useProgram(program);gl.uniform3f(u.uOrigin,v[0],v[1],v[2]);gl.uniform2f(u.uAngles,v[3],v[4]);gl.uniform1f(u.uAspect,aspect);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);for(let i=0;i<attrs.length;i++){gl.enableVertexAttribArray(attrs[i]);gl.vertexAttribPointer(attrs[i],3,gl.FLOAT,false,F.config.stride*4,i*12);}gl.drawArrays(gl.TRIANGLES,0,count);for(const a of attrs)gl.disableVertexAttribArray(a);return count/3;}
 return {draw,dispose(){gl.deleteBuffer(buffer);gl.deleteProgram(program);}};
 }catch(e){if(buffer)gl.deleteBuffer(buffer);gl.deleteProgram(program);throw e;}
}
F.weaponView={create,pose};
})(globalThis.Frost);

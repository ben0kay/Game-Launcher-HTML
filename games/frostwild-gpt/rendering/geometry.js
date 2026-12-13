'use strict';
(function(F){
function normal(a,b,c){const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i]);const x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0],l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];}

function builder(){
 const data=[];let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity;
 function vert(p,n,c,wind=0,kind=0){
  data.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],wind,kind);
  minX=Math.min(minX,p[0]);minY=Math.min(minY,p[1]);minZ=Math.min(minZ,p[2]);
  maxX=Math.max(maxX,p[0]);maxY=Math.max(maxY,p[1]);maxZ=Math.max(maxZ,p[2]);
 }
 function tri(a,b,c,col,w=[0,0,0],kind=0){
  const n=normal(a,b,c);vert(a,n,col,w[0],kind);vert(b,n,col,w[1],kind);vert(c,n,col,w[2],kind);
 }
 function finish(){
  const x=(minX+maxX)/2,y=(minY+maxY)/2,z=(minZ+maxZ)/2;
  return {vertices:new Float32Array(data),x,y,z,r:Math.hypot(maxX-x,maxY-y,maxZ-z)+.55};
 }
 return {vert,tri,finish};
}
F.geometry={normal,builder};
})(globalThis.Frost);

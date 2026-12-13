'use strict';
(function(R){
 function unit(x,y,z){const l=Math.hypot(x,y,z)||1;return [x/l,y/l,z/l];}
 function builder(){
  const data=[];
  function vert(p,n,c,kind=0){data.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],kind);}
  function tri(a,b,c,col,kind=0,normals=null,colors=null){
   const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
   const n=normals?null:unit(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);
   vert(a,normals?.[0]||n,colors?.[0]||col,kind);vert(b,normals?.[1]||n,colors?.[1]||col,kind);vert(c,normals?.[2]||n,colors?.[2]||col,kind);
  }
  function quad(a,b,c,d,col,kind=0,n=null){tri(a,b,c,col,kind,n?[n[0],n[1],n[2]]:null);tri(a,c,d,col,kind,n?[n[0],n[2],n[3]]:null);}
  function box(x,y,z,w,h,d,col,kind=0,top=col){
   const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
   quad([a,e,f],[a,e,g],[b,e,g],[b,e,f],top,kind);
   quad([a,c,g],[a,c,f],[b,c,f],[b,c,g],col,kind);
   quad([a,c,f],[a,e,f],[b,e,f],[b,c,f],col,kind);
   quad([b,c,g],[b,e,g],[a,e,g],[a,c,g],col,kind);
   quad([a,c,g],[a,e,g],[a,e,f],[a,c,f],col,kind);
   quad([b,c,f],[b,e,f],[b,e,g],[b,c,g],col,kind);
  }
  // Chamfered corners, sloped top/bottom edge bands and flat panel faces.
  function bevelBox(x,y,z,w,h,d,r,col,kind=6){
   r=Math.min(r,w*.24,h*.24,d*.24);const hw=w/2,hd=d/2;
   function ring(yy,inset){
    const a=hw-inset,b=hd-inset,k=Math.max(r*.30,r-inset*.5);
    return [[-a+k,-b],[-a,-b+k],[-a,b-k],[-a+k,b],[a-k,b],[a,b-k],[a,-b+k],[a-k,-b]].map(p=>[x+p[0],yy,z+p[1]]);
   }
   const rings=[ring(y-h/2,r*.65),ring(y-h/2+r,0),ring(y+h/2-r,0),ring(y+h/2,r*.65)];
   for(let j=0;j<3;j++)for(let i=0;i<8;i++){const k=(i+1)%8;quad(rings[j][i],rings[j][k],rings[j+1][k],rings[j+1][i],col,kind);}
   for(let i=1;i<7;i++){tri(rings[3][0],rings[3][i],rings[3][i+1],col,kind);tri(rings[0][0],rings[0][i+1],rings[0][i],col,kind);}
  }
  // Smooth-sided, capped tapered cylinder between two metric points.
  function tube(a,b,r0,r1,sides,col,kind=0){
   const axis=unit(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
   const ref=Math.abs(axis[1])>.9?[1,0,0]:[0,1,0];
   const u=unit(axis[1]*ref[2]-axis[2]*ref[1],axis[2]*ref[0]-axis[0]*ref[2],axis[0]*ref[1]-axis[1]*ref[0]);
   const v=[axis[1]*u[2]-axis[2]*u[1],axis[2]*u[0]-axis[0]*u[2],axis[0]*u[1]-axis[1]*u[0]];
   const ns=[],p=[],q=[];for(let i=0;i<sides;i++){const t=i*2*Math.PI/sides,n=u.map((k,j)=>k*Math.cos(t)+v[j]*Math.sin(t));ns.push(n);p.push(a.map((k,j)=>k+n[j]*r0));q.push(b.map((k,j)=>k+n[j]*r1));}
   for(let i=0;i<sides;i++){const j=(i+1)%sides;quad(p[i],p[j],q[j],q[i],col,kind,[ns[i],ns[j],ns[j],ns[i]]);tri(a,p[j],p[i],col,kind);tri(b,q[i],q[j],col,kind);}
  }
  function crown(x,y,z,r,h,sides,col){for(let i=0;i<sides;i++){const a=i*2*Math.PI/sides,b=(i+1)*2*Math.PI/sides;tri([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x,y+h,z],[x+r*Math.cos(b),y,z+r*Math.sin(b)],col);}}
  return {vert,tri,quad,box,bevelBox,tube,crown,finish:()=>new Float32Array(data)};
 }
 R.mesh={builder,unit,stride:10};
})(globalThis.Rail);

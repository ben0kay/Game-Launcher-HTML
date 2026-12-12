'use strict';

const ParkDetailPrimitives=(()=>{
 function create({tri,smoothTri,box,profile}){
  const tau=2*Math.PI;
  function segments(n){
   const scale=[.62,1,1.25][profile().level];
   return Math.max(4,Math.min(24,Math.round(n*scale/2)*2));
  }
  function side(a,b,c,d,color,na,nb,nc,nd){
   const write=profile().smooth?smoothTri:tri;
   write(a,b,c,color,[na,nb,nc]);write(a,c,d,color,[na,nc,nd]);
  }
  function taperedCylinder(x,y,z,base,top,height,color,detail=12){
   if(height<=0||base<0||top<0||base+top===0)return;
   const n=segments(detail),slope=(base-top)/height,scale=Math.hypot(1,slope);
   const ring=Array.from({length:n},(_,i)=>{
    const a=i*tau/n,u=Math.cos(a),v=Math.sin(a);
    return {bottom:[x+base*u,y,z+base*v],top:[x+top*u,y+height,z+top*v],normal:[u/scale,slope/scale,v/scale]};
   });
   const write=profile().smooth?smoothTri:tri,foot=[x,y,z],cap=[x,y+height,z];
   for(let i=0;i<n;i++){
    const a=ring[i],b=ring[(i+1)%n];
    if(top)write(a.bottom,a.top,b.top,color,[a.normal,a.normal,b.normal]);
    if(base)write(a.bottom,b.top,b.bottom,color,[a.normal,b.normal,b.normal]);
    if(top)tri(cap,b.top,a.top,color);
    if(base)tri(foot,a.bottom,b.bottom,color);
   }
  }
  function smoothRod(a,b,r,color,detail=8){
   const d=b.map((v,i)=>v-a[i]),length=Math.hypot(...d);
   if(length<.00001||r<=0)return;
   const axis=d.map(x=>x/length),ref=Math.abs(axis[1])>.9?[1,0,0]:[0,1,0];
   const cross=(u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
   const raw=cross(axis,ref),size=Math.hypot(...raw),u=raw.map(x=>x/size),v=cross(axis,u),n=segments(detail);
   const ring=Array.from({length:n},(_,i)=>{
    const t=i*tau/n,normal=u.map((x,k)=>x*Math.cos(t)-v[k]*Math.sin(t));
    return {start:a.map((x,k)=>x+r*normal[k]),end:b.map((x,k)=>x+r*normal[k]),normal};
   });
   for(let i=0;i<n;i++){
    const p=ring[i],q=ring[(i+1)%n];
    side(p.start,p.end,q.end,q.start,color,p.normal,p.normal,q.normal,q.normal);
   }
  }
  function ellipsoid(x,y,z,rx,ry,rz,color,detail=12,bands=8){
   if(Math.min(rx,ry,rz)<=0)return;
   const n=segments(detail),m=Math.max(4,Math.min(12,Math.round(bands*[.65,1,1.25][profile().level])));
   const write=profile().smooth?smoothTri:tri;
   const rings=Array.from({length:m+1},(_,j)=>Array.from({length:n},(_,i)=>{
    const a=i*tau/n,b=j*Math.PI/m-Math.PI/2,c=j===0||j===m?0:Math.cos(b);
    const u=c*Math.cos(a),v=Math.sin(b),w=c*Math.sin(a),normal=[u/rx,v/ry,w/rz],len=Math.hypot(...normal);
    return {p:[x+rx*u,y+ry*v,z+rz*w],n:normal.map(t=>t/len)};
   }));
   const emit=(a,b,c)=>write(a.p,b.p,c.p,color,[a.n,b.n,c.n]);
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const k=(i+1)%n,a=rings[j][i],b=rings[j+1][i],c=rings[j+1][k],d=rings[j][k];
    if(j<m-1)emit(a,b,c);
    if(j>0)emit(a,c,d);
   }
  }
  // Chamfer vertical corners and the exposed top edge. Face planes retain
  // separate normals, including when the curved-surface option is enabled.
  function beveledBox(x,y,z,w,h,d,color,radius=.04){
   const r=Math.min(radius,w*.2,h*.35,d*.2);
   if(!profile().level||r<=0)return box(x,y,z,w,h,d,color);
   function ring(Y,W,D,R){
    return [[W,-D+R],[W,D-R],[W-R,D],[-W+R,D],[-W,D-R],[-W,-D+R],[-W+R,-D],[W-R,-D]].map(([X,Z])=>[x+X,Y,z+Z]);
   }
   const rings=[ring(y,w/2,d/2,r),ring(y+h-r,w/2,d/2,r),ring(y+h,w/2-r*.65,d/2-r*.65,r*.55)];
   const [bottom,middle,top]=rings,cap=[x,y+h,z],foot=[x,y,z];
   for(let i=0;i<8;i++){
    const j=(i+1)%8;
    for(const [a,b] of [[bottom,middle],[middle,top]]){tri(a[i],b[i],b[j],color);tri(a[i],b[j],a[j],color)}
    tri(cap,top[j],top[i],color);tri(foot,bottom[i],bottom[j],color);
   }
  }
  const roundedPost=(x,y,z,r,h,color)=>profile().level?taperedCylinder(x,y,z,r,r,h,color,8):box(x,y,z,r*2,h,r*2,color);
  const bevelTrim=(x,y,z,w,h,d,color)=>beveledBox(x,y,z,w,h,d,color,.025);
  return {taperedCylinder,smoothRod,ellipsoid,beveledBox,roundedPost,bevelTrim};
 }
 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkDetailPrimitives;

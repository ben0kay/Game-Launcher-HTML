'use strict';
(function(R){
 function builder(){
  const data=[];
  function tri(a,b,c,color,kind=0){
   const u=b.map((v,i)=>v-a[i]),v=c.map((q,i)=>q-a[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;
   for(const p of [a,b,c])data.push(...p,n[0]/l,n[1]/l,n[2]/l,...color,kind);
  }
  function quad(a,b,c,d,col,kind=0){tri(a,b,c,col,kind);tri(a,c,d,col,kind);}
  function box(x,y,z,w,h,d,col,kind=0,top=col){
   const a=x-w/2,b=x+w/2,c=y-h/2,e=y+h/2,f=z-d/2,g=z+d/2;
   quad([a,e,f],[a,e,g],[b,e,g],[b,e,f],top,kind);
   quad([a,c,g],[a,c,f],[b,c,f],[b,c,g],col,kind);
   quad([a,c,f],[a,e,f],[b,e,f],[b,c,f],col,kind);
   quad([b,c,g],[b,e,g],[a,e,g],[a,c,g],col,kind);
   quad([a,c,g],[a,e,g],[a,e,f],[a,c,f],col,kind);
   quad([b,c,f],[b,e,f],[b,e,g],[b,c,g],col,kind);
  }
  function crown(x,y,z,r,h,sides,col){
   for(let i=0;i<sides;i++){const a=i*2*Math.PI/sides,b=(i+1)*2*Math.PI/sides;tri([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x,y+h,z],[x+r*Math.cos(b),y,z+r*Math.sin(b)],col);}
  }
  return {tri,quad,box,crown,finish:()=>new Float32Array(data)};
 }
 R.mesh={builder,stride:10};
})(globalThis.Rail);

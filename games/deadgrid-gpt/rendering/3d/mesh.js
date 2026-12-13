"use strict";
// Reusable world-space geometry. Each vertex is XYZ + RGBA, with baked face lighting.
const DeadgridMesh3D = (() => {
  const palette = new Map();
  function rgba(hex) {
    if (!palette.has(hex)) {
      const n = parseInt(hex.slice(1), 16);
      palette.set(hex, [(n >> 16 & 255)/255, (n >> 8 & 255)/255, (n & 255)/255]);
    }
    return palette.get(hex);
  }
  const add = (a,b) => a.map((x,i)=>x+b[i]);
  const sub = (a,b) => a.map((x,i)=>x-b[i]);
  const mul = (a,k) => a.map(x=>x*k);
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit = a => mul(a,1/(Math.hypot(...a)||1));
  class Mesh {
    constructor(){ this.data=[]; }
    clear(){ this.data.length=0; }
    tri(a,b,c,color,alpha=1,emissive=false){
      const n=unit(cross(sub(b,a),sub(c,a)));
      const l=emissive?1:.52+.48*Math.max(0,n[0]*.36+n[1]*.48+n[2]*.8);
      const rgb=rgba(color);
      for(const v of [a,b,c])this.data.push(...v,rgb[0]*l,rgb[1]*l,rgb[2]*l,alpha);
    }
    quad(a,b,c,d,color,alpha=1,emissive=false){
      this.tri(a,b,c,color,alpha,emissive);this.tri(a,c,d,color,alpha,emissive);
    }
    floor(x,y,w,d,z,color,alpha=1,emissive=false){
      this.quad([x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z],color,alpha,emissive);
    }
    box(x,y,z,w,d,h,color,angle=0,top=color){
      if(w<=0||d<=0||h<=0)return;
      const p=[],c=Math.cos(angle),s=Math.sin(angle);
      for(const zz of [z,z+h])for(const [u,v] of [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]])p.push([x+u*c-v*s,y+u*s+v*c,zz]);
      this.quad(p[4],p[5],p[6],p[7],top);
      this.quad(p[3],p[2],p[1],p[0],color);
      for(let i=0;i<4;i++){const j=(i+1)%4;this.quad(p[i],p[j],p[j+4],p[i+4],color);}
    }
    tube(a,b,r,color,segments=8,alpha=1,emissive=false){
      const d=sub(b,a);if(Math.hypot(...d)<.001||r<=0)return;
      const axis=unit(d),u=unit(cross(axis,Math.abs(axis[2])>.9?[0,1,0]:[0,0,1])),v=cross(axis,u);
      const ring=(center,i)=>{const t=i*2*Math.PI/segments;return add(center,add(mul(u,Math.cos(t)*r),mul(v,Math.sin(t)*r)));};
      for(let i=0;i<segments;i++){
        const p=ring(a,i),q=ring(a,i+1),s=ring(b,i),t=ring(b,i+1);
        this.quad(p,q,t,s,color,alpha,emissive);this.tri(a,q,p,color,alpha,emissive);this.tri(b,s,t,color,alpha,emissive);
      }
    }
    sphere(x,y,z,rx,ry,rz,color,alpha=1,emissive=false){
      const point=(i,j)=>{const t=i*Math.PI/4-Math.PI/2,a=j*Math.PI/4;return [x+rx*Math.cos(t)*Math.cos(a),y+ry*Math.cos(t)*Math.sin(a),z+rz*Math.sin(t)];};
      for(let i=0;i<4;i++)for(let j=0;j<8;j++)this.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),color,alpha,emissive);
    }
  }
  return {Mesh};
})();

import * as T from 'three';
import {rng} from '../world-data.mjs';
// Indexed, opaque, genuinely tapered and curved blade surfaces. A central
// ridge makes each blade catch light like a folded leaf. No grass textures,
// alpha cards or camera-facing geometry. Geometry height stays in metres;
// instance transforms vary horizontal width and yaw only for correct fading.
export function createGrassGeometry(layer){
 const near=layer==='near',random=rng(near?7701:7702),p=[],c=[],idx=[];
 const blades=near?5:3,segments=near?3:2;
 for(let b=0;b<blades;b++){
  const angle=b*2.399+random()*.72,fx=Math.cos(angle),fz=Math.sin(angle),rx=-fz,rz=fx;
  const h=(near?.24:.29)+random()*(near?.28:.27),bend=h*(.28+random()*.45);
  const width=(near?.017:.036)+random()*(near?.013:.024),radius=(near?.11:.26)*Math.sqrt(random()),ox=fx*radius,oz=fz*radius;
  const start=p.length/3;
  for(let j=0;j<=segments;j++){
   const t=j/segments,y=h*t,curve=bend*t*t,cx=ox+fx*curve,cz=oz+fz*curve;
   const w=width*Math.pow(1-t,.75)*(.83+.17*Math.sin(t*Math.PI)),ridge=w*.21;
   const tint=.44+.53*Math.pow(t,.48);
   p.push(cx-rx*w,y,cz-rz*w,cx+fx*ridge,y,cz+fz*ridge,cx+rx*w,y,cz+rz*w);
   for(let k=0;k<3;k++){const f=tint*(k===1?1:.9);c.push(f,f,f*.91);}
   if(j<segments){const a=start+j*3,n=a+3;
    if(j===segments-1)idx.push(a,a+1,n+1,a+1,a+2,n+1);
    else idx.push(a,a+1,n,a+1,n+1,n,a+1,a+2,n+1,a+2,n+2,n+1);
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;
}

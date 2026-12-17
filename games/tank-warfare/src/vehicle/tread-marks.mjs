import * as T from 'three';
import {WORLD,height,roadDistance,rng} from '../world-data.mjs?v=6';
import {canvasTexture} from '../surface-textures.mjs?v=6';
import {TRACK_STYLE as S,createTrackPath,createTrackRing} from './track-path.mjs';
// One mesh, one texture and a bounded circular buffer for all track stamps.
// New stamps update only their own vertices; no per-frame world scans.
export function createTreadMarks(scene){
 const random=rng(5337),texture=canvasTexture(96,96,(c,w,h)=>{
  const im=c.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h,edge=Math.min(1,Math.min(u,1-u)*9,Math.min(v,1-v)*14);
   const bar=Math.abs(((v*3+Math.abs(u-.5)*.85)%1)-.5)<.23,center=Math.abs(u-.5)<.065;
   const i=(y*w+x)*4,grain=random(),a=edge*(bar&&!center?.77:.24)*(.66+grain*.34);
   im.data[i]=im.data[i+1]=im.data[i+2]=255;im.data[i+3]=Math.round(a*255);
  }c.putImageData(im,0,0);
 });
 const ring=createTrackRing(),p=new Float32Array(S.capacity*18),uv=new Float32Array(S.capacity*12),colors=new Float32Array(S.capacity*18);
 const geometry=new T.BufferGeometry(),position=new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage),color=new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage);
 for(let i=0;i<S.capacity;i++)uv.set([0,0,0,1,1,0,1,0,0,1,1,1],i*12);
 geometry.setAttribute('position',position);geometry.setAttribute('uv',new T.BufferAttribute(uv,2));geometry.setAttribute('color',color);geometry.setDrawRange(0,0);
 const material=new T.MeshBasicMaterial({map:texture,vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.69,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=-1;scene.add(mesh);
 const dirt=new T.Color('#514638'),grass=new T.Color('#484832'),tint=new T.Color();
 function stamp(s){
  if(Math.abs(s.x)>WORLD.size/2-1||Math.abs(s.z)>WORLD.size/2-1)return;
  const slot=ring.push(),o=slot*18,road=roadDistance(s.x,s.z),f=Math.max(0,Math.min(1,(7-road)/3));tint.copy(grass).lerp(dirt,f);
  const rx=Math.cos(s.yaw),rz=-Math.sin(s.yaw),fx=Math.sin(s.yaw),fz=Math.cos(s.yaw),w=S.width*.5,l=S.spacing*.54;
  const corners=[[-w,-l],[-w,l],[w,-l],[w,l]];
  for(let i=0;i<6;i++){
   const [a,b]=corners[[0,1,2,2,1,3][i]],x=s.x+rx*a+fx*b,z=s.z+rz*a+fz*b;
   const y=height(x,z)+(roadDistance(x,z)<5.7?.13:.065);
   p[o+i*3]=x;p[o+i*3+1]=y;p[o+i*3+2]=z;tint.toArray(colors,o+i*3);
  }
  position.addUpdateRange(o,18);color.addUpdateRange(o,18);position.needsUpdate=color.needsUpdate=true;geometry.setDrawRange(0,ring.count()*6);
 }
 const path=createTrackPath(stamp);
 return {update:path.update,reset(){path.reset();ring.reset();geometry.setDrawRange(0,0);position.clearUpdateRanges();color.clearUpdateRanges();},stats:()=>({stamps:ring.count(),capacity:ring.capacity})};
}

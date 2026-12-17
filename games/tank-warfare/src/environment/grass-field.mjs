import * as T from 'three';
import {WORLD} from '../world-data.mjs?v=6';
import {VEGETATION_STYLE as V,GRASS_PROFILES} from './vegetation-config.mjs';
import {sampleGrassCell,grassPlan,cellDistance,cellKey} from './grass-data.mjs?v=9';
import {createGrassGeometry} from './grass-geometry.mjs';
import {createGrassMaterial} from './grass-material.mjs';
// Static coarse coverage for the entire map plus a bounded, reusable high
// detail pool. Buffer writes occur only for newly entered cells; quality
// changes use a stable prefix of existing instances. All moving wind and
// distance transitions are shader-side.
export function createGrass(scene){
 const geo={near:createGrassGeometry('near'),far:createGrassGeometry('far')};
 const mats={near:createGrassMaterial('near'),far:createGrassMaterial('far')};
 const near=[],farPool=[],far=new Map(),active=new Map(),dummy=new T.Object3D(),color=new T.Color();
 let quality='high',profile=GRASS_PROFILES.high,lastX=Infinity,lastZ=Infinity,plan=null,queue=[],farQueue=[],profileDirty=true,staticMode=!mats.near.animated||!mats.far.animated;
 function meshFor(layer,capacity){
  const mesh=new T.InstancedMesh(geo[layer],mats[layer].material,capacity);
  mesh.count=0;mesh.visible=false;mesh.castShadow=false;mesh.receiveShadow=true;
  if(layer==='near')mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(mesh);return {mesh,key:null,total:0,cx:0,cz:0};
 }
 function fill(slot,cx,cz,layer){
  const size=layer==='near'?V.nearCell:V.farCell,capacity=layer==='near'?V.nearCapacity:V.farCapacity;
  const entries=sampleGrassCell(cx,cz,size,capacity,layer),mesh=slot.mesh;
  mesh.count=entries.length;
  for(let i=0;i<entries.length;i++){const e=entries[i];
   dummy.position.set(e.x,e.y,e.z);dummy.rotation.set(0,e.yaw,0);dummy.scale.set(e.width,1,e.width);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
   color.set(V.grassTints[e.tint]);mesh.setColorAt(i,color);
  }
  mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  mesh.computeBoundingSphere();if(mesh.boundingSphere)mesh.boundingSphere.radius+=.5;
  slot.cx=cx;slot.cz=cz;slot.key=cellKey(cx,cz);slot.total=entries.length;
 }
 function count(slot,layer){const cap=layer==='near'?V.nearCapacity:V.farCapacity,n=layer==='near'?profile.nearCount:profile.farCount;slot.mesh.count=Math.min(slot.total,Math.round(slot.total*n/cap));}
 for(let i=0;i<V.nearPool;i++)near.push(meshFor('near',V.nearCapacity));
 // Coarse coverage is pooled as well: expanding the map does not multiply
 // the maximum grass buffers. 225 cells cover the worst-case high-radius disk.
 for(let i=0;i<225;i++)farPool.push(meshFor('far',V.farCapacity));
 function refresh(x,z,prime=false){
  lastX=x;lastZ=z;profileDirty=false;plan=grassPlan(x,z,quality);
  const wantNear=new Set(staticMode?[]:plan.near.map(c=>c.key)),wantFar=new Set(plan.far.map(c=>c.key));
  for(const [key,slot] of active){if(!wantNear.has(key)){slot.key=null;slot.mesh.visible=false;active.delete(key);}else{count(slot,'near');slot.mesh.visible=cellDistance(slot.cx,slot.cz,V.nearCell,x,z)<=profile.nearEnd+V.updateDistance;}}
  for(const [key,slot] of far){if(!wantFar.has(key)){slot.key=null;slot.mesh.visible=false;far.delete(key);}else{count(slot,'far');slot.mesh.visible=slot.mesh.count>0;}}
  farQueue=plan.far.filter(c=>!far.has(c.key));
  queue=staticMode?[]:plan.near.filter(c=>!active.has(c.key));
  if(prime){drainFar(farQueue.length);drain(x,z,queue.length);}
 }
 function drainFar(budget){
  while(farQueue.length&&budget-->0){const c=farQueue.shift();if(far.has(c.key))continue;const slot=farPool.find(s=>s.key===null);if(!slot)break;fill(slot,c.cx,c.cz,'far');count(slot,'far');slot.mesh.visible=slot.mesh.count>0;far.set(c.key,slot);}
 }
 function drain(x,z,budget){
  while(queue.length&&budget-->0){
   const c=queue.shift();if(active.has(c.key))continue;const slot=near.find(s=>s.key===null);if(!slot)break;
   fill(slot,c.cx,c.cz,'near');count(slot,'near');slot.mesh.visible=slot.mesh.count>0&&cellDistance(c.cx,c.cz,V.nearCell,x,z)<=profile.nearEnd+V.updateDistance;active.set(c.key,slot);
  }
 }
 function update(x,z,prime=false){
  const delta=Math.hypot(x-lastX,z-lastZ);
  if(prime||profileDirty||delta>=V.updateDistance)refresh(x,z,prime||delta>V.nearCell*2);
  if(farQueue.length)drainFar(4);if(queue.length)drain(x,z,3);
 }
 function setQuality(q){const next=GRASS_PROFILES[q]?q:'medium';if(next===quality&&!profileDirty)return;quality=next;profile=GRASS_PROFILES[quality];mats.near.setProfile(profile);mats.far.setProfile(profile);profileDirty=true;}
 function useStaticFallback(){staticMode=true;for(const slot of near)slot.mesh.material=mats.near.fallback;for(const slot of farPool)slot.mesh.material=mats.far.fallback;lastX=Infinity;}
 if(staticMode)useStaticFallback();
 setQuality('high');
 return {update,setQuality,useStaticFallback,animated:()=>!staticMode,stats:()=>({near:active.size,far:far.size,pending:queue.length+farQueue.length,farCapacity:farPool.length})};
}

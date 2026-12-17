import {WORLD,rng,height,roadDistance,clamp,buildingAt} from '../world-data.mjs?v=9';
import {meadowHabitat} from './habitat.mjs';
import {VEGETATION_STYLE as V,GRASS_PROFILES} from './vegetation-config.mjs';
export const cellKey=(x,z)=>x+','+z;
const frac=x=>x-Math.floor(x);
export function cellDistance(cx,cz,size,x,z){
 const dx=Math.max(cx*size-x,0,x-(cx+1)*size),dz=Math.max(cz*size-z,0,z-(cz+1)*size);
 return Math.hypot(dx,dz);
}
export function selectGrassCells(x,z,size,range){
 const out=[],min=Math.ceil(-WORLD.size/2/size)-1,max=Math.ceil(WORLD.size/2/size);
 for(let cz=Math.max(min,Math.floor((z-range)/size));cz<=Math.min(max,Math.floor((z+range)/size));cz++)
  for(let cx=Math.max(min,Math.floor((x-range)/size));cx<=Math.min(max,Math.floor((x+range)/size));cx++){
   if((cx+1)*size<=-WORLD.size/2||cx*size>=WORLD.size/2||(cz+1)*size<=-WORLD.size/2||cz*size>=WORLD.size/2)continue;
   const distance=cellDistance(cx,cz,size,x,z);if(distance<=range)out.push({cx,cz,key:cellKey(cx,cz),distance});
  }
 return out.sort((a,b)=>a.distance-b.distance||a.cz-b.cz||a.cx-b.cx);
}
// Low-discrepancy candidate positions are filtered by a continuous meadow habitat.
// Density varies organically without cell-aligned boundaries.
// Separate salts keep the fine and coarse layers decorrelated. Road edges
// thin naturally; every accepted position stays fixed across quality changes.
export function sampleGrassCell(cx,cz,size,count,layer){
 const random=rng((Math.imul(cx,73856093)^Math.imul(cz,19349663)^(layer==='near'?4729:9833))>>>0),ox=random(),oz=random(),out=[];
 for(let i=0;i<count;i++){
  const x=(cx+frac(ox+i*.754877666+(random()-.5)*.027))*size;
  const z=(cz+frac(oz+i*.569840296+(random()-.5)*.027))*size;
  const habitat=meadowHabitat(x,z),edge=roadDistance(x,z),accept=clamp((edge-3.5)/2.3,0,1)*habitat.density,keep=random();
  const yaw=random()*Math.PI*2,width=(.82+random()*.38)*(.85+habitat.density*.22),tint=Math.floor(random()*V.grassTints.length);
  if(Math.abs(x)>WORLD.size/2-1||Math.abs(z)>WORLD.size/2-1||keep>=accept||buildingAt(x,z,.2))continue;
  out.push({x,z,y:height(x,z)-.055,yaw,width,tint});
 }
 return out;
}
export function grassPlan(x,z,quality){
 const profile=GRASS_PROFILES[quality]||GRASS_PROFILES.medium;
 return {profile,near:selectGrassCells(x,z,V.nearCell,profile.nearEnd+V.prefetch),far:selectGrassCells(x,z,V.farCell,profile.farEnd+V.prefetch)};
}

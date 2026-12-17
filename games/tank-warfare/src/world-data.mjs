import {createBuildingLayout,intersectsBuilding,inSpawnZone,TEAM_ZONES} from './environment/building-data.mjs';
import {createShrubField} from './environment/shrub-data.mjs?v=8';
// DOM-free deterministic terrain, obstacle and world contracts. Metres, +Y up, +Z forward.
export const WORLD=Object.freeze({size:960,limit:470,seed:27183,spawn:{x:0,z:0},cells:16});
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function rng(seed=WORLD.seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export const roadX=z=>24*Math.sin(z*.014)+12*Math.sin(z*.032);
export const roadDistance=(x,z)=>Math.abs(x-roadX(z));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
export function height(x,z){
 const hill=(cx,cz,s,h)=>h*Math.exp(-((x-cx)**2+(z-cz)**2)/(s*s));
 const base=2.8*Math.sin(x*.026+z*.013)+2.2*Math.sin(z*.032-x*.018)+.65*Math.sin(x*.074+z*.04);
 const upland=hill(-155,100,105,20)+hill(165,-155,100,26)+hill(215,185,85,17)+hill(-240,-220,65,18)+hill(370,300,98,24)+hill(-380,320,110,25)+hill(355,-355,100,23)+hill(-350,-370,90,19);
 const road=1.5*Math.sin(z*.025)+.65*Math.sin(z*.063);
 const blend=smooth(3.8,15,roadDistance(x,z));
 return road*(1-blend)+(base+upland)*blend;
}
export const BUILDINGS=createBuildingLayout({height,roadDistance,limit:WORLD.limit});
export function buildingAt(x,z,r=0){return BUILDINGS.some(b=>intersectsBuilding(b,x,z,r));}
export function createWorld(){
 const random=rng(), trees=[], rocks=[], cells=new Map();
 const key=(x,z)=>Math.floor(x/WORLD.cells)+','+Math.floor(z/WORLD.cells);
 const add=(item,r)=>{const o={x:item.x,z:item.z,r};const k=key(o.x,o.z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(o);};
 function near(x,z,r){for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of cells.get((Math.floor(x/WORLD.cells)+i)+','+(Math.floor(z/WORLD.cells)+j))||[])if(Math.hypot(x-o.x,z-o.z)<o.r+r)return true;return false;}
 for(let i=0;i<6500&&trees.length<860;i++){
  const x=(random()-.5)*(WORLD.size-30),z=(random()-.5)*(WORLD.size-30);
  const forest=Math.sin(x*.027+z*.012)+Math.cos(z*.035-x*.009);
  if(inSpawnZone(x,z,6)||buildingAt(x,z,3)||roadDistance(x,z)<10||Math.hypot(x,z)<22||forest<-.25||near(x,z,2.1))continue;
  const item={x,z,scale:.68+random()*.9,yaw:random()*Math.PI*2,kind:random()<.35?'pine':'oak'};trees.push(item);add(item,.65*item.scale);
 }
 for(let i=0;i<2300&&rocks.length<290;i++){
  const x=(random()-.5)*(WORLD.size-30),z=(random()-.5)*(WORLD.size-30),baseScale=.45+random()*2.1;
  const scale=baseScale<=1.25?baseScale*1.2:baseScale;
  if(inSpawnZone(x,z,6)||buildingAt(x,z,3)||roadDistance(x,z)<8||Math.hypot(x,z)<20||near(x,z,scale*1.3))continue;
  const item={x,z,scale,baseScale,yaw:random()*Math.PI*2};rocks.push(item);add(item,scale*.78);
 }
 const blocked=(x,z,r=1.85)=>Math.abs(x)>WORLD.limit-r||Math.abs(z)>WORLD.limit-r||near(x,z,r)||buildingAt(x,z,r);
 const shrubs=createShrubField({size:WORLD.size,seed:WORLD.seed,rng,roadX,roadDistance,blocked:(x,z,r)=>blocked(x,z,r)||inSpawnZone(x,z,3)});
 return {trees,rocks,buildings:BUILDINGS,spawnZones:TEAM_ZONES,shrubs:shrubs.items,querySoftVegetation:shrubs.query,blocked};
}

// Shared deterministic static-building definitions; footprints are axis-aligned.
export const BUILDING_TYPES=Object.freeze({
 cottage:Object.freeze({width:8,depth:11,height:3.6,roof:1.9}),
 barn:Object.freeze({width:12,depth:17,height:5,roof:2.8}),
 workshop:Object.freeze({width:10,depth:14,height:4.1,roof:1.7})
});
export const TEAM_ZONES=Object.freeze([
 Object.freeze({id:'blue',x:-100,z:-365,yaw:0,color:'#78aaf0'}),
 Object.freeze({id:'red',x:100,z:365,yaw:Math.PI,color:'#e47e70'})
]);
export function inSpawnZone(x,z,margin=0){return TEAM_ZONES.some(s=>Math.abs(x-s.x)<43+margin&&Math.abs(z-s.z)<38+margin);}
export function intersectsBuilding(b,x,z,r=0){const dx=Math.max(0,Math.abs(x-b.x)-b.width/2),dz=Math.max(0,Math.abs(z-b.z)-b.depth/2);return Math.hypot(dx,dz)<=r;}
export function createBuildingLayout({height,roadDistance,limit}){
 const result=[];
 const sites=[['cottage',-70,-110],['barn',75,105],['workshop',-160,180],['cottage',175,-95]];
 for(const [kind,cx,cz] of sites){
  const spec=BUILDING_TYPES[kind];let best=null;
  for(let dz=-45;dz<=45;dz+=5)for(let dx=-45;dx<=45;dx+=5){
   const x=cx+dx,z=cz+dz;if(Math.abs(x)>limit-20||Math.abs(z)>limit-20||inSpawnZone(x,z,18)||roadDistance(x,z)<spec.width/2+22||result.some(b=>Math.hypot(x-b.x,z-b.z)<35))continue;
   let lo=Infinity,hi=-Infinity;
   for(const ox of [-spec.width/2,0,spec.width/2])for(const oz of [-spec.depth/2,0,spec.depth/2]){const h=height(x+ox,z+oz);lo=Math.min(lo,h);hi=Math.max(hi,h);}
   const range=hi-lo,score=range+Math.hypot(dx,dz)*.009;
   if(range<=1.05&&(!best||score<best.score))best={id:'building-'+(result.length+1),kind,x,z,...spec,base:hi+.035,foundation:hi-lo+.16,slopeRange:range,score};
  }
  if(best)result.push(Object.freeze(best));
 }
 return Object.freeze(result);
}

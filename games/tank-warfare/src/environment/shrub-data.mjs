// Pure shrub placement; injected world primitives avoid circular imports.
// Stable ids and soft-vegetation metadata are reserved for future gameplay.
// Shrubs never enter the hard-obstacle index.
export const SHRUB_STYLE=Object.freeze({max:360,cell:16,roadClearance:7.5,spawnClearance:18,minSpacing:1.6});
export function createShrubField({size,seed,rng,roadX,roadDistance,blocked}){
 const random=rng((seed^0x5a9c70)>>>0),items=[],cells=new Map(),S=SHRUB_STYLE;
 const key=(x,z)=>Math.floor(x/S.cell)+','+Math.floor(z/S.cell);
 function query(x,z,radius=0){
  const result=[],reach=radius+5;
  for(let cz=Math.floor((z-reach)/S.cell);cz<=Math.floor((z+reach)/S.cell);cz++)
   for(let cx=Math.floor((x-reach)/S.cell);cx<=Math.floor((x+reach)/S.cell);cx++)
    for(const s of cells.get(cx+','+cz)||[])if(Math.hypot(x-s.x,z-s.z)<=radius+s.radius)result.push(s);
  return result;
 }
 function add(x,z,group,scale){
  if(items.length>=S.max||Math.abs(x)>size/2-12||Math.abs(z)>size/2-12||Math.hypot(x,z)<S.spawnClearance||roadDistance(x,z)<S.roadClearance+scale*.6||blocked(x,z,Math.max(2.8,scale*.65)))return;
  if(query(x,z,.4).some(s=>Math.hypot(x-s.x,z-s.z)<S.minSpacing))return;
  const large=items.length%3===0||items.length%7===0;
  const profile=large?{widthScale:Math.max(1.65,scale*1.42),heightScale:Math.max(1.48,scale*1.29)}:{widthScale:scale*1.12,heightScale:scale*1.08};
  const item={id:'shrub-'+String(items.length+1).padStart(3,'0'),kind:'shrub',group,x,z,scale,yaw:random()*6.28318530718,...profile,radius:profile.widthScale*1.55,height:profile.heightScale*2.05,concealmentEligible:large,passThrough:true,vegetationClass:'soft'};
  items.push(item);const k=key(x,z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(item);
 }
 // Discontinuous roadside hedgerows with bends and naturally varying gaps.
 for(let i=0;i<Math.round(size/54);i++){
  const start=-size/2+40+i*49+random()*13,side=i%2?1:-1,offset=11+random()*13;
  const length=17+random()*29,group='hedge-'+i;
  for(let d=0;d<length;d+=2.1+random()*2.2){const z=start+d,x=roadX(z)+side*(offset+Math.sin(d*.14+i)*2.2+(random()-.5)*2.1);
   if(random()>.12)add(x,z,group,.72+random()*.83);}
 }
 // Irregular meadow and woodland-edge thickets, not an evenly spaced grid.
 for(let i=0;i<Math.round(size*size/14500);i++){
  const x=(random()-.5)*(size-48),z=(random()-.5)*(size-48),group='thicket-'+i;
  for(let j=0;j<5;j++){const a=random()*6.28,r=2+random()*7;add(x+Math.cos(a)*r,z+Math.sin(a)*r,group,.65+random()*1.05);}
 }
 return {items,query};
}

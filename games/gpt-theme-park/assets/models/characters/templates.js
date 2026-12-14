'use strict';
const ParkCharacterTemplates=(()=>{
 // Carried items are visible in public travel/queue poses only, not inside service geometry.
 const carryStages=new Set(['wandering','headingRide','headingShop','headingRest','headingCarnival','queue','queueExit','leaving','outside']);
 // Character-specific detail; never modify the shared world geometry settings.
 function detailGeometry(geo,segments,rings,rodSides){
  return {...geo,
   sphere:(x,y,z,rx,ry,rz,c,n=20,m=12)=>geo.sphere(x,y,z,rx,ry,rz,c,Math.min(n,segments),Math.min(m,rings),true),
   cylinder:(x,y,z,r1,r2,h,c,n=16)=>geo.cylinder(x,y,z,r1,r2,h,c,Math.min(n,segments)),
   rod:(a,b,r,c,n=8)=>geo.rod(a,b,r,c,Math.min(n,rodSides))};
 }
 function create(geometry,vertexStride=10){
  // CPU-only scratch mesh, independent of the scene's active world buffer.
  let verts=[];
  const geo=geometry.create(()=>verts,vertexStride);
  const profiles={high:detailGeometry(geo,10,5,5),medium:detailGeometry(geo,6,3,3),low:detailGeometry(geo,4,2,3)};
  const bodies=Object.fromEntries(Object.entries(profiles).map(([key,geometry])=>{
   const equipment=ParkCharacterEquipment.create(geometry);
   return [key,{...ParkCharacterBody.create(geometry,ParkCharacterClothing.create(geometry),ParkCharacterHair.create(geometry),equipment,ParkCharacterStaff.create(geometry,equipment)),merchandise:equipment.merchandise}];
  }));
  const guestTemplates=new Map();
 function guestTemplate(g,detail='high',retire){
  if(!Object.hasOwn(bodies,detail))detail='high';
  const seated=ParkCharacterBody.seatedPose(g),pose=seated?'seated':'normal';
  const owned=g.role?undefined:g.merchandise,top=owned?.top,item=owned?.carry;
  const carry=item&&!seated&&!g.rideBasis&&!g.accessibleSeat&&g.shopSeat==null&&carryStages.has(g.stage)?item:null;
  const cacheKey=(detail==='high'?pose:pose+':'+detail)+(carry?':carry':'');
  const {visitorBody,legacyBody,merchandise}=bodies[detail];
  let cached=guestTemplates.get(g.id);
  if(cached?.guest!==g){cached={guest:g,top,item};guestTemplates.set(g.id,cached)}
  else if(cached.top!==top||cached.item!==item){
   // A new carried item leaves existing unadorned/seated meshes valid. A new
   // garment invalidates all poses; release only obsolete GPU entries.
   const all=cached.top!==top;
   for(const key of Object.keys(cached))if(key==='normal'||key==='seated'||key.startsWith('normal:')||key.startsWith('seated:')){
    if(all||key.endsWith(':carry')){retire?.(cached[key]);delete cached[key]}
   }
   cached.top=top;cached.item=item;
  }
  if(cached[cacheKey])return cached[cacheKey];
  verts=[];const s=g.scale,chair=g.mobility==='wheelchair',bodyY=ParkCharacterBody.torsoHeight(s,seated,chair);
  if(g.appearance&&!g.role){
   // Only on cache miss: overlay clothing data without changing base appearance.
   const dressed=top?.model==='garment'?{...g,appearance:{...g.appearance,top:top.top,topColor:top.color}}:g;
   visitorBody(dressed,s,bodyY,seated,chair);
  }
  else{
  legacyBody(g,s,bodyY,seated,chair);
  }
  if(carry)merchandise(carry,s,bodyY);
  const data=new Float32Array(verts);verts=[];cached[cacheKey]=data;return data;
 }
 function prune(active){for(const [id,cached] of guestTemplates)if(!active.has(id)||(typeof active.get==='function'&&active.get(id)!==cached.guest))guestTemplates.delete(id)}
 function clear(){guestTemplates.clear()}
  return {guestTemplate,cache:guestTemplates,prune,clear};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCharacterTemplates;

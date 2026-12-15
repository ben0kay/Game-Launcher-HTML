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
 // Six finite local poses, staggered by immutable employee identity.
 function gestureFrame(g,minute,animate,detail,service,out){
  if(!animate||detail==='low'||!g.uniform?.gesture||!service||
     !Number.isFinite(minute)||!Number.isFinite(g.gestureOffset)||
     (g.stage!=='staffIdle'&&g.stage!=='staffWalking'))return 0;
  const phase=((minute+g.gestureOffset)%14+14)%14;
  if(phase>=2.4)return 0;
  if(!service.coverage(g,out)?.active)return 0;
  return Math.min(6,1+Math.floor(phase*2.5));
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
 function guestTemplate(g,detail='high',retire,gesture=0){
  if(!Object.hasOwn(bodies,detail))detail='high';
  const lying=!!g.medicalBasis&&!g.role;
  const medicalCarry=g.role&&['front','rear','escort'].includes(g.medicalCarry)?g.medicalCarry:null;
  const seated=!lying&&ParkCharacterBody.seatedPose(g),pose=seated?'seated':'normal';
  gesture=!seated&&detail!=='low'&&g.uniform?.gesture&&Number.isInteger(gesture)&&gesture>=1&&gesture<=6?gesture:0;
  const owned=g.role?undefined:g.merchandise,top=owned?.top,item=owned?.carry,rainwear=owned?.weatherCarry?g.rainwearEquipped:null;
  const active=rainwear??item;
  const carry=active&&!lying&&!seated&&!g.rideBasis&&!g.accessibleSeat&&g.shopSeat==null&&carryStages.has(g.stage)?active:null;
  const cacheKey=(detail==='high'?pose:pose+':'+detail)+(lying?':medical-lying':medicalCarry?':medical-'+medicalCarry:'')+(carry?(rainwear?':rainwear':':carry'):'')+(gesture?':gesture'+gesture:'');
  const {visitorBody,legacyBody,merchandise}=bodies[detail];
  let cached=guestTemplates.get(g.id);
  if(cached?.guest!==g){cached={guest:g,top,item,rainwear};guestTemplates.set(g.id,cached)}
  else {
   const all=cached.top!==top,carryChanged=cached.item!==item;
   const rainChanged=!!rainwear&&(cached.rainwear?.id!==rainwear.id||cached.rainwear?.color!==rainwear.color);
   if(all||carryChanged||rainChanged){
    // Keep base and balloon templates when an umbrella is equipped; retire only
    // obsolete color variants so repeated showers cannot grow the GPU atlas.
    for(const key of Object.keys(cached))if(key==='normal'||key==='seated'||key.startsWith('normal:')||key.startsWith('seated:')){
     if(all||carryChanged&&key.endsWith(':carry')||rainChanged&&key.endsWith(':rainwear')){retire?.(cached[key]);delete cached[key]}
    }
    cached.top=top;cached.item=item;
   }
   if(rainwear)cached.rainwear=rainwear;
  }
  if(cached[cacheKey])return cached[cacheKey];
  // Omit mobility equipment from the lying mesh only; the visitor retains it.
  const visual=lying?{...g,mobility:'walking'}:g;
  verts=[];const s=g.scale,chair=visual.mobility==='wheelchair',bodyY=ParkCharacterBody.torsoHeight(s,seated,chair);
  if(g.appearance&&!g.role){
   // Only on cache miss: overlay clothing data without changing base appearance.
   const dressed=top?.model==='garment'?{...visual,appearance:{...visual.appearance,top:top.top,topColor:top.color}}:visual;
   visitorBody(dressed,s,bodyY,seated,chair);
  }
  else{
  legacyBody(visual,s,bodyY,seated,chair,gesture);
  }
  if(carry)merchandise(carry,s,bodyY);
  const data=new Float32Array(verts);verts=[];cached[cacheKey]=data;return data;
 }
 function prune(active){for(const [id,cached] of guestTemplates)if(!active.has(id)||(typeof active.get==='function'&&active.get(id)!==cached.guest))guestTemplates.delete(id)}
 function clear(){guestTemplates.clear()}
  return {guestTemplate,cache:guestTemplates,prune,clear};
 }
 return {create,gestureFrame};
})();
if(typeof module!=='undefined')module.exports=ParkCharacterTemplates;

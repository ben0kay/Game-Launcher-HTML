'use strict';
const ParkCharacterTemplates=(()=>{
 // Carried items are visible in public travel/queue poses only, not inside service geometry.
 const actionKind=g=>!g.role&&g.stage==='motionSickness'?'sickness':g.role&&g.uniform?.tool==='mop'&&g.job?.phase==='work'&&g.job.target?.presentation==='mop'?'mop':null;
 const stationaryPose=g=>actionKind(g)!==null;
 function actionFrame(g,minute,animate,detail){
  const kind=actionKind(g);return kind?actionPoseFrame(kind,g,minute,animate,detail):0;
 }
 function actionPoseFrame(kind,g,minute,animate,detail){
  if(!animate||detail==='low')return 2;
  if(kind==='sickness'){
   const p=g.sicknessProgress??0;
   return p<.15||p>.85?1:p<.30||p>.70?2:3;
  }
  // Three cached stroke positions on the simulation clock; no wall-time timers.
  const phase=((Number.isFinite(minute)?minute:0)%1.2+1.2)%1.2;
  return phase<.3?1:phase<.6?2:phase<.9?3:2;
 }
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
  const profiles={high:detailGeometry(geo,7,4,4),medium:detailGeometry(geo,5,3,3),low:detailGeometry(geo,3,2,3)};
  const bodies=Object.fromEntries(Object.entries(profiles).map(([key,geometry])=>{
   const equipment=ParkCharacterEquipment.create(geometry);
   return [key,{...ParkCharacterBody.create(geometry,ParkCharacterClothing.create(geometry),ParkCharacterHair.create(geometry),equipment,ParkCharacterStaff.create(geometry,equipment)),merchandise:equipment.merchandise}];
  }));
  const guestTemplates=new Map();
  let meshes=0;
  const baseKeys={high:['normal','seated'],medium:['normal:medium','seated:medium'],low:['normal:low','seated:low']};
 function guestTemplate(g,detail='high',retire,gesture=0,frame,minute,animate){
  if(!Object.hasOwn(bodies,detail))detail='high';
  let cached=guestTemplates.get(g.id);
  const owned=g.role?undefined:g.merchandise,top=owned?.top,item=owned?.carry;
  // Ordinary unchanged visitors already have exactly the base mesh needed.
  // No key construction, action resolution or attachment retirement on this path.
  if(cached?.guest===g&&!g.role&&!g.medicalBasis&&g.stage!=='motionSickness'&&!top&&!item&&!owned?.weatherCarry&&!cached.top&&!cached.item&&!cached.rainwear){
   const mesh=cached[baseKeys[detail][ParkCharacterBody.seatedPose(g)?1:0]];
   if(mesh)return mesh;
  }
  const lying=!!g.medicalBasis&&!g.role;
  const medicalCarry=g.role&&['front','rear','escort'].includes(g.medicalCarry)?g.medicalCarry:null;
  const seated=!lying&&ParkCharacterBody.seatedPose(g);
  const action=actionKind(g);
  if(action&&frame===undefined&&minute!==undefined)frame=actionPoseFrame(action,g,minute,animate,detail);
  const actionPose=action?(Number.isInteger(frame)&&frame>=1&&frame<=3?frame:2):0;
  gesture=!seated&&detail!=='low'&&g.uniform?.gesture&&Number.isInteger(gesture)&&gesture>=1&&gesture<=6?gesture:0;
  const rainwear=owned?.weatherCarry?g.rainwearEquipped:null;
  const active=rainwear??item;
  const carry=active&&!lying&&!seated&&!g.rideBasis&&!g.accessibleSeat&&g.shopSeat==null&&carryStages.has(g.stage)?active:null;
  const cacheKey=baseKeys[detail][seated?1:0]+(lying?':medical-lying':medicalCarry?':medical-'+medicalCarry:'')+(carry?(rainwear?':rainwear':':carry'):'')+(gesture?':gesture'+gesture:'')+(action?':'+action+actionPose:'');
  const {visitorBody,legacyBody,merchandise}=bodies[detail];
  if(cached?.guest!==g){if(cached)meshes-=Object.keys(cached).length-4;cached={guest:g,top,item,rainwear};guestTemplates.set(g.id,cached)}
  else {
   const all=cached.top!==top,carryChanged=cached.item!==item;
   const rainChanged=!!rainwear&&(cached.rainwear?.id!==rainwear.id||cached.rainwear?.color!==rainwear.color);
   if(all||carryChanged||rainChanged){
    // Keep base and balloon templates when an umbrella is equipped; retire only
    // obsolete color variants so repeated showers cannot grow the GPU atlas.
    for(const key of Object.keys(cached))if(key==='normal'||key==='seated'||key.startsWith('normal:')||key.startsWith('seated:')){
     if(all||carryChanged&&key.endsWith(':carry')||rainChanged&&key.endsWith(':rainwear')){retire?.(cached[key]);delete cached[key];meshes--}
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
   visitorBody(dressed,s,bodyY,seated,chair,action==='sickness'?actionPose:0);
  }
  else{
  legacyBody(visual,s,bodyY,seated,chair,gesture,action==='sickness'?actionPose:0,action==='mop'?actionPose:0);
  }
  if(carry)merchandise(carry,s,bodyY);
  const data=new Float32Array(verts);verts=[];cached[cacheKey]=data;meshes++;return data;
 }
 function prune(active){for(const [id,cached] of guestTemplates)if(!active.has(id)||(typeof active.get==='function'&&active.get(id)!==cached.guest)){meshes-=Object.keys(cached).length-4;guestTemplates.delete(id)}}
 function clear(){guestTemplates.clear();meshes=0}
  return {guestTemplate,cache:guestTemplates,prune,clear,get meshCount(){return meshes}};
 }
 return {create,gestureFrame,actionFrame,stationaryPose};
})();
if(typeof module!=='undefined')module.exports=ParkCharacterTemplates;

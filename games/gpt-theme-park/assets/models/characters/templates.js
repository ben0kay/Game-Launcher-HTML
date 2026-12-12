'use strict';
const ParkCharacterTemplates=(()=>{
 function create(geometry,vertexStride=10){
  // CPU-only scratch mesh, independent of the scene's active world buffer.
  let verts=[];
  const geo=geometry.create(()=>verts,vertexStride);
  const equipment=ParkCharacterEquipment.create(geo);
  const {visitorBody,legacyBody}=ParkCharacterBody.create(geo,ParkCharacterClothing.create(geo),ParkCharacterHair.create(geo),equipment,ParkCharacterStaff.create(geo,equipment));
  const guestTemplates=new Map();
 function guestTemplate(g){
  const seated=(g.stage==='riding'||g.stage==='resting'||g.shopSeat!=null)&&!g.accessibleSeat&&g.mobility!=='wheelchair',cacheKey=seated?'seated':'normal';
  let cached=guestTemplates.get(g.id);if(cached?.guest===g&&cached[cacheKey])return cached[cacheKey];
  if(cached?.guest!==g){cached={guest:g};guestTemplates.set(g.id,cached)}
  verts=[];const s=g.scale,chair=g.mobility==='wheelchair',bodyY=chair?.45:seated?.12*s:.48*s;
  if(g.appearance&&!g.role)visitorBody(g,s,bodyY,seated,chair);
  else{
  legacyBody(g,s,bodyY,seated,chair);
  }
  const data=new Float32Array(verts);verts=[];cached[cacheKey]=data;return data;
 }
 function prune(active){for(const id of guestTemplates.keys())if(!active.has(id))guestTemplates.delete(id)}
 function clear(){guestTemplates.clear()}
  return {guestTemplate,cache:guestTemplates,prune,clear};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCharacterTemplates;

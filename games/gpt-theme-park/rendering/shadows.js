'use strict';
// Contact mesh generation is independent of the GPU pass and shares the scene vertex sink.
const ParkShadows=(()=>{
 function geometry(getVertices,ParkModel){
 function contactPatch(x,z,rx,rz,weight){const verts=getVertices();
  for(const [u,v] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]){
   // Colour channels carry local coordinates and signed rectangular/round weight.
   verts.push(x+u*rx,.174,z+v*rz,u,v,weight,0,1,0,1);
  }
 }
 function staticContact(builds,parcels,high,perimeter){
  const M=ParkModel,rim=high?.86:.68;
  const trees=new Set(M.catalogue.scenery.groups.find(group=>group.key==='trees').ids);
  perimeter(M.boundary({parcels}),rim);
  for(const b of builds){
   const item=M.items[b.id];
   if(!item||item.cat==='paths'||M.constructing(b))continue;
   const f=M.footprint(b.id,b.x,b.z,b.rot),scenery=item.cat==='scenery';
   const x=(f.x+f.w/2)*M.TILE,z=(f.z+f.h/2)*M.TILE;
   if(scenery&&trees.has(b.id))contactPatch(x,z,rim*1.2,rim*1.2,-.88);
   else if(!scenery)contactPatch(x,z,f.w*M.TILE/2+rim,f.h*M.TILE/2+rim,.94);
   else if(high)contactPatch(x,z,f.w*M.TILE/2+.24,f.h*M.TILE/2+.24,-.58);
  }
 }
 function guestContact(guests,high,visibleGuest,pose=null){
  for(const g of guests){
   if(!visibleGuest(g)||g.stage==='riding'||g.shopSeat!=null||(g.y??0)>.45)continue;
   const reach=(g.scale??1)*(high?.50:.36);
   const render=pose?pose(g):g;
   contactPatch(render.x,render.z,reach,reach*.76,-.74);
  }
 }
 return {contactPatch,staticContact,guestContact};
 }
 // Per-renderer caches. Scene decides when to execute these two ordered passes.
 function create(gl,loc,shadowSupported,{replace,upload,releaseBuffer,staticContact,guestContact,boundary}){
 let boundaryShadowMesh,boundaryShadowKey=null,transportShadowKey=null,contactMesh,contactGuests,contactKey=null;
 function beginGroundShade(clear){
  if(clear)gl.clear(gl.STENCIL_BUFFER_BIT);
  gl.enable(gl.STENCIL_TEST);
  gl.stencilFunc(gl.EQUAL,0,0xff);
  gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);
 }
 function endGroundShade(){
  gl.depthMask(true);
  gl.disable(gl.BLEND);
  gl.disable(gl.STENCIL_TEST);
 }
 function drawContact(ownedKey,projected,graphics,contact,lighting,revision,builds,parcels,guests,mesh,pose=null){
  const strength=(graphics?.contactStrength??.75)*(contact===2?.29:.19)*(1-lighting.night*.48);
  if(!contact||!strength){
   if(contactMesh)releaseBuffer(contactMesh.buffer);
   if(contactGuests)releaseBuffer(contactGuests.buffer);
   contactMesh=contactGuests=contactKey=null;
   return;
  }
  const level=contact===2,key=revision+':'+ownedKey+':'+contact;
  if(contactKey!==key){
   contactKey=key;contactMesh=replace(contactMesh,()=>staticContact(builds,parcels,level));
  }
  if(guests.length)contactGuests=upload(()=>guestContact(guests,level,pose),contactGuests,gl.DYNAMIC_DRAW);
  else if(contactGuests){releaseBuffer(contactGuests.buffer);contactGuests=null}
  // Keep pixels shaded by the sun pass out of the contact pass.
  beginGroundShade(!projected);
  gl.uniform1f(loc.uContact,strength);
  mesh(contactGuests);
  mesh(contactMesh);
  gl.uniform1f(loc.uContact,0);
  endGroundShade();
 }
 // Project existing silhouettes once per pixel. A stencil mask keeps the
 // overlapping triangles of each object from repeatedly darkening the ground.
 function drawSunShadows(ownedKey,dynamicShadows,sun,parcels,buildMesh,selectedMesh,mesh,drawTemporary=null,completed=null){
  if(!dynamicShadows||!shadowSupported){
   if(boundaryShadowMesh){releaseBuffer(boundaryShadowMesh.buffer);boundaryShadowMesh=null;boundaryShadowKey=null}
   return;
  }
  const shadow=sun.shadow;
  if(!shadow.alpha)return;
  if(boundaryShadowKey!==ownedKey||transportShadowKey!==completed){
   boundaryShadowKey=ownedKey;transportShadowKey=completed;
   boundaryShadowMesh=replace(boundaryShadowMesh,()=>boundary(parcels,completed));
  }
  beginGroundShade(true);
  gl.uniform3f(loc.uShadow,shadow.x,shadow.z,shadow.alpha);
  mesh(boundaryShadowMesh);
  if(typeof buildMesh==='function')buildMesh();else mesh(buildMesh);
  mesh(selectedMesh);
  drawTemporary?.();
  gl.uniform3f(loc.uShadow,0,0,0);
  endGroundShade();
  return true;
 }
 return {drawContact,drawSunShadows};
 }
 return {geometry,create};
})();
if(typeof module!=='undefined')module.exports=ParkShadows;

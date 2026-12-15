'use strict';
// Cache local scenery exposure in tile coordinates. The shared layout rebuild
// handles placement, demolition, relocation and load; no per-guest asset scan.
const ParkSceneryInfluence=(()=>{
 function create(model){
  const field=new Float32Array(model.KEY_COUNT);
  let populated=false;
  function rebuild(builds){
   field.fill(0);populated=false;
   for(const b of builds){
    const influence=model.items[b.id]?.sceneryInfluence;
    if(!influence)continue;
    const footprint=model.footprint(b.id,b.x,b.z,b.rot??0);
    const {x,z,w,h}=footprint,{radius,strength}=influence;
    const maxX=x+w-1,maxZ=z+h-1;
    for(let tz=z-radius;tz<=maxZ+radius;tz++){
     for(let tx=x-radius;tx<=maxX+radius;tx++){
      if(!model.inside(tx,tz))continue;
      const dx=Math.max(x-tx,0,tx-maxX),dz=Math.max(z-tz,0,tz-maxZ),d=Math.hypot(dx,dz);
      if(d>radius)continue;
      const k=model.tileKey({x:tx,z:tz});
      // Sum bounded falloff, measured from the rotated footprint, not its origin.
      field[k]=Math.min(1,field[k]+strength*(1-d/(radius+1)));
      populated=true;
     }
    }
   }
  }
  function at(worldX,worldZ){
   if(!populated||!Number.isFinite(worldX)||!Number.isFinite(worldZ))return 0;
   const x=Math.floor(worldX/model.TILE),z=Math.floor(worldZ/model.TILE);
   return model.inside(x,z)?field[model.tileKey({x,z})]:0;
  }
  // Internal tile-key access: callers validate the physical tile once.
  const atTile=key=>populated&&key>=0?field[key]??0:0;
  return {rebuild,at,atTile};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSceneryInfluence;

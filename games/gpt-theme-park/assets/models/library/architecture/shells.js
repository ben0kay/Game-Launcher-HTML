'use strict';
// Static shell assemblies, explicit dimensions/materials, no new geometry engine.
const ParkModelShells=(()=>{
 // [bottomY,width,height,depth,material]; same horizontal center, ordered layers.
 function solidWall(geo,x,z,body,plinth){geo.box(x,body[0],z,...body.slice(1));geo.box(x,plinth[0],z,...plinth.slice(1))}
 function flatRoof(geo,x,z,eave,finish){geo.box(x,eave[0],z,...eave.slice(1));geo.box(x,finish[0],z,...finish.slice(1))}
 function eavedGable(geo,x,z,eave,gable){geo.box(x,eave[0],z,...eave.slice(1));geo.roof(x,gable[0],z,...gable.slice(1))}
 // Hollow rectangular shell with the same outer extents as solidWall, front opening on +Z.
 // Each layer has the existing [bottomY,width,height,depth,material] contract.
 function hollowWall(geo,x,z,body,plinth,{thickness=.18,doorWidth=1.35,doorHeight=2.43}={}){
  for(const [y,w,h,d,material] of [body,plinth]){
   const t=thickness,front=z+(d-t)/2,back=z-(d-t)/2,wing=(w-doorWidth)/2;
   geo.box(x,y,back,w,h,t,material);
   for(const side of [-1,1]){
    geo.box(x+side*(w-t)/2,y,z,t,h,d-2*t,material);
    geo.box(x+side*(doorWidth+wing)/2,y,front,wing,h,t,material);
   }
   const lintel=doorHeight-(y-body[0]);
   if(h>lintel)geo.box(x,y+Math.max(0,lintel),front,doorWidth,h-Math.max(0,lintel),t,material);
  }
 }
 return {solidWall,hollowWall,flatRoof,eavedGable};
})();
if(typeof module!=='undefined')module.exports=ParkModelShells;

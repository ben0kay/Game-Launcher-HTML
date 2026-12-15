'use strict';
// Shared visual descriptor for rides with a rotating platform. No ride-specific geometry.
const ParkSpinnerModels=(()=>{
 function create(ParkModel,ParkRides,base,moving){
 function spinner(base,moving){
  function pivot(f){return [(f.x+f.w/2)*2,(f.z+f.h/2)*2]}
  function preview(b){
   const item=ParkModel.items[b.id],f=ParkModel.footprint(b.id,b.x,b.z,b.rot);
   const [x,z]=pivot(f);
   moving(x,z,item);
  }
  return {
   build({x,z,item,part}){(part==='track'?moving:base)(x,z,item)},
   preview,
   motion:{
    build:preview,
    draw(mesh,b,r,tint,instance){
     const pose=ParkRides.partPose(b,r,'platform');
     mesh(instance,0,-1,pose.yaw,[pose.x,pose.z],tint);
    }
   }
  };
 }
 return spinner(base,moving);
 }
 return {create};
})();

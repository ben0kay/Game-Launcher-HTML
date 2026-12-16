'use strict';
const ParkGardenRestaurantModel=(()=>{
 const windows=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('../../../../models/library/furniture.js');
 function create(geo,ParkModel){
  const {box,cylinder,sphere,rod}=geo;
 function restaurant(x,z,part){
  const cream='#efd9b8',stone='#bc9b76',teal='#397e79',red='#b45142',gold='#e8bd72',glass='#78a7ad',wood='#866447';
  const def=ParkModel.items.restaurant.service;
  if(part!=='track'){
   box(x,.03,z,17.78,.13,11.78,stone);
   box(x,.16,z+2.90,17.45,.055,5.65,'#e3cbb0');
   // Broad enclosed dining hall behind the open-air terrace.
   shells.solidWall(geo,x,z-2.55,[.16,16.85,3.25,6.72,cream],[.16,16.96,.32,6.78,stone]);
   const front=z+.86;
   for(const side of [-1,1]){
    for(let i=0;i<4;i++){
     const X=x+side*(2.05+i*1.72);
     windows.framed(geo,'diningFront',[[X,front],[X,front+.09],[X,front+.13],[X-.04,front+.13]],[teal,glass,cream,cream]);
    }
    for(const Z of [-4.2,-2.1,-.2]){
     windows.framed(geo,'diningSide',[[x+side*8.45,z+Z],[x+side*8.51,z+Z]],[teal,glass]);
    }
    box(x+side*.79,.16,front+.10,.14,2.55,.20,teal);
   }
   box(x,.16,front+.12,1.35,2.43,.09,'#314b4d');
   box(x,2.60,front+.12,2.20,.53,.20,teal);
   box(x,2.68,front+.24,1.96,.35,.05,gold);
   // Terrace floor and railing leave the central route open.
   for(const side of [-1,1]){
    box(x+side*8.60,.20,z+3.30,.16,.65,4.75,stone);
    for(const X of [3.95,8.25]){box(x+side*X,.20,z+5.66,.42,.45,.36,stone);box(x+side*X,.65,z+5.66,.32,.24,.28,'#6f9957')}
   }
  }
  if(part!=='station'){
   shells.eavedGable(geo,x,z-2.55,[3.41,17.40,.28,7.10,teal],[3.69,17.35,6.95,.82,red]);
   box(x,3.48,z+1.03,17.45,.13,.24,gold);
   for(let i=0;i<20;i++)box(x-8.08+i*.85,2.77,z+1.47,.83,.13,1.11,i%2?cream:teal);
   // Central restaurant emblem: plate with fork and knife.
   box(x,3.72,z+.99,3.15,.66,.22,teal);
   sphere(x,4.05,z+1.12,.30,.30,.05,cream,12,6);
   for(const side of [-1,1])rod([x+side*.58,3.85,z+1.15],[x+side*.58,4.24,z+1.15],.035,gold,6);
   for(const t of def.tables){
    const X=x+t.x,Z=z+t.z;
    furniture.pedestalTable(geo,X,Z,{stem:[.21,.28,.22,.74,10],top:[.95,.73,.12,16],stemColor:wood,topColor:cream});
    for(const slot of def.slots.filter(s=>Math.hypot(s.x-t.x,s.z-t.z)<1.2)){
     const Xs=x+slot.x,Zs=z+slot.z,dx=slot.x-t.x,dz=slot.z-t.z;
     // Seat pads and outward backrests share the authored guest pose.
     furniture.diningChair(geo,Xs,Zs,dx,dz,{wood,seat:teal});
     cylinder(X+dx*.36,1.07,Z+dz*.36,.15,.15,.025,'#faf1db',10);
    }
    // Small central parasol with unobstructed seated silhouettes.
    rod([X,1.07,Z],[X,2.52,Z],.045,wood,6);
    cylinder(X,2.52,Z,1.35,.10,.52,red,12);
    sphere(X,3.05,Z,.10,.10,.10,gold,8,5);
   }
  }
 }
  return {build:({x,z,part})=>restaurant(x,z,part)};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGardenRestaurantModel;

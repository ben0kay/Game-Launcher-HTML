'use strict';
const ParkGardenRestaurantModel=(()=>{
 const windows=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('../../../../models/library/furniture.js');
 const L=typeof ParkGardenRestaurantInterior!=='undefined'?ParkGardenRestaurantInterior:require('./interior.js');
 const plants=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 const props=typeof ParkModelProps!=='undefined'?ParkModelProps:require('../../../../models/library/props.js');
 const signs=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 function create(geo,ParkModel){
  const {box,cylinder,sphere,rod}=geo;
 function restaurant(x,z,part){
  const cream='#efd9b8',stone='#bc9b76',teal='#397e79',red='#b45142',gold='#e8bd72',glass='#78a7ad',wood='#866447';
  const def=ParkModel.items.restaurant.service;
  if(part!=='track'){
   box(x,.03,z,17.78,.13,11.78,stone);
   box(x,.16,z+2.90,17.45,.055,5.65,'#e3cbb0');
   // Broad enclosed dining hall behind the open-air terrace.
   const H=L.hall;
   shells.hollowWall(geo,x,z+H.centerZ,[.16,H.width,3.25,H.depth,cream],[.16,16.96,.32,6.78,stone],{thickness:H.wall,doorWidth:H.doorWidth,doorHeight:H.doorHeight});
   box(x,.16,z+H.centerZ,16.48,.055,6.32,'#e3cbb0');
   // Open threshold and matching floor, not a second rendered building.
   box(x,.16,z+.86,H.doorWidth,.055,.65,'#e3cbb0');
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
   // The doorway remains open; original posts, fascia and roof are retained.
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
   // Indoor furnishing is ordinary cached static geometry, visible at every quality.
   const C=L.counter;
   box(x+C.x,L.floor,z+C.z,C.width,.82,C.depth-.12,teal);
   box(x+C.x,L.floor+.82,z+C.z,C.width+.08,.09,C.depth,wood);
   box(x+C.x,L.floor+.10,z+C.z+.48,C.width-.18,.055,.07,gold);
   for(const stool of L.stools)furniture.barStool(geo,x+stool.x,L.floor,z+stool.z,{frame:'#626c68',seat:red});
   for(const [i,t] of L.tables.entries()){
    const X=x+t.x,Z=z+t.z;
    furniture.pedestalTable(geo,X,Z,{stem:[.21,.28,.22,.74,10],top:[.95,.73,.12,16],stemColor:wood,topColor:cream});
    for(const [dx,dz] of [[-1.10,0],[1.10,0],[0,-1.10],[0,1.10]])furniture.diningChair(geo,X+dx,Z+dz,dx,dz,{wood,seat:i?teal:red});
    plants.indoorPlant(geo,i?'floweringPot':'tabletop',X,1.07,Z,{pot:'#f3dcb3'});
   }
   for(const t of L.plants)plants.indoorPlant(geo,t.id,x+t.x,L.floor,z+t.z,{pot:'#ca8d68'});
   // Family canteen: warm timber, soft green accents, simple menu panels and register.
   box(x,1.75,z-5.69,5.7,1.12,.13,teal);
   for(const [i,word] of ['MEALS','DRINKS','SNACKS'].entries()){
    const X=x+(i-1)*1.85;
    box(X,1.88,z-5.60,1.70,.84,.07,'#fff1d3');
    signs.shopText(geo,word,X,2.45,z-5.52,1.35,.18,teal,signs.fullAlphabet);
    for(let k=0;k<3;k++)box(X,2.06+k*.095,z-5.55,1.10-k*.15,.035,.025,wood);
   }
   props.cashRegister(geo,[x+2.85,L.floor+.91,z+C.z],{dark:'#455957',cream:'#f0dfba'});
   // Two simple ceiling pendants, with no live light or animation work.
   for(const X of [-4.65,4.65]){
    rod([x+X,3.41,z-1.30],[x+X,2.87,z-1.30],.035,wood,5);
    cylinder(x+X,2.72,z-1.30,.42,.19,.15,gold,10);
   }
  }
 }
  const immersive={bounds:{height:1.6,radius:9.6},attachments:[
   {build:props.attendantBodyBuilder(geo),sharedMesh:true,anchor:L.worker,rest:true},
   {build:()=>{props.attendantUniform(geo,{vest:'#397e79',cap:'#b45142'});props.attendantIdleArm(geo)},anchor:L.worker,rest:true}
  ]};
  return {build:({x,z,part})=>restaurant(x,z,part),immersive};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkGardenRestaurantModel;

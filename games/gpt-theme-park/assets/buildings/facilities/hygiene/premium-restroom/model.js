'use strict';
const ParkPremiumRestroomModel=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../../../../models/library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('../../../../models/library/furniture.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 function create(geo,ParkModel){
  const {box,roof,surface}=geo;
 function premiumRestroom(x,z){
  const stone=surface('#e5e3db','concrete'),base=surface('#b7c5c3','concrete'),navy=surface('#294b61','paintedMetal'),glass=surface('#78aab4','glass'),wood=surface('#ac895c','wood');
  const roofMetal=surface('#365c70','paintedMetal'),gold=surface('#d9bf88','polishedMetal'),light=surface('#f4e6b5','emissive');
  box(x,.025,z,11.82,.105,9.80,'#b9c4c3');
  box(x,.13,z,11.58,.06,9.56,'#dbe2df');
  // Taller lobby spine, set back .85 wu from the wings. Existing shared door.
  shells.solidWall(geo,x,z-1.35,[.19,2.62,4.85,6.90,stone],[.19,2.64,.42,6.94,base]);
  doors.glazed(geo,'premiumEntry',[[x,z+2.12],[x,z+2.19],[x,z+2.20]],[navy,'#385464','#93b9c0']);
  shells.eavedGable(geo,x,z-1.35,[5.04,2.84,.18,7.12,navy],[5.22,2.84,7.12,1.03,roofMetal]);
  signage.framedPanel(geo,x,[3.04,z+2.14,1.78,1.70,.12,navy],[3.14,z+2.208,1.58,1.48,.035,'#416d7b']);
  signage.restroomPictograms(geo,x,3.22,z+2.23,0,1,{offset:0,scale:1.10,spacing:.42,color:'#fff6dc',divider:'#d9bf88'});
  for(const side of [-1,1]){
   const X=x+side*3.55,front=z+2.95;
   shells.solidWall(geo,X,z-.925,[.19,4.50,4.25,7.75,stone],[.19,4.52,.42,7.75,base]);
   shells.eavedGable(geo,X,z-.925,[4.44,4.72,.18,7.92,navy],[4.62,4.72,7.92,1.03,roofMetal]);
   for(const offset of [-1.88,1.88])box(X+offset,.61,front+.065,.18,3.73,.13,base);
   for(const offset of [-1.43,1.43])windowArt.framed(geo,'premiumPrivacyFront',[[X+offset,front+.03],[X+offset,front+.09]],[navy,glass]);
   for(let i=0;i<3;i++){
    const Z=z-3.55+i*2.0;
    windowArt.framed(geo,'premiumPrivacySide',[[x+side*5.83,Z],[x+side*5.89,Z]],[navy,glass]);
   }
   // Prominent individual vertical pictogram panels, above each canopy.
   signage.framedPanel(geo,X,[3.10,front+.18,1.68,2.02,.18,navy],[3.20,front+.286,1.48,1.82,.032,'#355d72']);
   signage.restroomPictograms(geo,X,3.23,front+.31,0,1,{kind:side<0?'male':'female',offset:0,scale:1.52,color:'#fff6dc'});
   box(X,3.10,front+.286,1.48,.065,.04,gold);
   // Independent covered seating; no roof spanning the central approach.
   shells.flatRoof(geo,X,z+3.78,[2.80,4.30,.18,2.10,navy],[2.98,4.42,.10,2.18,stone]);
   for(const offset of [-1.88,1.88])box(X+offset,.19,z+4.65,.18,2.61,.18,navy);
   box(X,2.745,z+3.70,.92,.045,.16,light);
   furniture.blockBench(geo,X,z+4.14,{base:[.19,2.24,.46,.50],seat:[.65,2.15,.08,.45],baseColor:base,seatColor:wood});
  }
  for(const side of [-1,1])for(let i=0;i<6;i++)box(x+side*.95,.19,z+4.77-i*.38,.66,.016,.15,'#bdcecd');
 }
  return {premium_restroom:{build:({x,z})=>premiumRestroom(x,z)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkPremiumRestroomModel;

'use strict';
const ParkFacilityModels=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('./library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('./library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('./library/architecture/shells.js');
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('./library/furniture.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('./library/signage.js');
 const civic=typeof ParkCivicFacilityModels!=='undefined'?ParkCivicFacilityModels:require('./facilities/civic.js');
 const staff=typeof ParkStaffFacilityModels!=='undefined'?ParkStaffFacilityModels:require('./facilities/staff.js');
 function create(geo,ParkModel){
  const {box,roof,surface}=geo;
 // Authored dimensions in world units, independent of the building footprint.
 const wcStyles={
  universal:{scale:1,radius:.024,color:'#325d6b'}
 };
 // Accessible universal restroom: recessed front forecourt with two waiting
 // columns. Shell and roof share the same geometry in preview and construction.
 // Four-sided raised wayfinding sign. Geometry stays inside the footprint,
 // above the roof and clear of the public waiting area.
 function restroomSign(x,z){signage.restroomPylon(geo,x,z,{navy:'#19485f',white:'#fff9e7',gold:'#edc777'})}
 function restroom(x,z,part){
  const cream='#e9e3d4',teal='#407c87',dark='#325d6b',tile='#c7d9d6',gold='#e9c78c';
  if(part!=='track'){
   box(x,.025,z,3.78,.10,3.78,'#bcb9a5');
   box(x,.13,z,3.56,.06,3.56,tile);
   box(x,.19,z-1.62,3.48,2.42,.20,cream);
   for(const side of [-1,1]){
    box(x+side*1.64,.19,z-.43,.20,2.42,2.58,cream);
    box(x+side*1.02,.19,z+.76,1.24,2.42,.20,cream);
    box(x+side*1.02,.19,z+.88,1.23,.58,.06,teal);
    box(x+side*1.08,1.78,z+.88,.63,.42,.055,'#8db9bd');
    for(let i=0;i<3;i++){
     box(x+side*.95,.25,z+1.77-i*.38,.67,.035,.29,'#e6eee4');
    }
   }
   doors.glazed(geo,'publicRecessed',[[x,z+.69],[x,z+.58]],['#344e68','#547f85']);
   box(x,2.27,z+.76,3.48,.34,.20,dark);
  }
  if(part!=='station'){
   shells.eavedGable(geo,x,z-.37,[2.61,3.72,.19,2.83,teal],[2.80,3.75,2.85,.38,dark]);
   box(x,2.16,z+1.08,1.42,.12,.66,teal);
   box(x,2.35,z+.91,1.26,.48,.11,'#f3f5e8');
   signage.wcLetters(geo,x,2.47,z+.98,wcStyles.universal);
   for(const side of [-1,1])box(x+side*.83,2.34,z+.90,.09,.42,.09,gold);
   restroomSign(x,z-.35);
  }
 }
 // Simple single-user cubicle. The front door is aligned with the shared
 // center frontage; no external queue is authored for the one-tile site.
 function outhouse(x,z){
  const wood=surface('#987451','wood'),trim=surface('#6b5037','wood'),roofColor=surface('#56634b','paintedMetal');
  box(x,.025,z,1.88,.12,1.88,'#a99e88');
  box(x,.145,z-.10,1.46,2.10,1.48,wood);
  for(const side of [-1,1]){
   box(x+side*.69,.145,z-.10,.10,2.10,1.48,trim);
   for(let i=0;i<5;i++)box(x+side*.741,.19,z-.66+i*.28,.025,1.99,.025,'#70563d');
  }
  for(let i=0;i<5;i++)box(x-.57+i*.285,.19,z-.85,.025,1.99,.025,'#70563d');
  doors.glazed(geo,'outhouseTimber',[[x,z+.66],[x,z+.706]],[trim,surface('#b28b63','wood')]);
  for(let i=1;i<4;i++)box(x-.43+i*.215,.21,z+.732,.015,1.77,.012,'#806143');
  box(x+.31,1.04,z+.745,.10,.045,.08,'#d3b57b');
  box(x,1.68,z+.741,.49,.24,.035,'#e9dfc4');
  signage.restroomPictograms(geo,x,1.681,z+.766,0,1,{offset:0,scale:.20,spacing:.60,color:'#4c513e',divider:'#92794d'});
  shells.eavedGable(geo,x,z-.08,[2.245,1.70,.10,1.71,trim],[2.345,1.84,1.80,.375,roofColor]);
 }
 // Premium washroom: two mirrored pavilions and a recessed shared entrance.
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
  const services=civic.create(geo,ParkModel);
  return {restroomSign,restroom,medicalStretcher:services.medicalStretcher,models:{
   ...services.models,
   ...staff.create(geo),
   universalToilet:{build:({x,z,part})=>restroom(x,z,part)},
   outhouse:{build:({x,z})=>outhouse(x,z)},
   premium_restroom:{build:({x,z})=>premiumRestroom(x,z)}
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFacilityModels;

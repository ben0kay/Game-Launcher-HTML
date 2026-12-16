'use strict';
const ParkStaffTrainingCentreModel=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 function create(geo,ParkModel,staffWelfareShell){
  const {palette,quad,box,cylinder,sphere,rod,roof,surface,vertexCount}=geo;
 function staffTrainingCentre(x,z){
  // Shared staff frontage with a blue-and-gold classroom wing and roof monitor.
  staffWelfareShell(x,z,{w:10,d:8,wallHeight:3.35,accent:'#577d9d',label:'STAFF ACADEMY',windows:true});
  const B=(X,Y,Z,w,h,d,c)=>box(x+X,Y,z+Z,w,h,d,c);
  const frame='#354d55',glass=surface('#91becb','glass'),gold='#c8ac73';
  for(const side of [-1,1]){
   for(const Z of [-2.5,-.9,.7]){
    windowArt.framed(geo,'academySide',[[x+(side*4.75),z+(Z)],[x+(side*4.81),z+(Z)],[x+(side*4.84),z+(Z)]],[frame,glass,gold]);
   }
   windowArt.framed(geo,'academyFront',[[x+(side*3.75),z+(3.07)],[x+(side*3.75),z+(3.13)]],[frame,glass]);
   B(side*3.75,.145,3.52,1.32,.27,.54,'#73867e');
   B(side*3.75,.415,3.52,1.14,.19,.42,'#78965c');
  }
  B(0,3.775,-.65,3.6,.18,1.9,frame);
  B(0,3.955,-.65,3.38,.10,1.72,glass);
  B(0,2.97,3.16,1.25,.38,.12,'#577d9d');
  for(const side of [-1,1])B(side*.24,3.04,3.23,.43,.18,.035,'#f5ead4');
  B(0,3.025,3.255,.045,.22,.025,gold);
 }
  return {staff_training_centre:{build:({x,z})=>staffTrainingCentre(x,z)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStaffTrainingCentreModel;

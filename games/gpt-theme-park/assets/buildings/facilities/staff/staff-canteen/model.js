'use strict';
const ParkStaffCanteenModel=(()=>{
 function create(geo,ParkModel,staffWelfareShell){
  const {palette,quad,box,cylinder,sphere,rod,roof,surface,vertexCount}=geo;
 function staffCanteen(x,z){
  staffWelfareShell(x,z,{w:8,d:6,wallHeight:2.85,accent:'#648d76',label:'STAFF CANTEEN',windows:true});
  // Rooftop kitchen extractor and subdued staff colour scheme.
  box(x-2.24,3.275,z-1.12,1.26,.35,.87,'#a2b0ad');
  for(const u of [-.39,-.13,.13,.39])box(x-2.24+u,3.625,z-1.12,.09,.095,.62,'#354d55');
  for(const side of [-1,1]){
   box(x+side*2.78,.145,z+2.49,1.18,.25,.51,'#73867e');
   box(x+side*2.78,.395,z+2.49,1.02,.18,.40,'#78965c');
  }
 }
  return {staff_canteen:{build:({x,z})=>staffCanteen(x,z)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStaffCanteenModel;

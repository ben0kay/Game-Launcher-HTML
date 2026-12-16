'use strict';
const ParkStaffRestroomModel=(()=>{
 function create(geo,ParkModel,staffWelfareShell){
  const {palette,quad,box,cylinder,sphere,rod,roof,surface,vertexCount}=geo;
 function staffRestroom(x,z){
  staffWelfareShell(x,z,{w:4,d:4,wallHeight:2.55,accent:'#528590',label:'STAFF WC',windows:false});
  box(x+.85,2.975,z-.87,.65,.205,.61,'#9bafb0');
 }
  return {staff_restroom:{build:({x,z})=>staffRestroom(x,z)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStaffRestroomModel;

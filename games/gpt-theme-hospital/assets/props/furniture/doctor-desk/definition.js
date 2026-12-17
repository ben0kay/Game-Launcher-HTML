'use strict';
const HospitalDoctorDeskDefinition=(function(model){
 return {id:"doctor-desk",name:"Doctor desk",icon:"▤",w:2,h:1,cost:450,color:"#a5d1e6",category:"Objects",family:"prop",rooms:["gp"],parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalDoctorDeskModel);
if(typeof module!=='undefined')module.exports=HospitalDoctorDeskDefinition;

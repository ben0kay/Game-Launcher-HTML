'use strict';
const HospitalExamBedDefinition=(function(model){
 return {id:"exam-bed",name:"Examination bed",icon:"▰",w:1,h:2,cost:350,color:"#91c9d6",category:"Objects",family:"prop",rooms:["gp"],parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalExamBedModel);
if(typeof module!=='undefined')module.exports=HospitalExamBedDefinition;

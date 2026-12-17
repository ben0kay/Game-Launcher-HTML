'use strict';
const HospitalMedicineCabinetDefinition=(function(model){
 return {id:"medicine-cabinet",name:"Medicine cabinet",icon:"▦",w:2,h:1,cost:450,color:"#b6db9e",category:"Objects",family:"prop",rooms:["pharmacy"],parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalMedicineCabinetModel);
if(typeof module!=='undefined')module.exports=HospitalMedicineCabinetDefinition;

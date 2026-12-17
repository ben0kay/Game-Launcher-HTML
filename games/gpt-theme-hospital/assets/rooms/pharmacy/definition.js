'use strict';
const HospitalPharmacyDefinition=(function(model){
 return {id:"pharmacy",minArea:6,name:"Pharmacy",icon:"✦",w:4,h:3,cost:2800,color:"#b6db9e",category:"Rooms",family:"room",parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalPharmacyModel);
if(typeof module!=='undefined')module.exports=HospitalPharmacyDefinition;

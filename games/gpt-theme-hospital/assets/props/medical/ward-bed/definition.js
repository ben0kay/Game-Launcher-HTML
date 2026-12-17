'use strict';
const HospitalWardBedDefinition=(function(model){
 return {id:"ward-bed",name:"Hospital bed",icon:"▰",w:1,h:2,cost:400,color:"#8daddd",category:"Objects",family:"prop",rooms:["ward"],parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalWardBedModel);
if(typeof module!=='undefined')module.exports=HospitalWardBedDefinition;

'use strict';
const HospitalWardDefinition=(function(model){
 return {id:"ward",minArea:8,name:"Ward",icon:"▰",w:5,h:4,cost:4500,color:"#c8bee8",category:"Rooms",family:"room",parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalWardModel);
if(typeof module!=='undefined')module.exports=HospitalWardDefinition;

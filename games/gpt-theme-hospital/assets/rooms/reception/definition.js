'use strict';
const HospitalReceptionDefinition=(function(model){
 return {id:"reception",limit:1,minArea:6,name:"Reception",icon:"▤",w:4,h:3,cost:1800,color:"#83c9c2",category:"Rooms",family:"room",parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalReceptionModel);
if(typeof module!=='undefined')module.exports=HospitalReceptionDefinition;

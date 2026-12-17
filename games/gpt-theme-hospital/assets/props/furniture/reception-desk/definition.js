'use strict';
const HospitalReceptionDeskDefinition=(function(model){
 return {id:"reception-desk",name:"Reception desk",icon:"▤",w:3,h:1,cost:500,color:"#83c9c2",category:"Objects",family:"prop",rooms:["reception"],parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalReceptionDeskModel);
if(typeof module!=='undefined')module.exports=HospitalReceptionDeskDefinition;

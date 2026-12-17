'use strict';
const HospitalChairDefinition=(function(model){
 return {id:"chair",name:"Chair",icon:"▱",w:1,h:1,cost:90,color:"#4b9aa6",category:"Objects",family:"prop",parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalChairModel);
if(typeof module!=='undefined')module.exports=HospitalChairDefinition;

'use strict';
const HospitalSinkDefinition=(function(model){
 return {id:"sink",name:"Sink",icon:"◡",w:1,h:1,cost:120,color:"#e9f4f1",category:"Objects",family:"prop",rooms:["bathroom"],parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalSinkModel);
if(typeof module!=='undefined')module.exports=HospitalSinkDefinition;

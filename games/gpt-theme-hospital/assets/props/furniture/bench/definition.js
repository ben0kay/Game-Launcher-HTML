'use strict';
const HospitalBenchDefinition=(function(model){
 return {id:"bench",name:"Waiting bench",icon:"▱",w:2,h:1,cost:150,color:"#e2a96b",category:"Objects",family:"prop",parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalBenchModel);
if(typeof module!=='undefined')module.exports=HospitalBenchDefinition;

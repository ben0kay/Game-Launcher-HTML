'use strict';
const HospitalGpDefinition=(function(model){
 return {id:"gp",minArea:6,name:"GP office",icon:"✚",w:4,h:4,cost:3200,color:"#a5d1e6",category:"Rooms",family:"room",parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalGpModel);
if(typeof module!=='undefined')module.exports=HospitalGpDefinition;

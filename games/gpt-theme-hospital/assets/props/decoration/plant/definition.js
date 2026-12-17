'use strict';
const HospitalPlantDefinition=(function(model){
 return {id:"plant",name:"Plant",icon:"♧",w:1,h:1,cost:80,color:"#80c786",category:"Objects",family:"prop",parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalPlantModel);
if(typeof module!=='undefined')module.exports=HospitalPlantDefinition;

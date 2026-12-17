'use strict';
const HospitalBinDefinition=(function(model){
 return {id:"bin",name:"Waste bin",icon:"▥",w:1,h:1,cost:60,color:"#93a9b7",category:"Objects",family:"prop",parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalBinModel);
if(typeof module!=='undefined')module.exports=HospitalBinDefinition;

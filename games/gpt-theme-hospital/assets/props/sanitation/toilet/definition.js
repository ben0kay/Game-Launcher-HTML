'use strict';
const HospitalToiletDefinition=(function(model){
 return {id:"toilet",name:"Toilet",icon:"◉",w:1,h:1,cost:180,color:"#e9f4f1",category:"Objects",family:"prop",rooms:["bathroom"],parts:model()};
})(typeof module!=='undefined'?require('./model.js'):HospitalToiletModel);
if(typeof module!=='undefined')module.exports=HospitalToiletDefinition;

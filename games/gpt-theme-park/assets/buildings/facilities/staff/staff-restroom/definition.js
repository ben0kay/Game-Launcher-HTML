'use strict';
const ParkStaffRestroomDefinition=(()=>{
 return {id:'staff_restroom',utilities:{electricityKw:1.2,waterLitresPerHour:180},name:'Staff Restroom',description:'A compact staff-only washroom with a private entrance and WC sign. Employees can take a free restroom break.',cat:'staff',catalogueCategory:'facilities',catalogueGroup:'staff',catalogueOrder:4,w:2,h:2,cost:450,height:3.18,tags:['staff-only','toilet'],staffWelfare:{capacity:4,seconds:9,effects:{toilet:{threshold:60,critical:88,relief:90}}},capabilities:{catalogueArt:'art-staff_restroom',access:'publicFrontage'}};
})();
if(typeof module!=='undefined')module.exports=ParkStaffRestroomDefinition;

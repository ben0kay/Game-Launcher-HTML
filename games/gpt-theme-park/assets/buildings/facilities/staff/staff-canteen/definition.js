'use strict';
const ParkStaffCanteenDefinition=(()=>{
 return {id:'staff_canteen',utilities:{electricityKw:6,waterLitresPerHour:180},name:'Staff Canteen',description:'A staff-only dining hall with broad windows and a covered entrance. Employees can take a free meal and drink break.',cat:'staff',catalogueCategory:'facilities',catalogueGroup:'staff',catalogueOrder:3,w:4,h:3,cost:950,height:3.72,tags:['staff-only','food','drinks'],staffWelfare:{capacity:12,seconds:16,effects:{hunger:{threshold:65,critical:92,relief:85},thirst:{threshold:65,critical:90,relief:85}}},capabilities:{catalogueArt:'art-staff_canteen',access:'publicFrontage'}};
})();
if(typeof module!=='undefined')module.exports=ParkStaffCanteenDefinition;

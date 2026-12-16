'use strict';
const ParkMaintenanceDepotDefinition=(()=>{
 return {id:'maintenance_depot',utilities:{electricityKw:8,waterLitresPerHour:40},name:'Maintenance Depot',description:'An engineering workshop with a service apron where up to six idle mechanics wait for assignments.',cat:'staff',catalogueCategory:'facilities',catalogueGroup:'staff',catalogueOrder:5,w:6,h:4,cost:1800,height:4.7,mechanicBase:{positions:[[-4.5,.4],[-2.7,.4],[-.9,.4],[.9,.4],[2.7,.4],[4.5,.4]]},tags:['staff-only'],capabilities:{catalogueArt:'art-maintenance_depot',access:'publicFrontage'}};
})();
if(typeof module!=='undefined')module.exports=ParkMaintenanceDepotDefinition;

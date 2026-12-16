'use strict';
// Shared carnival maintenance tuning is supplied by the category aggregator.
const ParkWaterBlasterRaceDefinition=carnivalMaintenance=>({id:'carnival_water_blaster',utilities:{electricityKw:3,waterLitresPerHour:80},maintenanceProfile:{profile:'mechanical',threshold:carnivalMaintenance.threshold,fixedRepairCost:carnivalMaintenance.cost,closeBelowThreshold:true,mechanic:true},description:"A competitive water-target game where visitors try their luck and can win a ribbon.",catalogueOrder:0,catalogueCategory:'attractions',catalogueGroup:'carnival',capabilities:{access:'plazaFrontage',maintenance:'condition'},name:'Water Blaster Race',cat:'carnival',w:4,h:3,cost:1200,construction:{geometry:'custom',shell:5,finish:5,style:'assembly',lift:3.6},height:4.7,
  carnival:{price:3,capacity:4,waitLimit:4,seconds:8,appeal:['family','gentle','competitive'],
   staminaCost:2,enjoyment:8,winBonus:7,prize:{id:'ribbon',quantity:1},staffRequired:0,
   maintenance:carnivalMaintenance}});
if(typeof module!=='undefined')module.exports=ParkWaterBlasterRaceDefinition;

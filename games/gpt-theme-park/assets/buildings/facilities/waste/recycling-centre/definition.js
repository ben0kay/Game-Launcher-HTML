'use strict';
const ParkRecyclingCentreDefinition=(()=>{
 return {id:'recycling_centre',utilities:{electricityKw:10,waterLitresPerHour:40},wasteReceiver:true,name:'Recycling Centre',description:'A staff-only recycling depot with a sorting hall, fenced service yard, open skips and a parked disposal truck. Janitors deliver collected bin waste here.',cat:'staff',catalogueCategory:'facilities',catalogueGroup:'waste',catalogueOrder:1,w:8,h:14,cost:3200,height:5.4,tags:['staff-only'],capabilities:{catalogueArt:'art-recycling_centre',access:'publicFrontage'}};
})();
if(typeof module!=='undefined')module.exports=ParkRecyclingCentreDefinition;

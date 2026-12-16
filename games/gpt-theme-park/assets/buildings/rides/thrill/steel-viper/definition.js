'use strict';
const ParkSteelViperDefinition=(()=>{
 const TrackProfiles=typeof ParkTrackProfiles!=='undefined'?ParkTrackProfiles:require('../../../../../simulation/tracks/profiles.js');
 const station=TrackProfiles.stationDesign;
 const steel=TrackProfiles.drafts.get('custom_steel_coaster');
 return {id:station.id,utilities:{electricityKw:100,idle:{electricityKw:20},active:{electricityKw:100},standby:{electricityKw:4}},tier:4,w:station.w,h:station.h,height:station.height,ports:station.ports,
   settings:['trainCars','trainPassengers','fleetDispatch'],
   name:'Steel Viper',description:'A charcoal and lime coaster with a custom pillar circuit and one configurable train (12 seats by default). Runs after the circuit passes clearance checks and access is connected.',
   cat:'rides',catalogueGroup:'thrill',catalogueOrder:90,cost:6500,coasterProfile:'custom_steel_coaster',coasterStation:station,
   capabilities:{maintenance:'condition',catalogueArt:'art-steel-viper'},maintenanceProfile:{profile:'ride'},
   maintenanceStats:{durability:45,resistance:45},attendantPost:{access:'exit',x:5,y:1.02,z:2.85,facing:0,approach:[{x:5,y:.19,z:4.9}]},
   construction:{profile:'assembly',geometry:'generic',shell:8,finish:6},
   ride:{kind:'coaster',motion:'pillar-coaster',appeal:['thrill'],price:9,slots:steel.slots,trainConfiguration:{cars:steel.train.cars,maxCars:4,passengers:steel.slots.filter(s=>s.car===0).length,maxPassengers:steel.slots.filter(s=>s.car===0).length,dispatch:10}}};
})();
if(typeof module!=='undefined')module.exports=ParkSteelViperDefinition;

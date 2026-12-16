'use strict';
const ParkFacilityModels=(()=>{
 const civic=typeof ParkCivicFacilityModels!=='undefined'?ParkCivicFacilityModels:require('./facilities/civic.js');
 const staff=typeof ParkStaffFacilityModels!=='undefined'?ParkStaffFacilityModels:require('./facilities/staff.js');
 const universalToilet=typeof ParkUniversalToiletModel!=='undefined'?ParkUniversalToiletModel:require('../buildings/facilities/hygiene/universal-toilet/model.js');
 const outhouse=typeof ParkOuthouseModel!=='undefined'?ParkOuthouseModel:require('../buildings/facilities/hygiene/outhouse/model.js');
 const premiumRestroom=typeof ParkPremiumRestroomModel!=='undefined'?ParkPremiumRestroomModel:require('../buildings/facilities/hygiene/premium-restroom/model.js');
 function create(geo,ParkModel){
  const services=civic.create(geo,ParkModel),toilet=universalToilet.create(geo,ParkModel);
  return {restroomSign:toilet.restroomSign,restroom:toilet.restroom,medicalStretcher:services.medicalStretcher,models:{
   ...services.models,
   ...staff.create(geo),
   ...toilet.models,
   ...outhouse.create(geo,ParkModel),
   ...premiumRestroom.create(geo,ParkModel)
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFacilityModels;

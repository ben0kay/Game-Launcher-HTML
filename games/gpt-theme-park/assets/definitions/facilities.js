'use strict';
const ParkFacilityDefinitions=(()=>{
 const staffLounge=typeof ParkStaffLoungeDefinition!=='undefined'?ParkStaffLoungeDefinition:require('../buildings/facilities/staff/staff-lounge/definition.js');
 const recruitmentCentre=typeof ParkRecruitmentCentreDefinition!=='undefined'?ParkRecruitmentCentreDefinition:require('../buildings/facilities/staff/recruitment-centre/definition.js');
 const researchCentre=typeof ParkResearchCentreDefinition!=='undefined'?ParkResearchCentreDefinition:require('../buildings/facilities/staff/research-centre/definition.js');
 const staffCanteen=typeof ParkStaffCanteenDefinition!=='undefined'?ParkStaffCanteenDefinition:require('../buildings/facilities/staff/staff-canteen/definition.js');
 const staffRestroom=typeof ParkStaffRestroomDefinition!=='undefined'?ParkStaffRestroomDefinition:require('../buildings/facilities/staff/staff-restroom/definition.js');
 const staffTrainingCentre=typeof ParkStaffTrainingCentreDefinition!=='undefined'?ParkStaffTrainingCentreDefinition:require('../buildings/facilities/staff/training-centre/definition.js');
 const maintenanceDepot=typeof ParkMaintenanceDepotDefinition!=='undefined'?ParkMaintenanceDepotDefinition:require('../buildings/facilities/staff/maintenance-depot/definition.js');
 const traumaCentre=typeof ParkTraumaCentreDefinition!=='undefined'?ParkTraumaCentreDefinition:require('../buildings/facilities/medical/trauma-centre/definition.js');
 const securityOffice=typeof ParkSecurityOfficeDefinition!=='undefined'?ParkSecurityOfficeDefinition:require('../buildings/facilities/security/security-office/definition.js');
 const cctvCamera=typeof ParkCctvCameraDefinition!=='undefined'?ParkCctvCameraDefinition:require('../buildings/facilities/security/cctv-camera/definition.js');
 const universalToilet=typeof ParkUniversalToiletDefinition!=='undefined'?ParkUniversalToiletDefinition:require('../buildings/facilities/hygiene/universal-toilet/definition.js');
 const outhouse=typeof ParkOuthouseDefinition!=='undefined'?ParkOuthouseDefinition:require('../buildings/facilities/hygiene/outhouse/definition.js');
 const premiumRestroom=typeof ParkPremiumRestroomDefinition!=='undefined'?ParkPremiumRestroomDefinition:require('../buildings/facilities/hygiene/premium-restroom/definition.js');
 const recyclingCentre=typeof ParkRecyclingCentreDefinition!=='undefined'?ParkRecyclingCentreDefinition:require('../buildings/facilities/waste/recycling-centre/definition.js');
 const parkBin=typeof ParkParkBinDefinition!=='undefined'?ParkParkBinDefinition:require('../buildings/facilities/waste/park-bin/definition.js');
 return {staff:[
  staffLounge[0],
  staffLounge[1],
  staffLounge[2],
  recruitmentCentre[0],
  researchCentre,
  staffCanteen,
  staffRestroom,
  staffTrainingCentre,
  maintenanceDepot,
  traumaCentre,
  securityOffice[0],
  cctvCamera,
  securityOffice[1],
  recruitmentCentre[1],
 ],hygiene:[
  universalToilet,
  outhouse,
  premiumRestroom,
 ],waste:[
  recyclingCentre,
  parkBin,
 ]};
})();
if(typeof module!=='undefined')module.exports=ParkFacilityDefinitions;

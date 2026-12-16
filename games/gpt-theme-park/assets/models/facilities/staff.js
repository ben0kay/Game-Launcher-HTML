'use strict';
const ParkStaffFacilityModels=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../library/architecture/shells.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../library/signage.js');
 const staffLounge=typeof ParkStaffLoungeModel!=='undefined'?ParkStaffLoungeModel:require('../../buildings/facilities/staff/staff-lounge/model.js');
 const recruitmentCentre=typeof ParkRecruitmentCentreModel!=='undefined'?ParkRecruitmentCentreModel:require('../../buildings/facilities/staff/recruitment-centre/model.js');
 const researchCentre=typeof ParkResearchCentreModel!=='undefined'?ParkResearchCentreModel:require('../../buildings/facilities/staff/research-centre/model.js');
 const staffCanteen=typeof ParkStaffCanteenModel!=='undefined'?ParkStaffCanteenModel:require('../../buildings/facilities/staff/staff-canteen/model.js');
 const staffRestroom=typeof ParkStaffRestroomModel!=='undefined'?ParkStaffRestroomModel:require('../../buildings/facilities/staff/staff-restroom/model.js');
 const staffTrainingCentre=typeof ParkStaffTrainingCentreModel!=='undefined'?ParkStaffTrainingCentreModel:require('../../buildings/facilities/staff/training-centre/model.js');
 const maintenanceDepot=typeof ParkMaintenanceDepotModel!=='undefined'?ParkMaintenanceDepotModel:require('../../buildings/facilities/staff/maintenance-depot/model.js');
 function create(geo){
  const {box,surface}=geo;
 function welfareSign(x,y,z,label,pixel){signage.welfareText(geo,x,y,z,label,pixel)}
 function staffWelfareShell(x,z,{w,d,wallHeight,accent,label,windows}){
  const dark='#354d55',cream='#dedbd0',glass=surface('#82aeb5','glass'),metal=surface('#a2b0ad','paintedMetal');
  const front=d/2-.95,depth=d-.95;
  box(x,.025,z,w-.22,.12,d-.22,'#b5b5a9');
  shells.solidWall(geo,x,z-.40,[.145,w-.56,wallHeight,depth-.20,cream],[.145,w-.48,.35,depth-.12,accent]);
  // Recessed-looking central door, framed and marked for employees.
  doors.glazed(geo,'staffGlazed',[[x,z+front],[x,z+front+.08],[x,z+front+.125],[x+.39,z+front+.13]],[dark,glass,metal,'#d9bd80']);
  box(x+ .81,1.25,z+front+.08,.13,.23,.08,dark);
  box(x+.81,1.39,z+front+.13,.07,.055,.025,'#a0d99a');
  for(const side of [-1,1]){
   if(windows){
    for(const offset of [1.70,2.80]){
     windowArt.framed(geo,'staffOffice',[[x+side*offset,z+front],[x+side*offset,z+front+.07],[x+side*offset,z+front+.11]],[dark,glass,metal]);
    }
   }else{
    windowArt.framed(geo,'staffPrivacy',[[x+side*1.25,z+front],[x+side*1.25,z+front+.065]],[dark,'#96b7b6']);
   }
   box(x+side*.88,.145,z+front+.54,.10,2.16,.10,dark);
  }
  const roofY=.145+wallHeight;
  shells.flatRoof(geo,x,z-.40,[roofY,w-.28,.18,depth+.08,dark],[roofY+.18,w-.48,.10,depth-.18,accent]);
  shells.flatRoof(geo,x,z+front+.40,[2.31,2.08,.14,.91,dark],[2.45,2.08,.06,.91,accent]);
  box(x,2.53,z+front+.09,w-.80,.42,.12,dark);
  welfareSign(x,2.60,z+front+.16,label,label.length>8?.065:.070);
 }

  const staffLoungeModels=staffLounge.create(geo,undefined,welfareSign);
  const recruitmentCentreModels=recruitmentCentre.create(geo,undefined);
  const researchCentreModels=researchCentre.create(geo,undefined);
  const staffCanteenModels=staffCanteen.create(geo,undefined,staffWelfareShell);
  const staffRestroomModels=staffRestroom.create(geo,undefined,staffWelfareShell);
  const staffTrainingCentreModels=staffTrainingCentre.create(geo,undefined,staffWelfareShell);
  const maintenanceDepotModels=maintenanceDepot.create(geo,undefined,welfareSign);
  return {
   maintenance_depot:maintenanceDepotModels.maintenance_depot,
   staff_training_centre:staffTrainingCentreModels.staff_training_centre,
   staff_canteen:staffCanteenModels.staff_canteen,
   staff_restroom:staffRestroomModels.staff_restroom,
   staff_lounge:staffLoungeModels.staff_lounge,
   staff_recreation_addon:staffLoungeModels.staff_recreation_addon,
   staff_lounge_legacy:staffLoungeModels.staff_lounge_legacy,
   recruitment:recruitmentCentreModels.recruitment,
   research_centre:researchCentreModels.research_centre,
   recruitment_legacy:recruitmentCentreModels.recruitment_legacy
  };
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStaffFacilityModels;

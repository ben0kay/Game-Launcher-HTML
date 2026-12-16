'use strict';
const ParkCivicFacilityModels=(()=>{
 const traumaCentre=typeof ParkTraumaCentreModel!=='undefined'?ParkTraumaCentreModel:require('../../buildings/facilities/medical/trauma-centre/model.js');
 const securityOffice=typeof ParkSecurityOfficeModel!=='undefined'?ParkSecurityOfficeModel:require('../../buildings/facilities/security/security-office/model.js');
 const cctvCamera=typeof ParkCctvCameraModel!=='undefined'?ParkCctvCameraModel:require('../../buildings/facilities/security/cctv-camera/model.js');
 const recyclingCentre=typeof ParkRecyclingCentreModel!=='undefined'?ParkRecyclingCentreModel:require('../../buildings/facilities/waste/recycling-centre/model.js');
 function create(geo,ParkModel){
  const {box,rod}=geo;
  function medicalStretcher(){
   // One reusable carried litter, local +Z toward the head.
   const metal='#aebdc5',grip='#344955',pad='#e0e8e2';
   box(0,.58,0,.66,.08,1.78,'#37576a');
   box(0,.66,0,.60,.08,1.72,pad);
   box(0,.74,.63,.48,.045,.30,'#f0f3ec');
   for(const side of [-1,1]){
    rod([side*.29,.64,-1.00],[side*.29,.64,1.00],.035,metal,6);
    for(const end of [-1,1]){
     rod([side*.29,.64,end*.90],[side*.29,.64,end*1.02],.048,grip,6);
     rod([side*.29,.58,end*.67],[side*.29,.48,end*.67],.025,metal,6);
    }
   }
   for(const end of [-1,1])rod([-.29,.58,end*.67],[.29,.58,end*.67],.025,metal,6);
  }

  const traumaCentreModels=traumaCentre.create(geo,ParkModel);
  const securityOfficeModels=securityOffice.create(geo,ParkModel);
  const cctvCameraModels=cctvCamera.create(geo,ParkModel);
  const recyclingCentreModels=recyclingCentre.create(geo,ParkModel);
  return {medicalStretcher,models:{
   security_camera:cctvCameraModels.security_camera,
   trauma_centre:traumaCentreModels.trauma_centre,
   security_office:securityOfficeModels.security_office,
   security_office_legacy:securityOfficeModels.security_office_legacy,
   recycling_centre:recyclingCentreModels.recycling_centre
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCivicFacilityModels;

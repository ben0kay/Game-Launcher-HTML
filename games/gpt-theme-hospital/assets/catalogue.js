'use strict';
const HospitalAssetCatalogue=(function(Reception,Gp,Pharmacy,Ward,Bench,Plant,Bathroom,ReceptionDesk,DoctorDesk,ExamBed,WardBed,MedicineCabinet,Toilet,Sink,Chair,Bin){
 // Original catalogue order is preserved.
 return [
  Reception,
  Gp,
  Pharmacy,
  Ward,
  Bench,
  Plant,
  Bathroom,
  ReceptionDesk,
  DoctorDesk,
  ExamBed,
  WardBed,
  MedicineCabinet,
  Toilet,
  Sink,
  Chair,
  Bin
 ];
})(typeof module!=='undefined'?require('./rooms/reception/definition.js'):HospitalReceptionDefinition,
 typeof module!=='undefined'?require('./rooms/gp/definition.js'):HospitalGpDefinition,
 typeof module!=='undefined'?require('./rooms/pharmacy/definition.js'):HospitalPharmacyDefinition,
 typeof module!=='undefined'?require('./rooms/ward/definition.js'):HospitalWardDefinition,
 typeof module!=='undefined'?require('./props/furniture/bench/definition.js'):HospitalBenchDefinition,
 typeof module!=='undefined'?require('./props/decoration/plant/definition.js'):HospitalPlantDefinition,
 typeof module!=='undefined'?require('./rooms/bathroom/definition.js'):HospitalBathroomDefinition,
 typeof module!=='undefined'?require('./props/furniture/reception-desk/definition.js'):HospitalReceptionDeskDefinition,
 typeof module!=='undefined'?require('./props/furniture/doctor-desk/definition.js'):HospitalDoctorDeskDefinition,
 typeof module!=='undefined'?require('./props/medical/exam-bed/definition.js'):HospitalExamBedDefinition,
 typeof module!=='undefined'?require('./props/medical/ward-bed/definition.js'):HospitalWardBedDefinition,
 typeof module!=='undefined'?require('./props/medical/medicine-cabinet/definition.js'):HospitalMedicineCabinetDefinition,
 typeof module!=='undefined'?require('./props/sanitation/toilet/definition.js'):HospitalToiletDefinition,
 typeof module!=='undefined'?require('./props/sanitation/sink/definition.js'):HospitalSinkDefinition,
 typeof module!=='undefined'?require('./props/furniture/chair/definition.js'):HospitalChairDefinition,
 typeof module!=='undefined'?require('./props/sanitation/bin/definition.js'):HospitalBinDefinition);
if(typeof module!=='undefined')module.exports=HospitalAssetCatalogue;

'use strict';
const ParkStaffTrainingCentreDefinition=(()=>{
 return {"id":"staff_training_centre",utilities:{electricityKw:5,waterLitresPerHour:20},"name":"Training Centre","description":"A modern staff academy with classroom windows and a covered entrance. Employees attend paid courses to gain one qualification star, up to five.","cat":"staff","catalogueCategory":"facilities","catalogueGroup":"staff","catalogueOrder":6,"w":5,"h":4,"cost":2200,"height":4.1,"tags":["staff-only"],"construction":{"profile":"assembly","shell":8,"finish":8,"lift":3},"staffWelfare":{"capacity":6,"courses":["mechanic_training","janitor_training","scientist_training","attendant_training"]},"capabilities":{"catalogueArt":"art-staff_training_centre","access":"publicFrontage"}};
})();
if(typeof module!=='undefined')module.exports=ParkStaffTrainingCentreDefinition;

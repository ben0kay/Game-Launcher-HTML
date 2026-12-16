'use strict';
const ParkRecruitmentCentreDefinition=(()=>{
 return [
  {id:'recruitment',utilities:{electricityKw:4,waterLitresPerHour:15},description:"A recruitment office where the park can hire new employees from available applicants.",catalogueOrder:0,catalogueGroup:'staff',catalogueCategory:'facilities',capabilities:{catalogueArt:'art-recruitment',access:'publicFrontage',maintenance:'condition'},name:'Recruitment Centre',cat:'staff',w:5,h:3,cost:900,height:4.5,tags:['recruitment'],recruitment:true,construction:{geometry:'custom',shell:6,finish:6,style:'office'}},
  {id:'recruitment_legacy',utilities:{electricityKw:2,waterLitresPerHour:10},description:"A compact recruitment office for hiring available staff applicants.",capabilities:{access:'publicFrontage',maintenance:'condition'},name:'Recruitment Centre',cat:'staff',w:2,h:2,cost:900,height:3.15,tags:['recruitment'],recruitment:true}
 ];
})();
if(typeof module!=='undefined')module.exports=ParkRecruitmentCentreDefinition;

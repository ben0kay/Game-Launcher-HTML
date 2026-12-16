'use strict';
const ParkResearchCentreDefinition=(()=>{
 return {id:'research_centre',utilities:{electricityKw:12,waterLitresPerHour:30},description:"A modern staff laboratory with blue glass wings, a central entrance and rooftop scientific equipment. Provides three workstations for hired scientists.",catalogueOrder:2,catalogueGroup:'staff',catalogueCategory:'facilities',capabilities:{catalogueArt:'art-research_centre',access:'publicFrontage',maintenance:'condition'},name:'Research Centre',researchPosts:3,cat:'staff',w:6,h:4,cost:2400,height:5.5,tags:['staff-only'],construction:{geometry:'custom',shell:8,finish:8,style:'assembly',lift:4.2}};
})();
if(typeof module!=='undefined')module.exports=ParkResearchCentreDefinition;

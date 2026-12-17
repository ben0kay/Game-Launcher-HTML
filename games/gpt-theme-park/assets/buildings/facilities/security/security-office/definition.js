'use strict';
const ParkSecurityOfficeDefinition=(()=>{
 return [
  {id:'security_office',name:'Security Office',description:'A two-storey navy security headquarters with a central glass lobby, monitoring wings, rooftop communications equipment and landscaped forecourt. Supports ten linked CCTV cameras when operational.',cat:'staff',catalogueCategory:'facilities',catalogueGroup:'security',catalogueOrder:0,w:7,h:5,cost:3500,height:5.96,tags:['staff-only'],securityOffice:{cameraCapacity:10},utilities:{electricityKw:3},capabilities:{access:'publicFrontage',maintenance:'condition'},construction:{profile:'assembly',shell:6,finish:6,lift:2.8}},
  {id:'security_office_legacy',name:'Security Office',description:'The original compact navy security office with a glass entrance, communications mast and a control desk. Provides capacity for ten linked CCTV cameras when operational.',cat:'staff',w:4,h:3,cost:3500,height:3.96,tags:['staff-only'],securityOffice:{cameraCapacity:10},utilities:{electricityKw:3},capabilities:{access:'publicFrontage',maintenance:'condition'},construction:{profile:'assembly',shell:6,finish:6,lift:2.8}}
 ];
})();
if(typeof module!=='undefined')module.exports=ParkSecurityOfficeDefinition;

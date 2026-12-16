'use strict';
const ParkTraumaCentreDefinition=(()=>{
 return {id:'trauma_centre',name:'Trauma Centre',description:'A large modern medical facility with twin treatment wings, glazed reception and covered patient entrance. Six beds for major and critical injuries, with four medic standby posts.',cat:'staff',catalogueCategory:'facilities',catalogueGroup:'medical',catalogueOrder:0,w:10,h:9,cost:6500,height:6.6,medicalFacility:{capacity:6,severities:['major','critical'],door:{x:0,y:.20,z:5.98},beds:[{x:-5.8,y:.20,z:-5.5},{x:-5.8,y:.20,z:-2},{x:-5.8,y:.20,z:1.5},{x:5.8,y:.20,z:-5.5},{x:5.8,y:.20,z:-2},{x:5.8,y:.20,z:1.5}],standby:[{x:-3.35,y:.20,z:5.5},{x:3.35,y:.20,z:5.5},{x:-3.35,y:.20,z:7.5},{x:3.35,y:.20,z:7.5}]},utilities:{electricityKw:14,waterLitresPerHour:80},capabilities:{access:'publicFrontage',maintenance:'condition'},construction:{profile:'assembly',shell:10,finish:10,lift:3.8}};
})();
if(typeof module!=='undefined')module.exports=ParkTraumaCentreDefinition;

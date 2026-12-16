'use strict';
const ParkCctvCameraDefinition=(()=>{
 return {id:'security_camera',name:'CCTV Camera',description:'A pole-mounted security camera linked to a chosen Security Office. Scans in timed rotating sectors to detect misconduct; reduces misconduct chance by 75% within twelve tiles.',cat:'staff',catalogueCategory:'facilities',catalogueGroup:'security',catalogueOrder:1,w:1,h:1,height:4.08,cost:250,facing:true,securityCamera:{radius:12,deterrence:.75,viewHeight:3.63,viewPitch:-.28,viewOffset:.84,viewAspect:16/9,scanHoldSeconds:5,scanTurnSeconds:1,scanStepDegrees:90},utilities:{electricityKw:.1},capabilities:{maintenance:'condition'},construction:{profile:'assembly',shell:2,finish:2,lift:1.5}};
})();
if(typeof module!=='undefined')module.exports=ParkCctvCameraDefinition;

'use strict';
const ParkTopiaryModel=(()=>{
 function build(geo,x,z,tools){
  const {tri,box,cylinder,rod}=geo;
  const {ball}=tools;
  cylinder(x,.04,z,.43,.33,.29,'#b88661',10);rod([x,.33,z],[x,1.60,z],.07,'#966c48',6);ball(x,.76,z,.48,.40,.48,'#4d925a');ball(x,1.39,z,.34,.35,.34,'#76b96e');
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkTopiaryModel;

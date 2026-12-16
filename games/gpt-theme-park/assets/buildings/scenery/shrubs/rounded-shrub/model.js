'use strict';
const ParkRoundedShrubModel=(()=>{
 function build(geo,x,z,tools){
  const {tri,box,cylinder,rod}=geo;
  const {ball}=tools;
  for(let i=0;i<3;i++)ball(x+(i-1)*.36,.43,z+(i%2)*.12,.43,.40,.43,i===1?'#6eb267':'#438e59');
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkRoundedShrubModel;

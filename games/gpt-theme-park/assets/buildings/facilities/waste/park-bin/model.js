'use strict';
const ParkParkBinModel=(()=>{
 function create(geo,ParkModel){
  const {cylinder,rod}=geo;
 function build(x,z,dark){cylinder(x,.04,z,.28,.31,.68,'#3d817c',10);cylinder(x,.72,z,.34,.31,.08,dark,10);cylinder(x,.80,z,.21,.21,.015,'#152d38',10);for(let i=0;i<8;i++){const a=i*Math.PI/4;rod([x+.29*Math.cos(a),.15,z+.29*Math.sin(a)],[x+.31*Math.cos(a),.65,z+.31*Math.sin(a)],.018,'#a0c5ab',4)}}
  return {build};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkParkBinModel;

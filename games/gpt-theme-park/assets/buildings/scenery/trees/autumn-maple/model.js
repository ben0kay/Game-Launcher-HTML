'use strict';
const ParkAutumnMapleModel=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 function build(geo,x,z){
  const {palette,tri,box,taperedCylinder,ellipsoid,smoothRod,disk,surface}=geo;
  vegetation.taperedTree(geo,x,z,[.04,.17,.11,1.35,'#94684a',10],[[0,2,0,.61,.6,.58,'#d9703c',10,6],[-.42,1.72,.1,.61,.6,.58,'#ea9149',10,6],[.38,1.9,-.12,.61,.6,.58,'#e8ac4c',10,6],[0,2.36,.1,.61,.6,.58,'#f1b951',10,6]]);
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkAutumnMapleModel;

'use strict';
// Shared small-model palette and planters for scenery families.
const ParkSceneryTools=(()=>{
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('./library/vegetation.js');
 function create(geo,x,z){
 const {sphere}=geo;
  const leaf='#428b56',dark='#36576a',stone='#d5c7ad';
  const ball=(X,Y,Z,rx,ry,rz,col)=>sphere(X,Y,Z,rx,ry,rz,col,10,6);
  const planter=(round=false)=>{if(round)vegetation.roundPlanter(geo,x,z,[.04,.78,.72,.22,stone,12],[.26,.64,.64,.05,'#7e9b63',12]);else vegetation.rectangularPlanter(geo,x,z,[.04,1.65,.18,1.35,stone],[.22,1.47,.06,1.17,'#789b60'])};
  return {leaf,dark,stone,ball,planter};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSceneryTools;

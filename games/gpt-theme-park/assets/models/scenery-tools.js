'use strict';
// Shared small-model palette and planters for scenery families.
const ParkSceneryTools=(()=>{
 function create(geo,x,z){
 const {box,cylinder,sphere}=geo;
  const leaf='#428b56',dark='#36576a',stone='#d5c7ad';
  const ball=(X,Y,Z,rx,ry,rz,col)=>sphere(X,Y,Z,rx,ry,rz,col,10,6);
  const planter=(round=false)=>{if(round){cylinder(x,.04,z,.78,.72,.22,stone,12);cylinder(x,.26,z,.64,.64,.05,'#7e9b63',12)}else{box(x,.04,z,1.65,.18,1.35,stone);box(x,.22,z,1.47,.06,1.17,'#789b60')}};
  return {leaf,dark,stone,ball,planter};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSceneryTools;

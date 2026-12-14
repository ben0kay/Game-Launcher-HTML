'use strict';

const ParkMovement=(()=>{
 const M=typeof ParkModel!=='undefined'?ParkModel:require('../model.js');
 const Needs=typeof ParkNeeds!=='undefined'?ParkNeeds:require('./visitors/needs.js');

 function tileCenter(tile){
  return {x:(tile.x+.5)*M.TILE,z:(tile.z+.5)*M.TILE};
 }
 function center(key){
  return tileCenter(M.tilePosition(key));
 }

 // Move only horizontal coordinates. Callers own arrival state and poses.
 function walk(person,point,dt,epsilon=0,profile='visitor',animateArrival=true){
  return walkDistance(person,point,Needs.walkingPace(person,profile)*dt,epsilon,animateArrival);
 }
 function walkDistance(person,point,step,epsilon=0,animateArrival=true){
  const dx=point.x-person.x,dz=point.z-person.z;
  const distance=Math.hypot(dx,dz);
  const moving=distance>step;
  if(distance>epsilon&&(animateArrival||moving)){
   person.heading=Math.atan2(dx,dz);
   person.walk+=Math.min(distance,step)*5;
  }
  if(moving){
   person.x+=dx/distance*step;
   person.z+=dz/distance*step;
   return false;
  }
  person.x=point.x;
  person.z=point.z;
  return true;
 }
 return {center,tileCenter,walk,walkDistance};
})();
if(typeof module!=='undefined')module.exports=ParkMovement;

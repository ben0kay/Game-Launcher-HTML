'use strict';
// Shared base and pole geometry of the original catalogue lamp family.
const ParkModelLamp=(()=>{
 function pole(geo,x,z,H,dark){
  const {cylinder,rod}=geo;
  cylinder(x,.04,z,.24,.16,.20,dark,8);rod([x,.23,z],[x,H,z],.055,dark,8);
 }
 return {pole};
})();
if(typeof module!=='undefined')module.exports=ParkModelLamp;

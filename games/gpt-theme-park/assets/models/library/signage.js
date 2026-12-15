'use strict';

const ParkModelSignage=(()=>{
 // Ordered stroke endpoints for the existing lettering with four-sided rods.
 const wcStrokes=[
  [-.48,.21,-.39,0],[-.39,0,-.30,.13],[-.30,.13,-.21,0],[-.21,0,-.12,.21],
  [.39,.20,.12,.20],[.12,.20,.12,0],[.12,0,.39,0]
 ];
 function wcLetters(geo,x,y,z,{scale,radius,color}){
  for(const [ax,ay,bx,by] of wcStrokes){
   geo.rod([x+ax*scale,y+ay*scale,z],[x+bx*scale,y+by*scale,z],radius,color,4);
  }
 }
 return {wcLetters};
})();
if(typeof module!=='undefined')module.exports=ParkModelSignage;

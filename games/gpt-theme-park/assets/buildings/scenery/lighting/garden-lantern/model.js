'use strict';
const ParkGardenLanternModel=(()=>{
 const lamp=typeof ParkModelLamp!=='undefined'?ParkModelLamp:require('../../../../models/library/park-lamp.js');
 function build(geo,x,z,tools){
  const {cylinder,rod,box,surface}=geo;
  const {dark}=tools,H=2.3525;
  lamp.pole(geo,x,z,H,dark);
  cylinder(x,H-.18,z,.22,.20,.33,surface('#f5d6a0','emissive'),8);for(let i=0;i<4;i++){const a=i*Math.PI/2;rod([x+.20*Math.cos(a),H-.17,z+.20*Math.sin(a)],[x+.20*Math.cos(a),H+.16,z+.20*Math.sin(a)],.025,dark,4)}cylinder(x,H+.15,z,.29,.035,.26,dark,8)
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkGardenLanternModel;

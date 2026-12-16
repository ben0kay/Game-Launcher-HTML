'use strict';
const ParkTallParkLampModel=(()=>{
 const lamp=typeof ParkModelLamp!=='undefined'?ParkModelLamp:require('../../../../models/library/park-lamp.js');
 function build(geo,x,z,tools){
  const {cylinder,rod,box,surface}=geo;
  const {dark}=tools,H=4.86;
  lamp.pole(geo,x,z,H,dark);
  rod([x-.58,H,z],[x+.58,H,z],.055,dark);for(const dx of [-.52,.52]){box(x+dx,H-.08,z,.42,.20,.34,dark);box(x+dx,H-.12,z,.33,.05,.26,surface('#ffe4a6','emissive'))}
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkTallParkLampModel;

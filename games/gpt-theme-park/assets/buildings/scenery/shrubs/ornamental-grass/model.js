'use strict';
const ParkOrnamentalGrassModel=(()=>{
 function build(geo,x,z,tools){
  const {tri,box,cylinder,rod}=geo;
  const {ball}=tools;
  for(let i=0;i<10;i++){const a=i*2.399,dx=Math.cos(a),dz=Math.sin(a),H=.48+(i%4)*.10;tri([x-dz*.10,.04,z+dx*.10],[x+dx*.52,H,z+dz*.52],[x+dz*.10,.04,z-dx*.10],i%2?'#9ebf72':'#6ba05e')}
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=ParkOrnamentalGrassModel;

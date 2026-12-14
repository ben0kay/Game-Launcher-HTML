'use strict';
const ParkExteriorCoachDefinition=(()=>{
 // Physical bay envelope and sockets are independent of the shelter art.
 const dimensions=Object.freeze({minWidth:30,minDepth:10,stopDepth:3,mouthInset:2,walkInset:1,laneDepth:5.4});
 function compile(s,common,{world,sign,side,f,footprint,encloses,requireMap}){
  const d=dimensions;
  requireMap(s.width>=d.minWidth&&s.depth>=d.minDepth,'coach layout');
  if(side==='interior'&&f.interiorPromenade)requireMap(f.interiorPromenade.some(p=>encloses(p,footprint)),'coach promenade access');
  return Object.freeze({...common,capacity:1,stop:world(0,d.stopDepth),entry:world(sign*(s.width/2-d.mouthInset),0),exit:world(-sign*(s.width/2-d.mouthInset),0),pedestrianAccess:world(0,s.depth-d.walkInset)});
 }
 return {dimensions,compile};
})();
if(typeof module!=='undefined')module.exports=ParkExteriorCoachDefinition;

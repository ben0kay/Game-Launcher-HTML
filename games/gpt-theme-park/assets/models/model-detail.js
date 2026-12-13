'use strict';

const ParkModelDetail=(()=>{
 const profiles=[0,1,2].map(level=>[false,true].map(smooth=>Object.freeze({level,smooth,key:level+':'+smooth})));
 const profile=(level=1,smooth=true)=>profiles[level]?.[smooth===false?0:1]??profiles[1][1];
 // Orthographic distance is screen scale. Use hysteresis to avoid repeatedly
 // rebuilding a shared batch when the zoom is near the threshold.
 function distant(span,wasDistant,automatic=true){return automatic&&(wasDistant?span>64:span>=80)}
 return {profile,distant};
})();

if(typeof module!=='undefined')module.exports=ParkModelDetail;

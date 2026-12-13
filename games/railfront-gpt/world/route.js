'use strict';
(function(R){
 const C=R.config;
 // Track coordinates are authoritative and independent of streamed meshes.
 const route=Object.freeze({id:'main-line',start:-C.worldSize/2,end:C.worldSize/2,gauge:1.435,ballastTop:.46,sleeperTop:.53,railTop:.65});
 function sample(distance){return {x:0,y:route.railTop,z:-R.clamp(distance,route.start,route.end),yaw:0};}
 function contains(z){return z>=route.start&&z<=route.end;}
 R.route={definition:route,sample,contains};
})(globalThis.Rail);

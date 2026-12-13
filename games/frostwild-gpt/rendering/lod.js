'use strict';
(function(F){
const C=F.config;
const profiles=Object.freeze([
 Object.freeze({id:0,treeLayers:5,treeSides:9,trunkSides:7,rockSides:6,rockRings:2}),
 Object.freeze({id:1,treeLayers:4,treeSides:6,trunkSides:5,rockSides:5,rockRings:2}),
 Object.freeze({id:2,treeLayers:3,treeSides:5,trunkSides:4,rockSides:4,rockRings:1})
]);
function select(d,previous){
 const a=C.lodNear,b=C.lodMid,h=C.lodHysteresis;
 if(previous===0&&d<a+h)return 0;
 if(previous===1&&d>=a-h&&d<b+h)return 1;
 if(previous===2&&d>=b-h)return 2;
 return d<a?0:d<b?1:2;
}
F.lod={profiles,select};
})(globalThis.Frost);

'use strict';
(function(F){
// Content definitions, not renderer-specific gameplay branches.
const records=Object.freeze({
 skeleton:Object.freeze({id:'skeleton',name:'Skeleton',rig:'skeleton',maxHp:65,speed:1.65,aggro:13,leash:30,reach:1.85,bodyRadius:.32,height:1.75,damage:12,windup:.48,impact:.60,duration:1.07,cooldown:.80,death:Object.freeze({scatter:1.65,gravity:9.81,restitution:.24,groundDrag:5.5,fadeStart:3.2,duration:4.5})})
});
const encounters=Object.freeze([-7,-30,-53,-78,32,57].map((trailZ,i)=>Object.freeze({id:'trail-skeleton-'+String(i+1).padStart(2,'0'),type:'skeleton',trailZ})));
F.enemies={records,encounters};
})(globalThis.Frost);

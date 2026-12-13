'use strict';
(function(F){
// Content definitions, not renderer-specific gameplay branches.
const records=Object.freeze({
 skeleton:Object.freeze({id:'skeleton',name:'Skeleton',rig:'skeleton',maxHp:65,speed:1.65,aggro:13,leash:30,reach:1.85,bodyRadius:.32,height:1.75,damage:12,windup:.48,impact:.60,duration:1.07,cooldown:.80})
});
const encounters=Object.freeze([{id:'trail-skeleton-01',type:'skeleton',trailZ:-7}]);
F.enemies={records,encounters};
})(globalThis.Frost);

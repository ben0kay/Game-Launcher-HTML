'use strict';
(function(F){
// Stable item IDs and timed action profiles; future weapons can supply other actions.
// Pose: time, horizontal screen fraction (NDC), grip Y, depth, pitch, yaw, blade roll.
// Pitch turns the tip forward/down, yaw sweeps horizontally, roll aligns the cutting edge.
const ready=Object.freeze([.69,-.55,1.05,.48,.12,.22]);
const attacks=Object.freeze({
 slash:Object.freeze({duration:.70,impact:.29,damage:24,deathImpulse:Object.freeze({forward:.55,side:-.85,lift:.24}),reach:2.65,arc:Math.PI*.32,poses:[[0,...ready],[.18,.80,-.37,.95,1.18,1.12,.05],[.40,-.49,-.36,1.08,1.20,-1.22,.05],[.46,-.43,-.49,.99,1.27,-1.31,.13],[.70,...ready]]}),
 overhead:Object.freeze({duration:.86,impact:.405,damage:36,deathImpulse:Object.freeze({forward:.85,side:.05,lift:-.28}),reach:2.45,arc:Math.PI*.20,poses:[[0,...ready],[.30,.38,.31,1.10,-.24,.04,-Math.PI/2],[.51,.27,-.27,1.16,2.15,.04,-Math.PI/2],[.60,.29,-.38,1.04,2.26,.10,-1.35],[.86,...ready]]})
});
F.items=Object.freeze({records:Object.freeze({'iron-sword':Object.freeze({id:'iron-sword',name:'Iron sword',icon:'sword',model:'iron-sword',actions:Object.freeze({primary:'slash',secondary:'overhead'})})}),attacks,ready,slots:8});
})(globalThis.Frost);

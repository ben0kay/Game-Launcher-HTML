'use strict';
(function(B){
// Stable content definition and placement; no AI or renderer dependency.
const soldier=Object.freeze({id:'facility-guard',health:100,radius:.34,height:1.84,damage:8,shotInterval:1.15,decisionInterval:.1,initialDelay:1.3,range:24,aimHeight:1.37,muzzleForward:.76,flashTime:.075,fallTime:.36});
const placements=Object.freeze([{id:'sector04-guard-01',type:soldier.id,x:0,z:-4.8,yaw:Math.PI}]);
B.enemyContent={types:Object.freeze({[soldier.id]:soldier}),placements};
})(Blacksite);

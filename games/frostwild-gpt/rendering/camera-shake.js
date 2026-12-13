'use strict';
(function(F){
function create(){return {remaining:0,duration:0,strength:0,yaw:0,pitch:0};}
function clear(s){s.remaining=s.duration=s.strength=s.yaw=s.pitch=0;}
function trigger(s,strength,duration){if(s.remaining>0&&s.strength>strength)return;s.remaining=s.duration=duration;s.strength=strength;}
function update(s,dt,enabled=true){if(!enabled){clear(s);return;}s.remaining=Math.max(0,s.remaining-dt);if(!s.remaining){clear(s);return;}const t=s.duration-s.remaining,a=s.strength*(s.remaining/s.duration)**2;s.yaw=Math.sin(t*49)*a*.58;s.pitch=Math.sin(t*57+.5)*a;}
F.cameraShake={create,clear,trigger,update};
})(globalThis.Frost);

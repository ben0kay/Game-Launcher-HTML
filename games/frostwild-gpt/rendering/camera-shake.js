'use strict';
(function(F){
// Independent transient channels: attacks never erase incoming-hit feedback.
function channel(){return {remaining:0,duration:0,strength:0};}
function create(){return {swing:channel(),hit:channel(),yaw:0,pitch:0,roll:0};}
function clear(s){for(const c of [s.swing,s.hit])c.remaining=c.duration=c.strength=0;s.yaw=s.pitch=s.roll=0;}
function trigger(s,strength,duration,kind='swing'){const c=kind==='hit'?s.hit:s.swing;if(duration<=0||strength<=0)return;c.remaining=c.duration=duration;c.strength=strength;}
function update(s,dt,enabled=true){
 if(!enabled){clear(s);return;}s.yaw=s.pitch=s.roll=0;
 for(const c of [s.swing,s.hit]){
  if(!c.remaining)continue;
  // Sample the start of this frame before aging, so even low FPS shows an impulse.
  const t=c.duration-c.remaining,a=c.strength*(c.remaining/c.duration)**2;
  s.yaw+=Math.sin(t*35+.9)*a*.60;s.pitch+=Math.sin(t*43+1.2)*a;s.roll+=Math.sin(t*31+.4)*a*.35;
  c.remaining=Math.max(0,c.remaining-dt);
 }
 if(!s.swing.remaining&&!s.hit.remaining)s.yaw=s.pitch=s.roll=0;
}
F.cameraShake={create,clear,trigger,update};
})(globalThis.Frost);

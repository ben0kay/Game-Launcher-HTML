'use strict';
(function(B){
// Visual-only lighting, no simulation RNG or per-frame allocations.
// The central fixture occasionally dips, never fully extinguishes or strobes.
const normal=Object.freeze([.68,.51,.60]),flickerIndex=1;
function create(){return {power:new Float32Array(normal),dim:false,seed:14273};}
function reset(s){s.power.set(normal);s.dim=false;}
function next(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;const r=s.seed/4294967296;return s.dim?90+Math.floor(r*65):2600+Math.floor(r*4100);}
function toggle(s){s.dim=!s.dim;s.power[flickerIndex]=normal[flickerIndex]*(s.dim?.43:1);}
function flashStrength(p){const t=Math.max(0,Math.min(1,p.flash/p.weapon.flashTime));return t*t*.95;}
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}
// Same local muzzle point as the existing camera-space flash mesh, transformed to the room.
function muzzle(out,p,s,c,sp,cp,eyeY,ox,oy,oz){const b=B.room.bounds,x=.29+ox,y=-.23+oy,z=1.065-oz;
 out[0]=clamp(p.x+c*x-s*sp*y+s*cp*z,b.minX+.06,b.maxX-.06);
 out[1]=clamp(eyeY+cp*y+sp*z,.06,b.height-.06);
 out[2]=clamp(p.z+s*x+c*sp*y-c*cp*z,b.minZ+.06,b.maxZ-.06);
 out[3]=flashStrength(p);return out;}
function weaponAmbient(p,power){let value=.16;for(let i=0;i<B.room.lamps.length;i++){const l=B.room.lamps[i],dx=p.x-l.x,dy=p.y-l.y,dz=p.z-l.z;value+=(l.z===B.room.lampLayout.flickerZ?power[1]:.62)*.8/(1+.19*(dx*dx+dy*dy+dz*dz));}return Math.min(.8,value);}
B.lighting={normal,create,reset,next,toggle,flashStrength,muzzle,weaponAmbient};
})(Blacksite);

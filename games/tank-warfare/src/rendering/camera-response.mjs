// Small cursor-relative offsets applied to the existing chase camera.
// Positive screen Y means aiming upward (NDC convention); camera right
// is opposite world X when looking along the vehicle's +Z axis.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function cursorCameraResponse(x,y){
 const dx=clamp(Number.isFinite(x)?x:0,-1,1),dy=clamp((Number.isFinite(y)?y:.18)-.18,-1,1);
 return {yaw:-dx*.20,elevation:-dy*.23,lookHeight:dy*.65,lookSide:-dx*.85};
}

// Outer 18% of the viewport integrates orbit angles continuously.
export function edgeCameraRate(x,y){const edge=v=>Math.sign(v)*Math.pow(clamp((Math.abs(v)-.64)/.36,0,1),1.35);return {yaw:-edge(x)*.72,elevation:-edge(y)*.48};}
export function advanceEdgeCamera(orbit,elevation,x,y,dt){const r=edgeCameraRate(x,y);return {orbit:Math.atan2(Math.sin(orbit+r.yaw*dt),Math.cos(orbit+r.yaw*dt)),elevation:clamp(elevation+r.elevation*dt,.09,1.05)};}

// Small cursor-relative offsets applied to the existing chase camera.
// Positive screen Y means aiming upward (NDC convention); camera right
// is opposite world X when looking along the vehicle's +Z axis.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function cursorCameraResponse(x,y){
 const dx=clamp(Number.isFinite(x)?x:0,-1,1),dy=clamp((Number.isFinite(y)?y:.18)-.18,-1,1);
 return {yaw:-dx*.20,elevation:-dy*.23,lookHeight:dy*.65,lookSide:-dx*.85};
}

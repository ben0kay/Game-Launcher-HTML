'use strict';
// Fixed authored world-unit frame/pane/mullion presets. Mount anchors are absolute;
// no footprint-based scaling, no rotation after shading, and no navigation.
const ParkModelWindows=(()=>{
 const styles={
  premiumPrivacyFront:[[1.75,0.95,1.07,0.09],[1.83,0.8,0.91,0.045]],
  premiumPrivacySide:[[1.82,0.1,0.94,1.14],[1.88,0.045,0.82,1.01]],
  corporateNarrow:[[0.84,0.88,1.64,0.08],[0.92,0.75,1.48,0.055],[1.62,0.78,0.055,0.045],[0.92,0.046,1.48,0.045]],
  corporateSide:[[0.84,0.065,1.65,1.12],[0.92,0.045,1.48,0.98]],
  laboratoryTall:[[0.93,1.23,1.92,0.1],[1.02,1.07,1.74,0.06],[1.86,1.1,0.07,0.05]],
  laboratorySide:[[1.06,0.08,1.65,1.4],[1.13,0.05,1.5,1.24]],
  staffOffice:[[0.83,1,1.22,0.12],[0.91,0.85,1.06,0.06],[1.41,0.87,0.045,0.035]],
  staffPrivacy:[[1.72,0.56,0.42,0.11],[1.77,0.44,0.32,0.05]],
  academySide:[[1.02,0.1,1.56,1.13],[1.1,0.035,1.38,0.95],[1.72,0.025,0.055,1]],
  academyFront:[[1.02,1.02,1.6,0.1],[1.1,0.84,1.42,0.035]],
  workshopFront:[[1.1,1.26,1.25,0.14],[1.17,1.08,1.11,0.065],[1.68,1.1,0.055,0.04]],
  workshopSide:[[1.65,0.12,0.92,1.02],[1.72,0.035,0.78,0.86],[2.08,0.025,0.045,0.88]],
  industrialFront:[[1.57,1.05,1.07,0.12],[1.63,0.88,0.91,0.05],[2.05,0.88,0.055,0.03]],
  industrialSide:[[1.55,0.14,1.48,1.85],[1.62,0.06,1.31,1.65],[2.23,0.04,0.055,1.65]],
  monitorLegacyFront:[[0.64,1.58,1.47,0.07],[0.72,1.42,1.31,0.04],[0.7,0.045,1.35,0.04]],
  monitorLegacySide:[[0.87,0.06,1.02,1.64],[0.94,0.04,0.88,1.48],[0.94,0.025,0.88,0.055]],
  wardFront:[[0.88,1.8,1.66,0.13],[0.99,1.61,1.44,0.035],[0.99,0.065,1.44,0.022],[1.58,1.59,0.065,0.022],[0.88,1.91,0.09,0.25]],
  wardSide:[[0.95,0.12,1.54,1.9],[1.06,0.035,1.32,1.68],[1.06,0.022,1.32,0.07]],
  monitorFront:[[0.76,1.17,1.75,0.12],[0.85,1.02,1.56,0.055],[0.86,0.045,1.53,0.028]],
  monitorSide:[[1.04,0.1,1.55,2.14],[1.13,0.045,1.37,1.97],[1.13,0.028,1.37,0.06]],
  diningFront:[[0.8,1.42,1.7,0.13],[0.9,1.25,1.5,0.05],[1.57,1.25,0.06,0.04],[0.9,0.08,1.5,0.04]],
  diningSide:[[0.8,0.1,1.6,1.44],[0.88,0.055,1.44,1.25]],
 };
 function emit(geo,style,anchors,materials){
  const parts=styles[style];if(!parts||anchors.length!==parts.length||materials.length!==parts.length)throw new Error('Invalid architecture style '+style);
  for(let i=0;i<parts.length;i++){const [y,w,h,d]=parts[i],[x,z]=anchors[i];geo.box(x,y,z,w,h,d,materials[i]);}
 }
 function framed(geo,style,anchors,materials){emit(geo,style,anchors,materials)}
 function picture(geo,x,z,frame,frameColor,panes,pane,paneColor){
  geo.box(x,frame[0],z,...frame.slice(1),frameColor);
  for(const [X,Z] of panes)geo.box(X,pane[0],Z,...pane.slice(1),paneColor);
 }
 function stationPanel(geo,x,z,W,H,navy){
  geo.box(x,1.43,z,W+.18,H+.18,.09,navy);geo.box(x,1.52,z+.06,W,H,.05,'#5a9eb7');
  for(const dx of [-W*.25,W*.25])geo.box(x+dx,1.52,z+.10,.065,H,.035,'#b6d6de');
  geo.box(x,1.52+H*.70,z+.10,W,.08,.035,'#b6d6de');
 }
 return {framed,picture,stationPanel};
})();
if(typeof module!=='undefined')module.exports=ParkModelWindows;

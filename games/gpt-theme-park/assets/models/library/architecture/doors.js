'use strict';
// Decorative frame/pane/handle presets. All access/door state remains with callers.
const ParkModelDoors=(()=>{
 const styles={
  publicRecessed:[[0.19,0.86,2.08,0.1],[0.19,0.7,1.94,0.09]],
  outhouseTimber:[[0.145,1.02,1.94,0.07],[0.19,0.86,1.83,0.045]],
  premiumEntry:[[0.19,2.18,2.65,0.12],[0.22,1.8,2.4,0.055],[2.64,1.98,0.13,0.08]],
  loungeGlazed:[[0.3,1.48,2.25,0.12],[0.37,1.3,2.1,0.055],[0.37,0.055,2.1,0.035],[1.12,0.065,0.26,0.045]],
  staffGlazed:[[0.26,1.3,2.12,0.13],[0.32,1.1,1.98,0.07],[0.32,0.055,1.98,0.035],[1.17,0.055,0.24,0.045]],
  workshopGlazed:[[0.2,1.35,2.4,0.17],[0.27,1.14,2.18,0.075],[0.27,0.055,2.18,0.035],[1.21,0.07,0.24,0.045]],
  industrialGlazed:[[0.325,1.35,2.35,0.16],[0.41,1.13,2.13,0.06],[0.41,0.055,2.13,0.035],[1.32,0.07,0.23,0.04]],
  securityRear:[[0.205,1.3,2.13,0.12],[0.28,1.12,1.91,0.055],[1.13,0.08,0.12,0.04]],
  legacyLobby:[[0.28,0.72,1.85,0.045],[1.02,0.055,0.27,0.045]],
  wardLobby:[[0.29,1.42,2.4,0.07],[1.12,0.09,0.32,0.06]],
  securityLobby:[[0.3,1.06,2.18,0.055],[1.06,0.075,0.35,0.045]],
 };
 function emit(geo,style,anchors,materials){
  const parts=styles[style];if(!parts||anchors.length!==parts.length||materials.length!==parts.length)throw new Error('Invalid architecture style '+style);
  for(let i=0;i<parts.length;i++){const [y,w,h,d]=parts[i],[x,z]=anchors[i];geo.box(x,y,z,w,h,d,materials[i]);}
 }
 function glazed(geo,style,anchors,materials){emit(geo,style,anchors,materials)}
 function leaf(geo,style,anchors,materials){emit(geo,style,anchors,materials)}
 function shutter(geo,x,frameZ,panelZ,ribZ,{frame,panel,rib,count}){
  geo.box(x,frame[0],frameZ,...frame.slice(1));geo.box(x,panel[0],panelZ,...panel.slice(1));
  const [y,pitch,w,h,d,color]=rib;for(let i=0;i<count;i++)geo.box(x,y+i*pitch,ribZ,w,h,d,color);
 }
 // Open glazed leaves sit along the sides, not across the walking threshold.
 function openDouble(geo,x,y,z,{halfWidth=.76,leafWidth=.72,height=2.02,frame='#405b79',glass='#92c1cb',handle='#e8c76d',foldBack=false}={}){
  for(const s of [-1,1]){
   if(foldBack){
    const X=x+s*(halfWidth+leafWidth/2),Z=z+.11;
    geo.box(X,y,Z,leafWidth,height,.055,geo.surface(glass,'glass'));
    for(const side of [-1,1])geo.box(X+side*(leafWidth/2-.027),y,Z,.055,height,.075,frame);
    for(const Y of [y,y+height-.055])geo.box(X,Y,Z,leafWidth,.055,.075,frame);
    geo.box(x+s*(halfWidth+.10),y+.98,Z+.045,.045,.12,.08,handle);
    continue;
   }
   const X=x+s*halfWidth,Z=z-leafWidth/2;
   geo.box(X,y,Z,.055,height,leafWidth,geo.surface(glass,'glass'));
   for(const end of [z,z-leafWidth])geo.box(X,y,end,.075,height,.055,frame);
   for(const Y of [y,y+height-.055])geo.box(X,Y,Z,.075,.055,leafWidth,frame);
   geo.box(X-s*.05,y+.98,z-leafWidth+.10,.08,.12,.045,handle);
  }
 }
 return {glazed,leaf,shutter,openDouble};
})();
if(typeof module!=='undefined')module.exports=ParkModelDoors;

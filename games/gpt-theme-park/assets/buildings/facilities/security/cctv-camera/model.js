'use strict';
const ParkCctvCameraModel=(()=>{
 function create(geo,ParkModel){
  const {tri,quad,box,cylinder,sphere,rod,surface}=geo;
 const cameraOptics=()=>ParkModel.items.security_camera.securityCamera;
 function securityCamera(x,z,full=true){
  const steel=surface('#667c8b','paintedMetal'),dark=surface('#263b4a','paintedMetal');
  const y=cameraOptics().viewHeight;
  box(x,.02,z,.88,.12,.88,'#aeb9ba');
  box(x,.14,z,.43,.13,.43,dark);
  box(x,.27,z,.18,y-.49,.18,steel);
  for(const dx of [-.30,.30])for(const dz of [-.30,.30])cylinder(x+dx,.14,z+dz,.045,.045,.045,dark,6);
  // Lockable electrical cabinet and warning stripe, not a lamp fixture.
  box(x,.93,z+.12,.34,.49,.25,dark);
  box(x,1.00,z+.257,.27,.34,.035,steel);
  box(x+.09,1.13,z+.28,.04,.10,.025,'#172b37');
  box(x,1.39,z+.27,.27,.055,.035,'#e0bd61');
  cylinder(x,y-.27,z,.15,.15,.12,dark,8);
  if(full)securityCameraHead(x,z);
 }
 function securityCameraHead(x,z){
  const metal=surface('#657986','paintedMetal'),dark=surface('#263b4a','paintedMetal'),white=surface('#e6eceb','paintedMetal');
  const {viewHeight:y,viewOffset:front}=cameraOptics();
  // Compact swivel and reinforced projecting mount below the camera.
  cylinder(x,y-.15,z,.13,.13,.14,dark,8);
  rod([x,y-.08,z],[x,y-.18,z+.38],.075,metal,6);
  box(x,y-.20,z+.36,.26,.15,.32,dark);
  // Long rectangular housing, dark rear cap, recessed optical face and sunshield.
  box(x,y-.20,z+.33,.45,.42,.78,white);
  box(x,y-.17,z-.075,.39,.35,.07,dark);
  box(x,y-.17,z+front-.10,.38,.34,.045,dark);
  box(x,y+.22,z+.37,.52,.11,.88,white);
  box(x,y+.33,z+.37,.48,.12,.78,white);
  for(const side of [-1,1])box(x+side*.228,y+.015,z+front-.18,.065,.205,.26,white);
  rod([x,y,z+front-.10],[x,y,z+front-.025],.125,'#182b39',10);
  rod([x,y,z+front-.025],[x,y,z+front],.083,surface('#365d73','glass'),10);
  box(x+.153,y-.115,z+front-.102,.044,.045,.026,'#d56c53');
 }
 // One shared head mesh; only the head rotates, and the pole stays in static chunks.
 let cameraHeadMesh,cameraHeadUpload;
 const cameraMotion={source:'security-camera',cosmetic:true,
  prepare(upload){cameraHeadUpload=upload;cameraHeadMesh=null;},
  draw(mesh,b,pose,tint,_instance,_animate,visible){
   if(!cameraHeadUpload)return;
   const x=pose?.pivotX??(b.x+.5)*2,z=pose?.pivotZ??(b.z+.5)*2;
   if(visible&&!visible(x,cameraOptics().viewHeight,z,1))return;
   const heading=pose?.heading??-(b.rot??0)*Math.PI/2,s=Math.sin(heading),c=Math.cos(heading);
   cameraHeadMesh??=cameraHeadUpload(()=>securityCameraHead(0,0));
   mesh(cameraHeadMesh,0,-1,0,undefined,tint,{x,y:0,z,side:[c,0,-s],up:[0,1,0],forward:[s,0,c]});
  }};
  return {security_camera:{build:({x,z,b,preview})=>securityCamera(x,z,!b||preview||ParkModel.constructing(b)),motion:cameraMotion}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCctvCameraModel;

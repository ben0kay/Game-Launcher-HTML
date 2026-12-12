'use strict';
const ParkVehicleModels=(()=>{
 function create(geo){
 const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=geo;
function roadVehicle(coach,color){const w=coach?2.45:1.63,d=coach?8.5:3.6,h=coach?2.55:1.14;
  box(0,.25,0,w,.36,d,'#293e50');box(0,.61,0,w*.96,h-.40,d*.98,color);
  if(coach){box(0,h+.20,0,w*.98,.18,d*.99,'#e7e6d8');for(const side of [-1,1])for(let i=0;i<6;i++)box(side*(w*.49+.01),1.36,-2.95+i*1.11,.035,.82,.87,'#365d78');box(0,1.40,d*.492,w*.81,.93,.035,'#426781');box(0,1.48,-d*.492,w*.78,.82,.035,'#3e5b70');for(const side of [-1,1])box(side*(w*.49+.01),.76,0,.025,.18,d*.87,'#f1c87c');box(w*.49+.02,.68,2.82,.04,1.62,.76,'#7598aa')}
  else{box(0,1.00,-.28,w*.83,.70,d*.55,color);box(0,1.14,.72,w*.71,.42,.04,'#426782');box(0,1.14,-1.27,w*.72,.39,.04,'#426782');for(const side of [-1,1]){box(side*w*.42,1.17,-.23,.035,.38,1.59,'#426782');box(side*w*.42,1.17,-.25,.045,.38,.09,color)}}
  for(const side of [-1,1]){for(const Z of [-d*.31,d*.31]){box(side*w*.46,.12,Z,.28,coach?.66:.46,coach?.91:.61,'#28303c');box(side*w*.53,.25,Z,.06,coach?.31:.20,coach?.42:.28,'#a4b2bc')}box(side*w*.31,.77,d*.50,.30,.19,.055,'#fff1c6');box(side*w*.31,.77,-d*.50,.26,.16,.055,'#d85d54')}
 }
 return {roadVehicle};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkVehicleModels;

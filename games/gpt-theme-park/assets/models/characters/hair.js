'use strict';
const ParkCharacterHair=(()=>{
 function create(geo){
  const {box,sphere}=geo;
 function guestHair(a,s,y){
  const r=a.head*s,color=a.hairColor;
  sphere(0,y+.15*r,-.035*r,.265*r,.14*r,.25*r,color,8,4);
  switch(a.style){
   case 'crop':break;
   case 'side_part':sphere(-.07*r,y+.19*r,.035*r,.20*r,.11*r,.22*r,color,6,3);break;
   case 'messy':for(const x of [-.13,.02,.15])sphere(x*r,y+.23*r,-.015*r,.10*r,.09*r,.13*r,color,5,3);break;
   case 'bob':case 'shoulder':{
    const h=(a.style==='shoulder'?.45:.28)*r;
    box(0,y+.09*r-h,-.19*r,.43*r,h,.16*r,color);
    for(const side of [-1,1])box(side*.205*r,y+.07*r-h,-.035*r,.12*r,h,.26*r,color);
    break;
   }
   case 'ponytail':sphere(0,y+.04*r,-.29*r,.11*r,.13*r,.13*r,color,6,3);box(0,y-.27*r,-.32*r,.15*r,.31*r,.15*r,color);break;
   case 'bun':sphere(0,y+.21*r,-.21*r,.15*r,.14*r,.15*r,color,6,3);break;
   case 'pigtails':for(const side of [-1,1]){sphere(side*.25*r,y-.01*r,-.09*r,.105*r,.13*r,.11*r,color,5,3);box(side*.27*r,y-.22*r,-.11*r,.13*r,.22*r,.14*r,color)}break;
  }
 }
  return {guestHair};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCharacterHair;

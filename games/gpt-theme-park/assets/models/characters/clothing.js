'use strict';
const ParkCharacterClothing=(()=>{
 function create(geo){
  const {quad,box,rod,sphere}=geo;
 function garment(y,h,bottom,top,depth,color){
  const a=[-bottom/2,y,-depth/2],b=[bottom/2,y,-depth/2],c=[bottom/2,y,depth/2],d=[-bottom/2,y,depth/2],
   A=[-top/2,y+h,-depth/2],B=[top/2,y+h,-depth/2],C=[top/2,y+h,depth/2],D=[-top/2,y+h,depth/2];
  quad(A,D,C,B,color);quad(a,b,B,A,color);quad(b,c,C,B,color);quad(c,d,D,C,color);quad(d,a,A,D,color);quad(a,d,c,b,color);
 }
 function upperDetails(g,s,bodyY,w,depth){
  const a=g.appearance;
  const long=['hoodie','cardigan','jacket'].includes(a.top);
  if(a.top==='polo'||a.top==='blouse')quad([-.07*s,bodyY+.49*s,depth*.49+.018*s],[.07*s,bodyY+.49*s,depth*.49+.018*s],[.07*s,bodyY+.60*s,depth*.49+.018*s],[-.07*s,bodyY+.60*s,depth*.49+.018*s],a.accent);
  if(a.top==='hoodie')sphere(0,bodyY+.51*s,-depth*.48,.21*s,.17*s,.12*s,a.topColor,6,3);
  if(a.top==='cardigan'||a.top==='jacket')quad([-.06*s,bodyY+.06*s,depth*.50+.018*s],[.06*s,bodyY+.06*s,depth*.50+.018*s],[.06*s,bodyY+.52*s,depth*.50+.018*s],[-.06*s,bodyY+.52*s,depth*.50+.018*s],a.accent);
  for(const side of [-1,1]){
   const shoulder=[side*(w/2+.025*s),bodyY+.46*s,0],elbow=[side*(w/2+.085*s),bodyY+.25*s,.035*s],hand=[side*(w/2+.105*s),bodyY+.12*s,.06*s];
   rod(shoulder,long?hand:elbow,.083*s,a.topColor,5);
   if(!long)rod(elbow,hand,.065*s,g.skin,5);
   else box(hand[0],hand[1]-.07*s,hand[2],.12*s,.12*s,.12*s,g.skin);
  }
 }
 function lowerClothing(g,s,bodyY,seated,w,waist,depth){
  const a=g.appearance;
  const trousers=a.bottom==='trousers',skirt=a.bottom==='skirt',shorts=a.bottom==='shorts';
   if(skirt){
    if(seated)box(0,bodyY-.12*s,.09*s,Math.max(waist,.42*s),.18*s,.37*s,a.bottomColor);
    else garment(bodyY-.29*s,.32*s,Math.max(w,.51*s),waist,depth+.08*s,a.bottomColor);
   }
   for(const side of [-1,1]){
    const x=side*(seated?.17:.12)*s;
    if(seated){
     box(x,-.05,.10*s,.15*s,.15*s,.42*s,a.bottomColor);
     box(x,-.33*s,.27*s,.15*s,.35*s,.16*s,trousers?a.bottomColor:g.skin);
     box(x,-.37*s,.34*s,.19*s,.12*s,.25*s,a.shoes);
    }else{
     box(x,.12*s,0,.17*s,.37*s,.19*s,trousers?a.bottomColor:g.skin);
     if(shorts)box(x,.32*s,0,.19*s,.17*s,.21*s,a.bottomColor);
     box(x,.08*s,.05*s,.20*s,.13*s,.29*s,a.shoes);
    }
   }
 }
  return {garment,upperDetails,lowerClothing};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCharacterClothing;

'use strict';
const ParkCharacterBody=(()=>{
 const headOffset=.74;
 function seatedPose(g){
  return (g.stage==='riding'||g.stage==='resting'||g.shopSeat!=null)&&!g.accessibleSeat&&g.mobility!=='wheelchair';
 }
 function torsoHeight(scale,seated,chair){return chair?.45:seated?.12*scale:.48*scale}
 function eyeHeight(g){
  return .10+torsoHeight(g.scale,seatedPose(g),g.mobility==='wheelchair')+(headOffset+.07)*g.scale;
 }
 function create(geo,clothing,hair,equipment,staff){
  const {box,sphere,rod,appendPose}=geo;
  const {garment,upperDetails,lowerClothing}=clothing;
  const {guestHair}=hair,{wheelchair,cane}=equipment,{staffUniform,performerArms,medicalArms,mopArms}=staff;
 function bendUpper(make,bodyY,chair,frame){
  if(!frame){make();return;}
  const angle=[0,.25,.57,.82][frame]*(chair?.65:1),c=Math.cos(angle),s=Math.sin(angle);
  // Rotate only the upper body around the waist; feet, cane and chair stay grounded.
  appendPose(make,{x:0,y:bodyY*(1-c),z:-bodyY*s,side:[1,0,0],up:[0,c,s],forward:[0,-s,c]});
 }
 function visitorBody(g,s,bodyY,seated,chair,bend=0){
  const a=g.appearance,w=.46*s*a.shoulder,waist=w*a.waist,depth=.34*s*a.torso,headY=bodyY+headOffset*s,r=a.head*s;
  bendUpper(()=>{
   garment(bodyY,.60*s,waist,w,depth,a.topColor);
   sphere(0,headY,0,.26*r,.29*r,.25*r,g.skin,8,4);
   guestHair(a,s,headY);
   upperDetails(g,s,bodyY,w,depth);
  },bodyY,chair,bend);

  if(chair){wheelchair(a.bottomColor);
  }else{
   lowerClothing(g,s,bodyY,seated,w,waist,depth);
   if(g.mobility==='cane')cane(s,bodyY);
  }
 }
 function legacyBody(g,s,bodyY,seated,chair,gesture=0,bend=0,mop=0){
  bendUpper(()=>{
  box(0,bodyY,0,.46*s,.60*s,.34*s,g.shirt);
  if(g.uniform?.costume!=='mascot'){
   sphere(0,bodyY+headOffset*s,0,.26*s,.29*s,.25*s,g.skin,8,4);
   sphere(0,bodyY+.90*s,-.035,.265*s,.15*s,.25*s,g.hair,8,4);
  }
  staffUniform(g,s,bodyY,mop);
  if(!mopArms?.(g,s,bodyY,mop)&&!medicalArms?.(g,s,bodyY)&&!performerArms?.(g,s,bodyY,gesture))for(const side of [-1,1]){rod([side*.25*s,bodyY+.46*s,0],[side*.34*s,bodyY+.12*s,.06],.075*s,g.skin,5)}
  },bodyY,chair,bend);
  if(chair){wheelchair(g.uniform?.trousers??'#405474');
  }else{
   for(const side of [-1,1]){if(seated){box(side*.22*s,-.05,.10*s,.15*s,.15*s,.42*s,(g.uniform?.trousers??'#405474'));box(side*.22*s,-.33*s,.27*s,.15*s,.35*s,.16*s,(g.uniform?.trousers??'#405474'));box(side*.22*s,-.37*s,.34*s,.19*s,.12*s,.25*s,'#3a4148')}else{box(side*.12*s,.12,0,.17*s,.37*s,.19*s,(g.uniform?.trousers??'#405474'));box(side*.12*s,.08,.05,.20*s,.13*s,.29*s,'#3a4148')}}
   if(g.mobility==='cane')cane(s,bodyY);
  }
 }
  return {visitorBody,legacyBody};
 }
 return {create,seatedPose,torsoHeight,eyeHeight};
})();
if(typeof module!=='undefined')module.exports=ParkCharacterBody;

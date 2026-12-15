'use strict';
const ParkCharacterStaff=(()=>{
 function create(geo,equipment){
  const {box,cylinder,sphere,rod,tri}=geo;
  const {staffTools}=equipment;
 function staffUniform(g,s,bodyY){
  const u=g.uniform;if(!u)return;
  if(u.bib){
   box(0,bodyY+.06*s,0,.47*s,.36*s,.35*s,u.bib);
   for(const side of [-1,1])box(side*.13*s,bodyY+.34*s,0,.075*s,.26*s,.36*s,u.bib);
  }
  if(u.hatStyle==='helmet'){
   cylinder(0,bodyY+.91*s,0,.29*s,.29*s,.04*s,u.hat,12);
   sphere(0,bodyY+.97*s,0,.25*s,.16*s,.25*s,u.hat,10,5);
  }else if(u.hatStyle==='cap'){
   sphere(0,bodyY+.91*s,0,.265*s,.13*s,.25*s,u.hat,10,5);
   box(0,bodyY+.86*s,.21*s,.38*s,.045*s,.24*s,u.hat);
  }
  // Optional uniform details are shared descriptors, never role-ID branches.
  if(u.shortSleeves)for(const side of [-1,1])rod([side*.25*s,bodyY+.46*s,0],[side*.29*s,bodyY+.31*s,.026*s],.096*s,u.shirt,5);
  if(u.epaulettes){
   for(const side of [-1,1]){
    box(side*.18*s,bodyY+.585*s,0,.13*s,.035*s,.19*s,u.epaulettes);
    box(side*.115*s,bodyY+.275*s,.174*s,.14*s,.12*s,.026*s,u.shirt);
    box(side*.115*s,bodyY+.38*s,.19*s,.145*s,.025*s,.027*s,u.epaulettes);
   }
   box(0,bodyY+.48*s,.179*s,.095*s,.105*s,.025*s,u.epaulettes);
  }
  if(u.belt){
   box(0,bodyY+.008*s,0,.49*s,.075*s,.37*s,u.belt);
   box(0,bodyY+.024*s,.20*s,.09*s,.045*s,.025*s,'#a4b0bf');
   box(-.26*s,bodyY-.005*s,0,.11*s,.14*s,.16*s,u.belt);
  }
  if(u.badge){
   function shield(x,y,z,w,h){
    const p=(a,b)=>[(x+a*w)*s,bodyY+(y+b*h)*s,z*s];
    const a=p(-.5,.5),b=p(.5,.5),c=p(.39,-.13),d=p(0,-.5),e=p(-.39,-.13);
    tri(a,e,d,u.badge);tri(a,d,b,u.badge);tri(b,d,c,u.badge);
   }
   shield(-.115,.457,.195,.105,.115);
   if(u.hatStyle==='cap')shield(0,.947,.252,.10,.09);
  }
  if(u.radio)equipment.shoulderRadio(s,bodyY);
  if(u.pouch)box(-.25*s,bodyY+.015*s,-.02*s,.16*s,.20*s,.20*s,u.pouch);
  staffTools[u.tool]?.(s,bodyY);
 }
  return {staffUniform};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCharacterStaff;

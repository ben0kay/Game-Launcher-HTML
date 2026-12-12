'use strict';
const ParkCharacterStaff=(()=>{
 function create(geo,equipment){
  const {box,cylinder,sphere}=geo;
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
  if(u.pouch)box(-.25*s,bodyY+.015*s,-.02*s,.16*s,.20*s,.20*s,u.pouch);
  staffTools[u.tool]?.(s,bodyY);
 }
  return {staffUniform};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCharacterStaff;

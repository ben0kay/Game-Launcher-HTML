'use strict';
(function(B){
// Decorative geometry never alters the authoritative collision boxes.
function roomObject(out,o,c,g){
 const id=o.id,part=(p,tint,material=o.material)=>g.bevel(out,{...p,material,bevel:p.bevel||.018},tint);
 const trim=[.23,.25,.24],wood=[.43,.32,.21],ink=[.62,.58,.39];
 if(id.startsWith('pipe-')&&!id.startsWith('pipe-collar-')){g.pipe(out,o,c);return;}
 if(id.startsWith('pipe-collar-')){g.pipe(out,o,c);return;}
 if(id.startsWith('crate-')&&!id.includes('band')){
  const shade=.83+((Math.abs(Math.round(o.z*13))%7)/6)*.28,tint=c.map(x=>x*shade);
  part({...o,bevel:.035},tint);
  const metal=o.material==='steel',face=metal?'paint':'wood',rail=metal?[.25,.29,.26]:wood;
  for(const sign of [-1,1]){
   const z=o.z+sign*(o.d/2+.008),x=o.x+sign*(o.w/2+.008);
   // Recessed-looking perimeter rails and narrower corner guards.
   for(const y of [o.y-o.h/2+.055,o.y+o.h/2-.055]){
    part({x:o.x,y,z,w:o.w-.045,h:.085,d:.035},rail,face);
    part({x,y,z:o.z,w:.035,h:.085,d:o.d-.045},rail,face);
   }
   for(const side of [-1,1]){
    part({x:o.x+side*(o.w/2-.065),y:o.y,z,w:.095,h:o.h-.11,d:.036},trim,'steel');
    part({x,y:o.y,z:o.z+side*(o.d/2-.065),w:.036,h:o.h-.11,d:.095},trim,'steel');
   }
  }
  // A small faded cargo stencil with two stripe marks; no alpha overlay or new draw.
  const z=o.z+o.d/2+.012,y=o.y+.12;
  g.box(out,{x:o.x-.1,y,z,w:.26,h:.12,d:.005,material:'label'},ink);
  for(let i=0;i<3;i++)g.box(out,{x:o.x-.19+i*.09,y,z:z+.004,w:.035,h:.07,d:.004,material:'paint'},[.19,.20,.17]);
  return;
 }
 if(id.startsWith('column-')||id.startsWith('beam-')||id.startsWith('lamp-housing-')||id.startsWith('door-frame-')||id==='console'){
  part({...o,bevel:.025},c,id.startsWith('lamp-housing-')?'paint':o.material);return;
 }
 if(id.startsWith('panel-')){part({...o,bevel:.012},c,'paint');return;}
 g.box(out,o,c);
}
function weapon(g){
 const out=[],slide=[.32,.35,.36],edge=[.43,.45,.44],dark=[.15,.17,.18],poly=[.20,.22,.21],glove=[.27,.28,.23],joint=[.15,.16,.14];
 const part=(x,y,z,w,h,d,c,material='gunmetal',bevel=.012)=>g.bevel(out,{x,y,z,w,h,d,material,bevel},c);
 // Layered, narrower silhouette with rounded slide shoulders, dark frame and separate barrel.
 part(.29,-.263,-.685,.126,.077,.385,dark,'polymer',.024);
 part(.29,-.207,-.72,.137,.097,.387,slide,'gunmetal',.025);
 part(.29,-.174,-.728,.105,.041,.36,slide,'gunmetal',.018);
 part(.29,-.237,-.935,.075,.069,.072,dark,'gunmetal',.018);
 g.pipe(out,{x:.29,y:-.226,z:-.957,w:.052,d:.09,material:'gunmetal'},edge);
 part(.29,-.232,-.995,.033,.033,.009,[.055,.061,.061],'gunmetal',.009);
 part(.29,-.309,-.56,.116,.14,.153,poly,'polymer',.025);
 part(.29,-.396,-.51,.109,.155,.133,poly,'grip',.022);
 part(.29,-.468,-.51,.119,.032,.14,dark,'polymer',.009);
 // Ejection port / extractor recess and slide cuts, not generic bright blocks.
 part(.355,-.206,-.75,.006,.047,.103,[.095,.107,.11],'gunmetal',.003);
 part(.357,-.202,-.755,.007,.012,.065,edge,'gunmetal',.003);
 for(const x of [.219,.361])for(let i=0;i<7;i++)part(x,-.209,-.558-i*.018,.008,.061,.007,dark,'gunmetal',.002);
 part(.29,-.142,-.855,.020,.027,.034,dark,'gunmetal',.005);
 for(const x of [.264,.316])part(x,-.145,-.55,.021,.026,.035,dark,'gunmetal',.004);
 part(.29,-.139,-.855,.009,.008,.009,[.73,.72,.59],'label',.003);
 for(const x of [.238,.342]){part(x,-.328,-.68,.021,.085,.128,dark,'polymer',.008);part(x,-.371,-.68,.022,.023,.13,dark,'polymer',.006);}
 part(.29,-.333,-.62,.017,.067,.027,dark,'gunmetal',.004);
 // Gloved hand and sleeve break the old cuboid silhouette.
 part(.29,-.393,-.54,.173,.128,.158,glove,'cloth',.042);
 for(let i=0;i<3;i++)part(.236+i*.049,-.363,-.612,.044,.062,.09,glove,'cloth',.017);
 part(.346,-.438,-.43,.174,.17,.21,glove,'cloth',.047);
 part(.373,-.49,-.335,.185,.18,.23,joint,'cloth',.04);
 part(.36,-.458,-.405,.178,.055,.045,dark,'polymer',.015);
 return new Float32Array(out);
}
B.detailGeometry={roomObject,weapon};
})(Blacksite);

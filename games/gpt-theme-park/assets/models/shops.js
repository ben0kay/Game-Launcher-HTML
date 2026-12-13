'use strict';
const ParkShopModels=(()=>{
 function create(geo,ParkModel){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
 function kiosk(x,z,roofColor=palette.teal,awningColor=palette.red,finial=true,part=null){
 if(part!=='track'){geo.beveledBox(x,0,z,3,.22,2.7,surface(palette.edge,'concrete'));box(x,.22,z,2.65,1.72,2.3,surface(palette.cream,'wood'));box(x,.77,z+1.17,1.8,.73,.09,surface(palette.dark,'glass'));geo.bevelTrim(x,.72,z+1.24,2.05,.12,.35,surface(palette.wood,'wood'))}
 if(part!=='station'){roof(x,1.94,z,3.12,2.76,.72,surface(roofColor,'paintedMetal'));for(let i=0;i<6;i++)box(x-.9+i*.36,1.72,z+1.37,.35,.13,.68,i%2?palette.cream:awningColor);if(finial)geo.ellipsoid(x,2.72,z,.25,.3,.25,surface(palette.gold,'polishedMetal'),12,8)}
 }
 function balloonShop(x,z,part){
  const plum='#795d9d',cream='#f7e2c2',pink='#d97697',teal='#4ca9ad',gold='#e8ba67';
  if(part==='site'){
   box(x,.035,z,3.78,.10,3.74,'#c5b59b');
   for(const X of [-1.65,1.65])for(const Z of [-1.58,1.58]){
    box(x+X,.14,z+Z,.20,.18,.20,'#8b7b63');
    rod([x+X,.32,z+Z],[x+X,2.55,z+Z],.055,'#c18b45',5);
   }
   for(const Z of [-1.58,1.58])rod([x-1.65,2.25,z+Z],[x+1.65,2.25,z+Z],.045,'#c18b45',5);
   return;
  }
  const delays=part==='track'?[]:null;
  const mark=(start,delay)=>{if(delays)for(let i=start;i<vertexCount();i++)delays.push(delay)};
  if(part!=='track'){
   box(x,.025,z,3.72,.13,3.70,'#c9b7a1');box(x,.155,z,3.44,.055,3.44,'#eed9ba');
   box(x,.21,z-1.48,3.22,2.16,.20,cream);
   for(const side of [-1,1]){
    const X=x+side*1.51;
    box(X,.21,z,.20,.62,3.08,plum);
    for(const Z of [-1.25,1.25])box(X,.83,z+Z,.20,1.54,.58,cream);
    box(X,1.98,z,.20,.39,3.08,cream);
    box(X,.83,z,.12,1.12,1.88,'#83b6bd');box(X+side*.08,1.36,z,.05,.065,1.94,'#f5e7d0');
    box(X+side*.08,.83,z,.05,1.12,.08,'#f5e7d0');
    box(x+side*1.14,.21,z+1.49,.92,.53,.18,plum);
    box(x+side*1.14,.74,z+1.49,.92,1.12,.13,'#8dbec5');
    box(x+side*.68,.21,z+1.49,.13,2.08,.20,plum);
    box(x+side*1.61,.21,z+1.49,.16,2.16,.22,plum);
    box(x+side*1.14,1.86,z+1.49,.92,.51,.18,cream);
   }
   box(x,2.29,z+1.49,3.25,.22,.24,plum);
   box(x,.21,z-1.09,2.66,.72,.48,'#a67566');
   for(const X of [-.94,0,.94]){
    box(x+X,.94,z-1.13,.43,.38,.33,'#efb36b');
    box(x+X,.94,z-1.13,.075,.40,.35,pink);
    box(x+X,1.10,z-1.13,.44,.065,.35,pink);
   }
  }
  if(part!=='station'){
   let start=vertexCount();
   box(x,2.43,z,3.52,.16,3.40,plum);
   roof(x,2.59,z,3.50,3.30,.55,teal);
   box(x,2.48,z+1.58,3.52,.14,.28,gold);
   for(let i=0;i<8;i++)box(x-1.40+i*.40,2.16,z+1.67,.39,.13,.51,i%2?cream:pink);
   box(x,2.58,z+1.67,2.30,.70,.20,plum);
   box(x,2.65,z+1.79,2.12,.54,.06,'#f7d9a9');
   for(const [X,Y,col] of [[-.34,2.99,pink],[0,3.05,teal],[.34,2.98,'#efb85d']]){
    sphere(x+X,Y,z+1.85,.14,.18,.065,col,8,5);
    rod([x+X,Y-.18,z+1.86],[x,2.72,z+1.86],.014,plum,4);
   }
   mark(start,.08);
   start=vertexCount();
   // Fixed roof decorations, not visitor-held items.
   for(const [X,Y,Z,col] of [[-.52,3.65,.28,'#e87d9e'],[.05,3.89,.08,'#f1c75c'],[.53,3.69,.36,'#64bfd0']]){
    rod([x,2.99,z+.12],[x+X,Y-.27,z+Z],.022,plum,5);
    sphere(x+X,Y,z+Z,.27,.35,.26,col,12,8);
    cylinder(x+X,Y-.38,z+Z,.067,.035,.11,col,6);
   }
   mark(start,1.38);
  }
  return delays;
 }
 function restaurant(x,z,part){
  const cream='#efd9b8',stone='#bc9b76',teal='#397e79',red='#b45142',gold='#e8bd72',glass='#78a7ad',wood='#866447';
  const def=ParkModel.items.restaurant.service;
  if(part!=='track'){
   box(x,.03,z,17.78,.13,11.78,stone);
   box(x,.16,z+2.90,17.45,.055,5.65,'#e3cbb0');
   // Broad enclosed dining hall behind the open-air terrace.
   box(x,.16,z-2.55,16.85,3.25,6.72,cream);
   box(x,.16,z-2.55,16.96,.32,6.78,stone);
   const front=z+.86;
   for(const side of [-1,1]){
    for(let i=0;i<4;i++){
     const X=x+side*(2.05+i*1.72);
     box(X,.80,front,1.42,1.70,.13,teal);
     box(X,.90,front+.09,1.25,1.50,.05,glass);
     box(X,1.57,front+.13,1.25,.06,.04,cream);
     box(X-.04,.90,front+.13,.08,1.50,.04,cream);
    }
    for(const Z of [-4.2,-2.1,-.2]){
     box(x+side*8.45,.80,z+Z,.10,1.60,1.44,teal);
     box(x+side*8.51,.88,z+Z,.055,1.44,1.25,glass);
    }
    box(x+side*.79,.16,front+.10,.14,2.55,.20,teal);
   }
   box(x,.16,front+.12,1.35,2.43,.09,'#314b4d');
   box(x,2.60,front+.12,2.20,.53,.20,teal);
   box(x,2.68,front+.24,1.96,.35,.05,gold);
   // Terrace floor and railing leave the central route open.
   for(const side of [-1,1]){
    box(x+side*8.60,.20,z+3.30,.16,.65,4.75,stone);
    for(const X of [3.95,8.25]){box(x+side*X,.20,z+5.66,.42,.45,.36,stone);box(x+side*X,.65,z+5.66,.32,.24,.28,'#6f9957')}
   }
  }
  if(part!=='station'){
   box(x,3.41,z-2.55,17.40,.28,7.10,teal);
   roof(x,3.69,z-2.55,17.35,6.95,.82,red);
   box(x,3.48,z+1.03,17.45,.13,.24,gold);
   for(let i=0;i<20;i++)box(x-8.08+i*.85,2.77,z+1.47,.83,.13,1.11,i%2?cream:teal);
   // Central restaurant emblem: plate with fork and knife.
   box(x,3.72,z+.99,3.15,.66,.22,teal);
   sphere(x,4.05,z+1.12,.30,.30,.05,cream,12,6);
   for(const side of [-1,1])rod([x+side*.58,3.85,z+1.15],[x+side*.58,4.24,z+1.15],.035,gold,6);
   for(const t of def.tables){
    const X=x+t.x,Z=z+t.z;
    cylinder(X,.21,Z,.28,.22,.74,wood,10);
    cylinder(X,.95,Z,.73,.73,.12,cream,16);
    for(const slot of def.slots.filter(s=>Math.hypot(s.x-t.x,s.z-t.z)<1.2)){
     const Xs=x+slot.x,Zs=z+slot.z,dx=slot.x-t.x,dz=slot.z-t.z;
     // Seat pads and outward backrests share the authored guest pose.
     box(Xs,.22,Zs,.42,.20,.42,wood);
     box(Xs,.42,Zs,.55,.13,.55,teal);
     box(Xs+dx*.24,.55,Zs+dz*.24,dx? .10:.56,.47,dz? .10:.56,teal);
     cylinder(X+dx*.36,1.07,Z+dz*.36,.15,.15,.025,'#faf1db',10);
    }
    // Small central parasol with unobstructed seated silhouettes.
    rod([X,1.07,Z],[X,2.52,Z],.045,wood,6);
    cylinder(X,2.52,Z,1.35,.10,.52,red,12);
    sphere(X,3.05,Z,.10,.10,.10,gold,8,5);
   }
  }
 }
 function burger(x,z,part,paving){
  if(part!=='track'&&!paving)disk(x+.25,z+.18,1.85,1.8,'#78b64e');
  const stand=z-.38;
  kiosk(x,stand,'#b9473e','#d15a35',false,part);
  if(part!=='station'){
  box(x,1.89,stand+1.42,1.6,.25,.10,'#eca84f');
  cylinder(x,2.65,stand,.38,.42,.12,'#d98b3c');
  cylinder(x,2.77,stand,.44,.44,.10,'#784631');
  cylinder(x,2.87,stand,.46,.43,.045,'#85ad58');
  cylinder(x,2.915,stand,.43,.24,.18,'#f3be68');
  }
   }
 function lemonadeKiosk(x,z,part,paving){
  if(part!=='track'&&!paving)disk(x+.25,z+.18,1.85,1.8,'#78b64e');
  const stand=z-.38;
  kiosk(x,stand,palette.teal,palette.red,true,part);
  if(part!=='station'){
  box(x,1.89,stand+1.42,1.6,.25,.10,surface(palette.gold,'emissive'));
  sphere(x,2.93,stand,.28,.31,.28,surface('#ffd83f','plastic'));
  }
   }
  return {kiosk,models:{
   restaurant:{build:({x,z,part})=>restaurant(x,z,part)},
   balloon_shop:{build:({x,z,part})=>balloonShop(x,z,part)},
   burger:{build:({x,z,part,paving})=>burger(x,z,part,paving)},
   lemonadeKiosk:{build:({x,z,part,paving})=>lemonadeKiosk(x,z,part,paving)}
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkShopModels;

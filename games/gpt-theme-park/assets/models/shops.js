'use strict';
const ParkShopModels=(()=>{
 const windows=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('./library/architecture/windows.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('./library/architecture/shells.js');
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('./library/furniture.js');
 const attractions=typeof ParkManagedAttractionModels!=='undefined'?ParkManagedAttractionModels:require('./shops/attractions.js');
 const kiosks=typeof ParkKioskModels!=='undefined'?ParkKioskModels:require('./shops/kiosks.js');
 function create(geo,ParkModel){
  const {tri,box,cylinder,sphere,rod,roof,vertexCount}=geo;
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
 function umbrellaShop(x,z){
  const navy='#405b79',cream='#e9e2cf',aqua='#63b8c5',gold='#f0c45f';
  box(x,.025,z,3.78,.14,3.74,'#b6b9b7');
  box(x,.165,z-1.48,3.34,2.16,.21,cream);
  for(const side of [-1,1]){
   const X=x+side*1.57;
   box(X,.165,z,.20,2.16,3.10,cream);
   box(X,.16,z+1.52,.76,.56,.18,navy);
   box(X-side*.36,.72,z+1.52,.70,1.15,.14,'#79acbf');
   box(X-side*.76,.165,z+1.52,.15,2.16,.19,navy);
  }
  box(x,.165,z-1.00,2.82,.75,.45,navy);
  box(x,2.325,z,3.54,.16,3.45,navy);
  roof(x,2.485,z,3.50,3.40,.46,aqua);
  for(let i=0;i<8;i++)box(x-1.40+i*.40,2.13,z+1.60,.39,.11,.51,i%2?cream:aqua);
  box(x,2.48,z+1.64,2.34,.52,.18,navy);
  // A small umbrella emblem on the fascia and a colorful rooftop canopy.
  const signZ=z+1.77;
  rod([x,2.57,signZ],[x,2.88,signZ],.025,gold,4);
  for(let i=0;i<6;i++){
   const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
   tri([x,2.78,signZ],[x+.34*Math.cos(a),2.78+.18*Math.sin(a),signZ],[x+.34*Math.cos(b),2.78+.18*Math.sin(b),signZ],gold);
  }
  rod([x,2.90,z],[x,3.58,z],.04,navy,5);
  const colors=['#e85c66','#4a95e2','#f1c74e','#57ad7f'];
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,b=(i+1)*Math.PI/4;
   tri([x,3.58,z],[x+.66*Math.cos(b),3.30,z+.66*Math.sin(b)],[x+.66*Math.cos(a),3.30,z+.66*Math.sin(a)],colors[i%colors.length]);
  }
 }
 function restaurant(x,z,part){
  const cream='#efd9b8',stone='#bc9b76',teal='#397e79',red='#b45142',gold='#e8bd72',glass='#78a7ad',wood='#866447';
  const def=ParkModel.items.restaurant.service;
  if(part!=='track'){
   box(x,.03,z,17.78,.13,11.78,stone);
   box(x,.16,z+2.90,17.45,.055,5.65,'#e3cbb0');
   // Broad enclosed dining hall behind the open-air terrace.
   shells.solidWall(geo,x,z-2.55,[.16,16.85,3.25,6.72,cream],[.16,16.96,.32,6.78,stone]);
   const front=z+.86;
   for(const side of [-1,1]){
    for(let i=0;i<4;i++){
     const X=x+side*(2.05+i*1.72);
     windows.framed(geo,'diningFront',[[X,front],[X,front+.09],[X,front+.13],[X-.04,front+.13]],[teal,glass,cream,cream]);
    }
    for(const Z of [-4.2,-2.1,-.2]){
     windows.framed(geo,'diningSide',[[x+side*8.45,z+Z],[x+side*8.51,z+Z]],[teal,glass]);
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
   shells.eavedGable(geo,x,z-2.55,[3.41,17.40,.28,7.10,teal],[3.69,17.35,6.95,.82,red]);
   box(x,3.48,z+1.03,17.45,.13,.24,gold);
   for(let i=0;i<20;i++)box(x-8.08+i*.85,2.77,z+1.47,.83,.13,1.11,i%2?cream:teal);
   // Central restaurant emblem: plate with fork and knife.
   box(x,3.72,z+.99,3.15,.66,.22,teal);
   sphere(x,4.05,z+1.12,.30,.30,.05,cream,12,6);
   for(const side of [-1,1])rod([x+side*.58,3.85,z+1.15],[x+side*.58,4.24,z+1.15],.035,gold,6);
   for(const t of def.tables){
    const X=x+t.x,Z=z+t.z;
    furniture.pedestalTable(geo,X,Z,{stem:[.21,.28,.22,.74,10],top:[.95,.73,.12,16],stemColor:wood,topColor:cream});
    for(const slot of def.slots.filter(s=>Math.hypot(s.x-t.x,s.z-t.z)<1.2)){
     const Xs=x+slot.x,Zs=z+slot.z,dx=slot.x-t.x,dz=slot.z-t.z;
     // Seat pads and outward backrests share the authored guest pose.
     furniture.diningChair(geo,Xs,Zs,dx,dz,{wood,seat:teal});
     cylinder(X+dx*.36,1.07,Z+dz*.36,.15,.15,.025,'#faf1db',10);
    }
    // Small central parasol with unobstructed seated silhouettes.
    rod([X,1.07,Z],[X,2.52,Z],.045,wood,6);
    cylinder(X,2.52,Z,1.35,.10,.52,red,12);
    sphere(X,3.05,Z,.10,.10,.10,gold,8,5);
   }
  }
 }
  const food=kiosks.create(geo,ParkModel);
  return {kiosk:food.kiosk,models:{
   ...attractions.create(geo),
   restaurant:{build:({x,z,part})=>restaurant(x,z,part)},
   balloon_shop:{build:({x,z,part})=>balloonShop(x,z,part)},
   umbrella_shop:{build:({x,z})=>umbrellaShop(x,z)},
   ...food.models
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkShopModels;

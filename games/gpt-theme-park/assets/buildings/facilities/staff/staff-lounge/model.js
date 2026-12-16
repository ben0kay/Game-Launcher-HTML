'use strict';
const ParkStaffLoungeModel=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../../../../models/library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const fixtures=typeof ParkModelFixtures!=='undefined'?ParkModelFixtures:require('../../../../models/library/architecture/fixtures.js');
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('../../../../models/library/furniture.js');
 function create(geo,ParkModel,welfareSign){
  const {palette,quad,box,cylinder,sphere,rod,roof,surface,vertexCount}=geo;
 function staffLounge(x,z,part){
  // Quiet garden retreat: warm timber, cushioned sofas and an open terrace.
  const wood=surface('#b58a60','wood'),oak=surface('#d3ad7b','wood'),
   cream='#eee7d7',sage='#78968a',teal='#426f70',frame='#465e58',
   glass=surface('#88b6b9','glass'),light=surface('#ffe1a1','emissive'),
   cushion='#c8d7c1',clay='#c98468',leaf=surface('#739b68','foliage');
  const B=(X,Y,Z,w,h,d,c)=>box(x+X,Y,z+Z,w,h,d,c);
  if(part!=='track'){
   B(0,.03,0,9.76,.14,5.76,'#b7b2a4');
   B(0,.17,0,9.34,.10,5.40,cream);
   B(0,.27,1.51,9.30,.045,2.54,wood);
   for(let i=0;i<7;i++)B(-4.0+i*1.33,.315,1.51,.025,.008,2.50,'#a17c59');
   B(0,.27,-2.39,9.12,2.70,.24,cream);
   for(const side of [-1,1]){
    B(side*4.43,.27,-1.26,.24,2.70,2.10,cream);
    const X=side*2.80;
    B(X,.27,-.17,3.14,.56,.18,sage);
    windowArt.picture(geo,x+X,z-.17,[.83,3.14,1.93,.16],frame,[-.77,.77].map(dx=>[x+(X+dx),z-.065]),[.92,1.39,1.75,.045],glass);
    B(X,2.76,-.17,3.14,.21,.18,wood);
    // Two sofas face the open terrace, not a serving counter.
    const C=side*2.76;
    furniture.terraceSofa(geo,x,z,C,{wood,frame:teal,cushion,accent:clay});
    furniture.pedestalTable(geo,x+C,z+2.13,{stem:[.323,.25,.20,.32,8],top:[.643,.47,.08,10],stemColor:frame,topColor:oak});
    B(C-.15,.723,2.10,.24,.035,.17,'#d4ae76');
    B(C+.19,.723,2.16,.13,.12,.13,cream);
    const P=side*4.26;
    B(P,.323,2.26,.62,.39,.76,clay);
    B(P,.713,2.26,.54,.035,.66,'#625748');
    for(const [dx,dz,h] of [[-.11,-.15,.96],[.12,.09,1.03]])
     sphere(x+P+dx,h,z+2.26+dz,.22,.26,.22,leaf,6,3);
    B(side*4.48,.27,.66,.17,2.70,.17,wood);
   }
   // Clear central approach, recessed glass door and staff keycard reader.
   B(0,.27,-.17,2.37,2.70,.20,cream);
   doors.glazed(geo,'loungeGlazed',[[x+(0),z+(-.025)],[x+(0),z+(.045)],[x+(0),z+(.085)],[x+(.43),z+(.10)]],[frame,glass,wood,oak]);
   B(1.02,1.10,.015,.13,.24,.09,frame);
   B(1.02,1.24,.07,.07,.06,.025,'#a0d99a');
   B(0,2.60,.04,2.98,.37,.16,teal);
   welfareSign(x,2.65,z+.127,'STAFF LOUNGE',.058);
   for(const side of [-1,1])B(side*1.22,2.20,.115,.10,.17,.045,light);
  }
  if(part!=='station'){
   // Slatted shade keeps outdoor seating readable from the park camera.
   shells.flatRoof(geo,x+(0),z+(-1.19),[2.97,9.54,.22,2.82,wood],[3.19,9.30,.12,2.60,'#596f63']);
   B(0,3.31,-1.19,8.88,.075,2.24,sage);
   B(0,2.98,.43,9.45,.16,.22,oak);
   for(const side of [-1,1]){
    B(side*4.48,2.97,1.63,.18,.16,2.44,wood);
    B(side*4.48,.323,2.70,.17,2.66,.17,wood);
    B(side*2.80,3.13,-1.35,1.42,.045,1.10,glass);
   }
   fixtures.pergolaSlats(geo,x,z+1.60,{start:-4.38,step:1.095,count:9,y:3.13,width:.115,height:.14,depth:2.42,color:oak});
   B(0,2.98,2.69,9.16,.16,.18,wood);
   for(const X of [-2.6,0,2.6])B(X,2.94,2.64,.14,.045,.12,light);
  }
 }

 function recreationAddon(x,z){
  const B=(X,Y,Z,w,h,d,c)=>box(x+X,Y,z+Z,w,h,d,c);
  const wood=surface('#b58a60','wood'),oak=surface('#d3ad7b','wood'),cream='#eee7d7',teal='#426f70',frame='#465e58',sage='#78968a',felt='#367d59',lamp=surface('#ffe1a1','emissive');
  // Open-sided leisure pavilion, matching the parent lounge's timber/teal palette.
  B(0,.03,0,5.76,.14,5.76,'#b7b2a4');
  B(0,.17,0,5.45,.10,5.45,cream);
  B(0,.27,0,5.40,.035,5.40,wood);
  for(let i=0;i<8;i++)B(-2.36+i*.675,.305,0,.018,.008,5.32,'#a17c59');
  // Sheltered rear arcade alcove; keep the pool table visible under an open pergola.
  B(0,.305,-2.63,5.32,2.48,.18,cream);
  B(0,.305,-2.51,5.30,.34,.06,sage);
  for(const X of [-2.62,2.62])for(const Z of [-2.55,.02,2.55])B(X,.305,Z,.16,2.49,.16,wood);
  for(const X of [-2.62,2.62])B(X,2.795,0,.18,.15,5.45,oak);
  shells.flatRoof(geo,x+(0),z+(-1.30),[2.795,5.50,.18,2.83,wood],[2.975,5.40,.11,2.72,teal]);
  fixtures.pergolaSlats(geo,x,z+1.35,{start:-2.43,step:.81,count:7,y:2.795,width:.12,height:.16,depth:2.63,color:oak});
  B(0,2.795,2.63,5.45,.18,.17,wood);
  B(0,2.48,2.68,1.80,.30,.12,teal);
  welfareSign(x,2.52,z+2.746,'GAMES',.046);
  // Full-size pool table, six dark pockets, balls and cues.
  for(const X of [-.76,.76])for(const Z of [.40,1.68])B(X,.313,Z,.19,.63,.19,frame);
  B(0,.94,1.04,2.03,.20,1.25,wood);
  B(0,1.14,1.04,1.88,.045,1.10,felt);
  for(const X of [-.96,.96])B(X,1.14,1.04,.11,.10,1.25,oak);
  for(const Z of [.47,1.61])B(0,1.14,Z,2.03,.10,.11,oak);
  for(const X of [-.88,0,.88])for(const Z of [.55,1.53])cylinder(x+X,1.185,z+Z,.066,.066,.012,'#203b3c',8);
  for(const [X,Z,color] of [[-.46,.93,'#f8efd9'],[.40,1.03,'#d7aa40'],[.49,.98,'#cf6252'],[.49,1.08,'#477fa4'],[.58,1.03,'#f0e7cf']])sphere(x+X,1.22,z+Z,.037,.037,.037,color,6,3);
  B(-1.16,.305,.84,.055,1.48,.055,oak);
  B(-1.28,.305,.84,.055,1.35,.055,oak);
  // Three colorful arcade cabinets with screens, buttons and joysticks.
  for(const [X,color] of [[-1.70,'#426f70'],[0,'#ae7759'],[1.70,'#526b91']]){
   B(X,.305,-2.00,.92,1.77,.69,frame);
   B(X,.42,-1.64,.77,.63,.07,color);
   B(X,1.40,-1.64,.75,.46,.06,'#233e4e');
   B(X,1.45,-1.60,.64,.34,.025,surface('#8cc9ba','emissive'));
   B(X,1.98,-1.66,.84,.16,.12,color);
   B(X,1.20,-1.52,.87,.12,.34,color);
   cylinder(x+X-.23,1.32,z-1.45,.036,.036,.10,frame,6);
   sphere(x+X-.23,1.42,z-1.45,.065,.065,.065,'#cc6959',6,3);
   for(const dx of [.07,.23])cylinder(x+X+dx,1.32,z-1.44,.045,.045,.025,'#edc777',8);
  }
  for(const X of [-1.8,1.8])B(X,2.74,-1.45,.13,.045,.13,lamp);
 }

 function legacyStaffLounge(x,z,part,paving){
  if(part!=='track'){
  box(x,.03,z,3.76,.13,3.70,'#b9af9a');
  box(x,.16,z-1.50,3.28,2.11,.20,'#d1c2a3');
  for(const side of [-1,1]){
   box(x+side*1.53,.16,z,.22,2.11,3.12,'#91af99');
   box(x+side*1.12,.16,z+1.49,.79,2.11,.22,'#d1c2a3');
   box(x+side*1.09,.84,z+1.62,.49,.63,.09,'#628891');
   box(x+side*1.09,1.12,z+1.68,.50,.06,.05,'#d8e8dc');
  }
  box(x,1.86,z+1.51,1.55,.40,.24,'#3f6956');
  }
  if(part!=='station'){
  roof(x,2.18,z,3.72,3.47,.62,'#426d5a');
  box(x,1.88,z+1.69,1.15,.18,.10,'#f0d897');
  }
   }
  return {staff_lounge:{build:({x,z,part})=>staffLounge(x,z,part)},
  staff_recreation_addon:{build:({x,z})=>recreationAddon(x,z)},
  staff_lounge_legacy:{build:({x,z,part,paving})=>legacyStaffLounge(x,z,part,paving)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStaffLoungeModel;

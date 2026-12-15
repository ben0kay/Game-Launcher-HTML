'use strict';
const ParkFacilityModels=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('./library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('./library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('./library/architecture/shells.js');
 const fixtures=typeof ParkModelFixtures!=='undefined'?ParkModelFixtures:require('./library/architecture/fixtures.js');
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('./library/vegetation.js');
 const railings=typeof ParkModelRailings!=='undefined'?ParkModelRailings:require('./library/railings.js');
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('./library/furniture.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('./library/signage.js');
 // Authored dimensions in world units, independent of the building footprint.
 const wcStyles={
  universal:{scale:1,radius:.024,color:'#325d6b'}
 };
 function create(geo,ParkModel){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
 // Accessible universal restroom: recessed front forecourt with two waiting
 // columns. Shell and roof share the same geometry in preview and construction.
 // Four-sided raised wayfinding sign. Geometry stays inside the footprint,
 // above the roof and clear of the public waiting area.
 function restroomSign(x,z){signage.restroomPylon(geo,x,z,{navy:'#19485f',white:'#fff9e7',gold:'#edc777'})}
 function restroom(x,z,part){
  const cream='#e9e3d4',teal='#407c87',dark='#325d6b',tile='#c7d9d6',gold='#e9c78c';
  if(part!=='track'){
   box(x,.025,z,3.78,.10,3.78,'#bcb9a5');
   box(x,.13,z,3.56,.06,3.56,tile);
   box(x,.19,z-1.62,3.48,2.42,.20,cream);
   for(const side of [-1,1]){
    box(x+side*1.64,.19,z-.43,.20,2.42,2.58,cream);
    box(x+side*1.02,.19,z+.76,1.24,2.42,.20,cream);
    box(x+side*1.02,.19,z+.88,1.23,.58,.06,teal);
    box(x+side*1.08,1.78,z+.88,.63,.42,.055,'#8db9bd');
    for(let i=0;i<3;i++){
     box(x+side*.95,.25,z+1.77-i*.38,.67,.035,.29,'#e6eee4');
    }
   }
   doors.glazed(geo,'publicRecessed',[[x,z+.69],[x,z+.58]],['#344e68','#547f85']);
   box(x,2.27,z+.76,3.48,.34,.20,dark);
  }
  if(part!=='station'){
   shells.eavedGable(geo,x,z-.37,[2.61,3.72,.19,2.83,teal],[2.80,3.75,2.85,.38,dark]);
   box(x,2.16,z+1.08,1.42,.12,.66,teal);
   box(x,2.35,z+.91,1.26,.48,.11,'#f3f5e8');
   signage.wcLetters(geo,x,2.47,z+.98,wcStyles.universal);
   for(const side of [-1,1])box(x+side*.83,2.34,z+.90,.09,.42,.09,gold);
   restroomSign(x,z-.35);
  }
 }
 // Simple single-user cubicle. The front door is aligned with the shared
 // center frontage; no external queue is authored for the one-tile site.
 function outhouse(x,z){
  const wood=surface('#987451','wood'),trim=surface('#6b5037','wood'),roofColor=surface('#56634b','paintedMetal');
  box(x,.025,z,1.88,.12,1.88,'#a99e88');
  box(x,.145,z-.10,1.46,2.10,1.48,wood);
  for(const side of [-1,1]){
   box(x+side*.69,.145,z-.10,.10,2.10,1.48,trim);
   for(let i=0;i<5;i++)box(x+side*.741,.19,z-.66+i*.28,.025,1.99,.025,'#70563d');
  }
  for(let i=0;i<5;i++)box(x-.57+i*.285,.19,z-.85,.025,1.99,.025,'#70563d');
  doors.glazed(geo,'outhouseTimber',[[x,z+.66],[x,z+.706]],[trim,surface('#b28b63','wood')]);
  for(let i=1;i<4;i++)box(x-.43+i*.215,.21,z+.732,.015,1.77,.012,'#806143');
  box(x+.31,1.04,z+.745,.10,.045,.08,'#d3b57b');
  box(x,1.68,z+.741,.49,.24,.035,'#e9dfc4');
  signage.restroomPictograms(geo,x,1.681,z+.766,0,1,{offset:0,scale:.20,spacing:.60,color:'#4c513e',divider:'#92794d'});
  shells.eavedGable(geo,x,z-.08,[2.245,1.70,.10,1.71,trim],[2.345,1.84,1.80,.375,roofColor]);
 }
 // Premium washroom: two mirrored pavilions and a recessed shared entrance.
 function premiumRestroom(x,z){
  const stone=surface('#e5e3db','concrete'),base=surface('#b7c5c3','concrete'),navy=surface('#294b61','paintedMetal'),glass=surface('#78aab4','glass'),wood=surface('#ac895c','wood');
  const roofMetal=surface('#365c70','paintedMetal'),gold=surface('#d9bf88','polishedMetal'),light=surface('#f4e6b5','emissive');
  box(x,.025,z,11.82,.105,9.80,'#b9c4c3');
  box(x,.13,z,11.58,.06,9.56,'#dbe2df');
  // Taller lobby spine, set back .85 wu from the wings. Existing shared door.
  shells.solidWall(geo,x,z-1.35,[.19,2.62,4.85,6.90,stone],[.19,2.64,.42,6.94,base]);
  doors.glazed(geo,'premiumEntry',[[x,z+2.12],[x,z+2.19],[x,z+2.20]],[navy,'#385464','#93b9c0']);
  shells.eavedGable(geo,x,z-1.35,[5.04,2.84,.18,7.12,navy],[5.22,2.84,7.12,1.03,roofMetal]);
  signage.framedPanel(geo,x,[3.04,z+2.14,1.78,1.70,.12,navy],[3.14,z+2.208,1.58,1.48,.035,'#416d7b']);
  signage.restroomPictograms(geo,x,3.22,z+2.23,0,1,{offset:0,scale:1.10,spacing:.42,color:'#fff6dc',divider:'#d9bf88'});
  for(const side of [-1,1]){
   const X=x+side*3.55,front=z+2.95;
   shells.solidWall(geo,X,z-.925,[.19,4.50,4.25,7.75,stone],[.19,4.52,.42,7.75,base]);
   shells.eavedGable(geo,X,z-.925,[4.44,4.72,.18,7.92,navy],[4.62,4.72,7.92,1.03,roofMetal]);
   for(const offset of [-1.88,1.88])box(X+offset,.61,front+.065,.18,3.73,.13,base);
   for(const offset of [-1.43,1.43])windowArt.framed(geo,'premiumPrivacyFront',[[X+offset,front+.03],[X+offset,front+.09]],[navy,glass]);
   for(let i=0;i<3;i++){
    const Z=z-3.55+i*2.0;
    windowArt.framed(geo,'premiumPrivacySide',[[x+side*5.83,Z],[x+side*5.89,Z]],[navy,glass]);
   }
   // Prominent individual vertical pictogram panels, above each canopy.
   signage.framedPanel(geo,X,[3.10,front+.18,1.68,2.02,.18,navy],[3.20,front+.286,1.48,1.82,.032,'#355d72']);
   signage.restroomPictograms(geo,X,3.23,front+.31,0,1,{kind:side<0?'male':'female',offset:0,scale:1.52,color:'#fff6dc'});
   box(X,3.10,front+.286,1.48,.065,.04,gold);
   // Independent covered seating; no roof spanning the central approach.
   shells.flatRoof(geo,X,z+3.78,[2.80,4.30,.18,2.10,navy],[2.98,4.42,.10,2.18,stone]);
   for(const offset of [-1.88,1.88])box(X+offset,.19,z+4.65,.18,2.61,.18,navy);
   box(X,2.745,z+3.70,.92,.045,.16,light);
   furniture.blockBench(geo,X,z+4.14,{base:[.19,2.24,.46,.50],seat:[.65,2.15,.08,.45],baseColor:base,seatColor:wood});
  }
  for(const side of [-1,1])for(let i=0;i<6;i++)box(x+side*.95,.19,z+4.77-i*.38,.66,.016,.15,'#bdcecd');
 }
 // A wide corporate office, kept within its 10 x 6 world-unit footprint.
 function recruitmentOffice(x,z,part){
  const stone='#e4d8c2',navy='#294961',glass='#699eb0',trim='#9cb8bd',gold='#dcb86a';
  if(part==='site'){
   box(x,.035,z,9.78,.10,5.78,'#bcb19a');
   for(const X of [-4.65,4.65])for(const Z of [-2.65,2.65]){
    box(x+X,.14,z+Z,.22,.15,.22,'#8d8170');
    rod([x+X,.29,z+Z],[x+X,3.5,z+Z],.055,'#c18b45',5);
   }
   for(const Z of [-2.65,2.65])rod([x-4.65,3.1,z+Z],[x+4.65,3.1,z+Z],.05,'#c18b45',5);
   return;
  }
  const delays=part==='track'?[]:null;
  const mark=(start,delay)=>{if(delays)for(let i=start;i<vertexCount();i++)delays.push(delay)};
  if(part!=='track'){
   box(x,.025,z,9.78,.13,5.78,'#c1b6a5');box(x,.155,z+.14,9.40,.055,5.45,'#d9d0bf');
   // Recessed central lobby with two symmetrical stone office wings.
   for(const side of [-1,1]){
    const X=x+side*2.88;
    shells.solidWall(geo,X,z-.42,[.21,3.34,3.01,3.98,stone],[.21,3.42,.35,4.02,'#a8a8a0']);
    for(let i=0;i<3;i++){
     const xx=X+(i-1)*1.02;
     windowArt.framed(geo,'corporateNarrow',[[xx,z+1.59],[xx,z+1.65],[xx,z+1.69],[xx,z+1.69]],[navy,glass,trim,trim]);
    }
    for(const Z of [-1.35,.10]){
     windowArt.framed(geo,'corporateSide',[[x+side*4.57,z+Z],[x+side*4.62,z+Z]],[navy,glass]);
    }
    box(X,2.71,z+1.62,3.36,.11,.12,trim);
    box(x+side*1.22,.21,z+1.45,.18,3.02,.28,navy);
   }
   box(x,.21,z-2.30,2.30,3.01,.24,stone);
   // Entrance is visually open, with glass sidelights and double-door frame.
   for(const side of [-1,1]){
    box(x+side*.92,.21,z+1.28,.40,2.39,.10,glass);
    box(x+side*.72,.21,z+1.34,.10,2.42,.15,navy);
    box(x+side*1.13,.21,z+1.34,.11,2.42,.15,navy);
   }
   box(x,2.60,z+1.30,2.36,.62,.19,navy);
   box(x,.21,z+1.98,2.35,.06,1.38,'#e9dfcd');
   for(const X of [-1,1])box(x+X,.27,z+2.54,.13,2.33,.13,navy);
  }
  if(part!=='station'){
   let start=vertexCount();
   // Stepped flat roof, inset mechanical detail, and broad floating entrance canopy.
   for(const side of [-1,1]){
    const X=x+side*2.88;
    shells.flatRoof(geo,X,z-.42,[3.22,3.60,.18,4.22,navy],[3.40,3.34,.11,3.98,'#b7c5c8']);
    for(const Z of [-2.35,1.51])box(X,3.51,z+Z,3.34,.17,.12,navy);
    for(const xx of [-1.61,1.61])box(X+xx,3.51,z-.42,.12,.17,3.98,navy);
   }
   box(x,3.22,z-.45,2.56,.46,4.10,navy);
   box(x,3.68,z-.45,2.70,.12,4.18,trim);
   box(x,3.80,z-.45,1.72,.22,1.40,'#a0aeb1');
   shells.flatRoof(geo,x,z+2.04,[2.65,2.78,.17,1.70,navy],[2.82,2.78,.07,1.70,gold]);
   box(x,2.62,z+2.91,2.56,.18,.09,'#f3e6bb');
   mark(start,.10);
   start=vertexCount();
   // Legible geometric lettering on a dark corporate fascia.
   signage.framedPanel(geo,x,[3.00,z+1.74,5.62,.64,.18,navy],[3.05,z+1.84,5.44,.50,.055,'#355b73']);
   const glyph={R:[[0,0],[0,1],[.66,1],[.8,.8],[.66,.55],[0,.55],null,[.4,.55],[.85,0]],E:[[.8,1],[0,1],[0,0],[.8,0],null,[0,.52],[.65,.52]],C:[[.8,1],[.15,1],[0,.8],[0,.2],[.15,0],[.8,0]],U:[[0,1],[0,.15],[.16,0],[.65,0],[.8,.15],[.8,1]],I:[[.1,1],[.7,1],null,[.4,1],[.4,0],null,[.1,0],[.7,0]],T:[[0,1],[.8,1],null,[.4,1],[.4,0]],M:[[0,0],[0,1],[.4,.5],[.8,1],[.8,0]],N:[[0,0],[0,1],[.8,0],[.8,1]]};
   const word='RECRUITMENT CENTRE';
   signage.strokePaths(geo,word,glyph,(i,v)=>[x+(i-(word.length-1)/2)*.296+(v[0]-.4)*.27,3.12+v[1]*.32,z+1.88],.017,'#fff2d3',5);
   // Low planters, accent lighting and a small flag at each corner.
   for(const side of [-1,1]){
    const X=x+side*3.25;
    vegetation.rectangularPlanter(geo,X,z+2.40,[.21,2.45,.25,.77,'#8b9c9f'],[.46,2.23,.045,.58,'#627f50']);
    vegetation.foliageRow(geo,X,z+2.40,[-.78,0,.78],{y:.66,rx:.28,ry:.26,rz:.25,color:'#6ea25e',n:8,m:5});
    rod([x+side*4.47,.21,z+2.40],[x+side*4.47,3.85,z+2.40],.036,'#a3b9c0',6);
    const px=x+side*4.47;
    quad([px,3.75,z+2.40],[px-side*.67,3.67,z+2.40],[px-side*.67,3.22,z+2.40],[px,3.30,z+2.40],navy);
    quad([px,3.30,z+2.40],[px-side*.67,3.22,z+2.40],[px-side*.67,3.12,z+2.40],[px,3.20,z+2.40],gold);
   }
   mark(start,1.48);
  }
  return delays;
 }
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
 // Research Centre: 12 x 8 world units. Front is +Z before the shared rotation.
 // Visual shell and equipment are independent of future scientist/job simulation.
 function researchCentre(x,z,part){
  const stone='#e4e9e6',navy='#315467',teal='#399c9f',glass=surface('#75b8ce','glass'),metal=surface('#9eafb3','paintedMetal');
  if(part==='site'){box(x,.03,z,11.76,.10,7.76,'#bcb19a');return}
  if(part!=='track'){
   box(x,.03,z,11.76,.14,7.76,'#b8c1bd');
   box(x,.17,z+.15,11.40,.07,7.30,'#dce2dc');
   for(const side of [-1,1]){
    const X=x+side*3.50;
    shells.solidWall(geo,X,z-.45,[.24,4.28,3.36,5.50,stone],[.24,4.36,.40,5.56,navy]);
    // Recessed-looking lab window bands and vertical mullions.
    for(const dx of [-1.36,0,1.36]){
     windowArt.framed(geo,'laboratoryTall',[[X+dx,z+2.32],[X+dx,z+2.39],[X+dx,z+2.43]],[navy,glass,metal]);
    }
    for(const dz of [-2.05,-.30,1.45]){
     windowArt.framed(geo,'laboratorySide',[[x+side*5.66,z+dz],[x+side*5.71,z+dz]],[navy,glass]);
    }
    box(X,3.13,z+2.36,4.18,.17,.12,teal);
   }
   box(x,.24,z-1.66,2.72,3.94,3.04,stone);
   // Raised glass lobby with doors aligned to the centre of the forecourt.
   box(x,.24,z+.72,2.72,3.94,1.82,navy);
   box(x,2.82,z+1.66,2.42,1.16,.09,glass);
   for(const side of [-1,1]){
    box(x+side*.65,.24,z+1.67,1.18,2.44,.11,glass);
    box(x+side*1.29,.24,z+1.77,.14,2.53,.17,navy);
    box(x+side*.12,1.25,z+1.76,.06,.31,.10,'#e3c67f');
   }
   box(x,.24,z+2.70,2.74,.055,2.02,'#eef0e7');
   box(x,2.73,z+2.50,3.42,.17,1.95,navy);
   for(const side of [-1,1])box(x+side*1.51,.24,z+3.28,.15,2.49,.15,metal);
  }
  if(part!=='station'){
   for(const side of [-1,1]){
    const X=x+side*3.50;
    shells.flatRoof(geo,X,z-.45,[3.60,4.48,.20,5.68,navy],[3.80,4.17,.12,5.36,'#c7d3d1']);
    for(const Z of [-3.05,2.15])box(X,3.92,z+Z,4.17,.17,.13,teal);
    box(X,3.92,z-1.60,1.50,.47,1.12,metal);
    for(let i=0;i<4;i++)box(X-.51+i*.34,4.39,z-1.60,.13,.045,.81,navy);
    box(X,3.92,z+.55,2.65,.18,1.56,navy);
    for(const dx of [-.66,.66])box(X+dx,4.10,z+.55,1.20,.10,1.38,glass);
   }
   shells.flatRoof(geo,x,z-.46,[4.18,2.96,.22,4.91,navy],[4.40,2.68,.11,4.64,teal]);
   // Low domed scientific observation housing and a slim vent.
   cylinder(x,4.51,z-.88,.91,.91,.18,metal,16);
   sphere(x,4.69,z-.88,.84,.79,.84,glass,16,8);
   cylinder(x+1.02,4.51,z-2.12,.14,.14,.67,metal,10);
   // High-contrast flask emblem on front fascia, built from shared primitives.
   box(x,3.30,z+1.80,1.66,.84,.13,teal);
   const P=(u,v)=>[x+u,3.41+v,z+1.88];
   const white='#f4fff4';
   for(const [a,b] of [[[-.16,.60],[.16,.60]],[[-.10,.60],[-.10,.35]],[[-.10,.35],[-.32,.04]],[[-.32,.04],[.32,.04]],[[.32,.04],[.10,.35]],[[.10,.35],[.10,.60]]])rod(P(...a),P(...b),.032,white,5);
   quad(P(-.22,.16),P(.22,.16),P(.30,.055),P(-.30,.055),'#ace9bb');
   for(const side of [-1,1]){
    vegetation.rectangularPlanter(geo,x+side*3.58,z+3.26,[.24,2.46,.26,.60,navy],[.50,2.24,.07,.44,'#567c63']);
    vegetation.foliageRow(geo,x+side*3.58,z+3.26,[-.73,0,.73],{y:.65,rx:.25,ry:.22,rz:.20,color:'#6da35e',n:8,m:5});
   }
  }
 }

 // Staff welfare shells: no visitor service, seating reservation or need relief
 // until OPS-02 registers the staff welfare activity. Shared generic assembly.
 function welfareSign(x,y,z,label,pixel){signage.welfareText(geo,x,y,z,label,pixel)}
 function staffWelfareShell(x,z,{w,d,wallHeight,accent,label,windows}){
  const dark='#354d55',cream='#dedbd0',glass=surface('#82aeb5','glass'),metal=surface('#a2b0ad','paintedMetal');
  const front=d/2-.95,depth=d-.95;
  box(x,.025,z,w-.22,.12,d-.22,'#b5b5a9');
  shells.solidWall(geo,x,z-.40,[.145,w-.56,wallHeight,depth-.20,cream],[.145,w-.48,.35,depth-.12,accent]);
  // Recessed-looking central door, framed and marked for employees.
  doors.glazed(geo,'staffGlazed',[[x,z+front],[x,z+front+.08],[x,z+front+.125],[x+.39,z+front+.13]],[dark,glass,metal,'#d9bd80']);
  box(x+ .81,1.25,z+front+.08,.13,.23,.08,dark);
  box(x+.81,1.39,z+front+.13,.07,.055,.025,'#a0d99a');
  for(const side of [-1,1]){
   if(windows){
    for(const offset of [1.70,2.80]){
     windowArt.framed(geo,'staffOffice',[[x+side*offset,z+front],[x+side*offset,z+front+.07],[x+side*offset,z+front+.11]],[dark,glass,metal]);
    }
   }else{
    windowArt.framed(geo,'staffPrivacy',[[x+side*1.25,z+front],[x+side*1.25,z+front+.065]],[dark,'#96b7b6']);
   }
   box(x+side*.88,.145,z+front+.54,.10,2.16,.10,dark);
  }
  const roofY=.145+wallHeight;
  shells.flatRoof(geo,x,z-.40,[roofY,w-.28,.18,depth+.08,dark],[roofY+.18,w-.48,.10,depth-.18,accent]);
  shells.flatRoof(geo,x,z+front+.40,[2.31,2.08,.14,.91,dark],[2.45,2.08,.06,.91,accent]);
  box(x,2.53,z+front+.09,w-.80,.42,.12,dark);
  welfareSign(x,2.60,z+front+.16,label,label.length>8?.065:.070);
 }
 function staffTrainingCentre(x,z){
  // Shared staff frontage with a blue-and-gold classroom wing and roof monitor.
  staffWelfareShell(x,z,{w:10,d:8,wallHeight:3.35,accent:'#577d9d',label:'STAFF ACADEMY',windows:true});
  const B=(X,Y,Z,w,h,d,c)=>box(x+X,Y,z+Z,w,h,d,c);
  const frame='#354d55',glass=surface('#91becb','glass'),gold='#c8ac73';
  for(const side of [-1,1]){
   for(const Z of [-2.5,-.9,.7]){
    windowArt.framed(geo,'academySide',[[x+(side*4.75),z+(Z)],[x+(side*4.81),z+(Z)],[x+(side*4.84),z+(Z)]],[frame,glass,gold]);
   }
   windowArt.framed(geo,'academyFront',[[x+(side*3.75),z+(3.07)],[x+(side*3.75),z+(3.13)]],[frame,glass]);
   B(side*3.75,.145,3.52,1.32,.27,.54,'#73867e');
   B(side*3.75,.415,3.52,1.14,.19,.42,'#78965c');
  }
  B(0,3.775,-.65,3.6,.18,1.9,frame);
  B(0,3.955,-.65,3.38,.10,1.72,glass);
  B(0,2.97,3.16,1.25,.38,.12,'#577d9d');
  for(const side of [-1,1])B(side*.24,3.04,3.23,.43,.18,.035,'#f5ead4');
  B(0,3.025,3.255,.045,.22,.025,gold);
 }
 function staffCanteen(x,z){
  staffWelfareShell(x,z,{w:8,d:6,wallHeight:2.85,accent:'#648d76',label:'STAFF CANTEEN',windows:true});
  // Rooftop kitchen extractor and subdued staff colour scheme.
  box(x-2.24,3.275,z-1.12,1.26,.35,.87,'#a2b0ad');
  for(const u of [-.39,-.13,.13,.39])box(x-2.24+u,3.625,z-1.12,.09,.095,.62,'#354d55');
  for(const side of [-1,1]){
   box(x+side*2.78,.145,z+2.49,1.18,.25,.51,'#73867e');
   box(x+side*2.78,.395,z+2.49,1.02,.18,.40,'#78965c');
  }
 }
 function staffRestroom(x,z){
  staffWelfareShell(x,z,{w:4,d:4,wallHeight:2.55,accent:'#528590',label:'STAFF WC',windows:false});
  box(x+.85,2.975,z-.87,.65,.205,.61,'#9bafb0');
 }
 // OPS-04E visual shell. Front is +Z; no worker jobs or service reservations.
 function maintenanceDepot(x,z){
  const B=(X,Y,Z,w,h,d,c)=>box(x+X,Y,z+Z,w,h,d,c);
  const steel=surface('#819197','paintedMetal'),dark=surface('#37454a','paintedMetal'),
   roofMetal=surface('#526269','paintedMetal'),cream='#d9d6c9',amber='#e8b944',
   glass=surface('#79a7b3','glass'),lamp=surface('#ffe0a2','emissive'),concrete='#a4aaa7';
  // Concrete workshop apron, two service bays and distinct pedestrian entrance.
  B(0,.02,0,11.76,.13,7.76,concrete);
  B(0,.15,2.71,11.46,.04,2.20,'#b9bfbb');
  B(-1.80,.19,-.68,7.52,3.30,5.04,cream);
  B(3.83,.19,-.68,3.40,2.88,5.04,'#a0a8a3');
  B(-1.80,.19,1.88,7.55,.34,.12,dark);
  B(3.83,.19,1.88,3.42,.34,.12,dark);
  // Tall framed ribbed garage shutters, each with overhead safety stripe.
  for(const X of [-3.65,.05]){
   doors.shutter(geo,x+X,z+1.89,z+2.01,z+2.075,{frame:[.19,3.32,2.78,.19,dark],panel:[.25,3.05,2.60,.10,steel],rib:[.37,.24,3.03,.035,.028,'#52636a'],count:10});
   B(X,.31,2.075,3.05,.10,.035,dark);
   B(X,2.82,2.075,3.32,.20,.14,amber);
   for(let i=0;i<6;i++)B(X-1.37+i*.55,2.83,2.16,.25,.17,.025,dark);
   for(const off of [-1.55,1.55]){
    B(X+off,.19,2.16,.105,.80,.105,amber);
    B(X+off,.67,2.16,.112,.12,.112,dark);
   }
   B(X,3.10,2.10,.50,.12,.18,lamp);
   B(X-1.45,.191,2.95,.075,.016,1.25,amber);
   B(X+1.45,.191,2.95,.075,.016,1.25,amber);
  }
  // Office door faces the same public frontage and has its own clear approach.
  doors.glazed(geo,'workshopGlazed',[[x+(3.20),z+(1.89)],[x+(3.20),z+(2.00)],[x+(3.20),z+(2.05)],[x+(3.61),z+(2.06)]],[dark,glass,dark,amber]);
  windowArt.framed(geo,'workshopFront',[[x+(4.73),z+(1.89)],[x+(4.73),z+(1.99)],[x+(4.73),z+(2.04)]],[dark,glass,dark]);
  shells.flatRoof(geo,x+(3.76),z+(2.26),[2.72,3.48,.15,.88,dark],[2.87,3.48,.09,.88,amber]);
  // Side windows, corrugated cladding, low-pitched roof and vents.
  for(const side of [-1,1]){
   const X=side<0?-5.57:5.55;
   for(const Z of [-2.25,-.85,.55]){
    windowArt.framed(geo,'workshopSide',[[x+(X),z+(Z)],[x+(X+side*.075),z+(Z)],[x+(X+side*.095),z+(Z)]],[dark,glass,steel]);
   }
  }
  shells.eavedGable(geo,x+(-1.80),z+(-.68),[3.49,7.78,.17,5.28,dark],[3.66,7.76,5.24,.78,roofMetal]);
  shells.flatRoof(geo,x+(3.83),z+(-.68),[3.07,3.56,.18,5.28,dark],[3.25,3.32,.12,5.00,roofMetal]);
  B(-1.80,4.43,-1.50,.64,.27,.85,steel); // measured top = 4.70 wu
  for(const X of [3.20,4.40]){
   B(X,3.37,-1.85,.92,.38,.76,steel);
   for(let i=0;i<3;i++)B(X-.27+i*.27,3.75,-1.85,.09,.05,.55,dark);
  }
  // Front fascia and readable mesh lettering use the existing facility sign.
  B(-1.80,3.03,2.01,5.85,.43,.16,dark);
  welfareSign(x-1.80,3.10,z+2.10,'MAINTENANCE DEPOT',.074);
  // Fixed workshop props, placed to the side of the apron, not across access.
  B(5.14,.19,2.62,.87,.64,.64,dark);
  B(5.14,.83,2.62,.92,.10,.67,amber);
  for(let i=0;i<3;i++)B(5.14,.34+i*.15,2.96,.66,.045,.05,steel);
  B(-5.13,.19,2.72,.58,.67,.65,steel);
  B(-5.13,.86,2.72,.62,.09,.69,dark);
 }
 // Recycling Centre: one static 16 x 28 wu compound, facing +Z.
 // Keep the central drive and front corners clear for later staff delivery.
 function recyclingCentre(x,z){
  const steel=surface('#a9b9b5','paintedMetal'),dark=surface('#334952','paintedMetal'),
   green=surface('#387b66','paintedMetal'),light=surface('#e5e9dc','paintedMetal'),
   roofMetal=surface('#607d78','paintedMetal'),glass=surface('#709eae','glass'),
   concrete=surface('#b3b5ae','concrete'),asphalt=surface('#7e8889','concrete'),
   yellow='#e8c36b',white='#eeeada',rubber='#29323a';
  const B=(X,Y,Z,w,h,d,c)=>box(x+X,Y,z+Z,w,h,d,c);
  const bevel=(X,Y,Z,w,h,d,c,r=.08)=>geo.beveledBox(x+X,Y,z+Z,w,h,d,c,r);
  const P=(X,Y,Z)=>[x+X,Y,z+Z];
  const line=(a,b,r,c)=>rod(P(...a),P(...b),r,c,5);
  // Concrete slab, inset asphalt driveway and deliberately unroofed apron.
  B(0,.025,0,15.76,.14,27.76,concrete);
  B(.25,.165,5.2,14.7,.035,16.9,asphalt);
  for(const Z of [-.1,4.2,8.5,12.8])B(.4,.202,Z,.08,.012,1.8,yellow);
  for(const X of [-6.4,-2.3])B(X,.203,6.7,.08,.013,9.0,white);
  B(-4.35,.203,2.22,4.15,.013,.08,white);
  // Main sorting hall occupies the rear-left part, not the entire site.
  B(-2.65,.165,-7.2,9.7,.16,10.9,concrete);
  shells.solidWall(geo,x+(-2.65),z+(-7.2),[.325,9.30,3.94,10.3,light],[.325,9.38,.48,10.38,green]);
  shells.eavedGable(geo,x+(-2.65),z+(-7.2),[4.265,9.70,.18,10.7,dark],[4.445,9.70,10.7,.955,roofMetal]);
  // Front loading shutter, staff entrance and windows.
  doors.shutter(geo,x-3.65,z-1.98,z-1.87,z-1.815,{frame:[.325,3.7,3.15,.16,dark],panel:[.40,3.40,2.95,.085,steel],rib:[.52,.27,3.37,.045,.025,dark],count:10});
  B(-3.65,3.40,-1.79,3.74,.16,.19,yellow);
  doors.glazed(geo,'industrialGlazed',[[x+(.65),z+(-1.98)],[x+(.65),z+(-1.875)],[x+(.65),z+(-1.83)],[x+(.98),z+(-1.81)]],[dark,glass,dark,yellow]);
  windowArt.framed(geo,'industrialFront',[[x+(-.97),z+(-1.98)],[x+(-.97),z+(-1.90)],[x+(-.97),z+(-1.86)]],[dark,glass,steel]);
  for(const Z of [-10.2,-7.2,-4.2]){
   windowArt.framed(geo,'industrialSide',[[x+(-7.34),z+(Z)],[x+(-7.43),z+(Z)],[x+(-7.47),z+(Z)]],[dark,glass,steel]);
  }
  // Shallow loading canopy, striped bollards and fascia.
  shells.flatRoof(geo,x+(-2.65),z+(-.95),[3.80,9.35,.16,2.30,green],[3.96,9.35,.08,2.30,light]);
  for(const X of [-7.08,1.78])B(X,.325,-.02,.16,3.48,.16,dark);
  for(const X of [-5.57,-1.75]){
   B(X,.325,-.82,.17,.95,.17,yellow);
   B(X,.64,-.82,.18,.15,.18,dark);
  }
  B(-2.65,3.66,-1.78,4.8,.47,.16,dark);
  welfareSign(x-2.65,3.73,z-1.68,'ECO',.068);
  // Three arrow emblem, made from simple faces (no textures).
  function recycleMark(X,Y,Z,r){
   for(let i=0;i<3;i++){
    const a=Math.PI/2+i*2*Math.PI/3,ux=Math.cos(a),uy=Math.sin(a),vx=-uy,vy=ux;
    const p=(u,v)=>P(X+r*(ux*u+vx*v),Y+r*(uy*u+vy*v),Z);
    quad(p(.43,-.58),p(.67,-.58),p(.67,.16),p(.43,.16),white);
    tri(p(.24,.10),p(.86,.10),p(.55,.52),white);
   }
  }
  recycleMark(-4.52,3.90,-1.68,.25);
  recycleMark(-.79,3.90,-1.68,.25);
  // Separate open-top tapered skips; the interiors remain visible.
  function skip(X,Z,c,contents){
   const y=.20,w=3.55,d=3.18,h=1.65,t=.13,bw=w-.72,bd=d-.70;
   const ring=(W,D,Y)=>[P(X-W/2,Y,Z-D/2),P(X+W/2,Y,Z-D/2),P(X+W/2,Y,Z+D/2),P(X-W/2,Y,Z+D/2)];
   const bottom=ring(bw,bd,y+.12),top=ring(w,d,y+h),
    innerBottom=ring(bw-2*t,bd-2*t,y+.23),innerTop=ring(w-2*t,d-2*t,y+h);
   B(X,y,Z,bw,.15,bd,dark);
   for(let i=0;i<4;i++){
    const n=(i+1)%4;
    quad(bottom[i],top[i],top[n],bottom[n],c);
    quad(top[i],innerTop[i],innerTop[n],top[n],steel);
    quad(innerBottom[n],innerTop[n],innerTop[i],innerBottom[i],dark);
   }
   quad(innerBottom[0],innerBottom[3],innerBottom[2],innerBottom[1],dark);
   for(const dx of [-1.05,0,1.05])B(X+dx,y+.33,Z+d/2-.22,.12,1.10,.12,c);
   B(X,y+.12,Z-1.05,bw+.14,.16,.15,dark);
   B(X,y+.12,Z+1.05,bw+.14,.16,.15,dark);
   if(contents)for(const [dx,dz,W,H,D,col] of contents)
    bevel(X+dx,y+.24,Z+dz,W,H,D,col,.04);
   B(X,y+1.02,Z+d/2-.10,1.06,.39,.045,dark);
   recycleMark(X,y+1.20,Z+d/2-.07,.16);
  }
  for(const Z of [-9.6,-5.4,-1.2]){
   B(5.35,.169,Z,4.0,.023,3.8,asphalt);
   B(3.32,.204,Z,.08,.014,3.8,yellow);
   B(7.38,.204,Z,.08,.014,3.8,yellow);
  }
  skip(5.35,-9.6,green,[[-.58,-.22,.85,.57,.67,'#bd986b'],[.45,.23,.76,.49,.70,'#d2b18a']]);
  skip(5.35,-5.4,surface('#527a9b','paintedMetal'),[[.5,-.31,.7,.56,.82,'#a4b0b0'],[-.57,.27,.78,.37,.65,'#d0d5ce']]);
  skip(5.35,-1.2,surface('#b28b47','paintedMetal'),null);
  // Parked disposal truck, facing the front gate (+Z), all fixed geometry.
  const tx=-4.35,tz=6.65;
  const T=(X,Y,Z,w,h,d,c)=>B(tx+X,Y,tz+Z,w,h,d,c);
  const TV=(X,Y,Z,w,h,d,c,r=.10)=>bevel(tx+X,Y,tz+Z,w,h,d,c,r);
  T(0,.68,0,2.70,.40,7.32,dark);
  TV(0,1.08,2.42,2.78,2.08,2.30,light,.13);
  TV(0,2.89,2.39,2.78,.25,2.20,green,.07);
  T(0,2.05,3.58,2.28,.83,.045,glass);
  T(0,2.05,3.612,.065,.83,.025,dark);
  T(0,1.20,3.59,1.72,.44,.07,dark);
  for(const X of [-.96,.96]){
   T(X,1.17,3.64,.40,.30,.09,white);
   T(X,1.03,3.66,.37,.11,.06,yellow);
  }
  for(const side of [-1,1]){
   T(side*1.398,2.05,2.54,.035,.82,1.24,glass);
   T(side*1.42,1.60,2.14,.04,.13,.39,dark);
   T(side*1.57,2.50,3.10,.22,.35,.25,dark);
   for(const Z of [-2.37,-.92,2.55]){
    line([tx+side*1.16,.72,tz+Z],[tx+side*1.54,.72,tz+Z],.49,rubber);
    line([tx+side*1.54,.72,tz+Z],[tx+side*1.59,.72,tz+Z],.25,steel);
   }
  }
  TV(0,1.08,-1.27,2.98,2.38,4.58,green,.18);
  T(0,3.35,-1.27,2.58,.14,3.94,light);
  T(0,1.19,-3.63,2.86,1.85,.28,dark);
  T(0,1.45,-3.80,2.55,.48,.14,steel);
  for(const X of [-1.09,1.09])T(X,1.11,-3.88,.34,.22,.08,'#d65c4e');
  for(const side of [-1,1]){
   T(side*1.505,1.49,-1.27,.035,.12,4.16,white);
   for(const Z of [-2.78,-1.6,-.4,.77])T(side*1.505,1.77,Z,.09,1.27,.08,dark);
  }
  // A few fixed pallets in the far corner, separated from the drive.
  for(const Z of [3.0,4.5]){
   B(6.06,.21,Z,1.48,.16,1.06,'#987856');
   for(const X of [5.56,6.05,6.56])B(X,.37,Z,.25,.12,1.06,'#bd9a6d');
  }
  bevel(6.06,.49,3.0,1.16,.73,.83,'#b69b73',.04);
  // Fencing is baked into this mesh. Leave the centre and outer front
  // access tiles unobstructed; these are not independent placeables.
  function fence(ax,az,bx,bz){
   railings.postAndRodRails(geo,x,z,ax,az,bx,bz,{spacing:2.3,post:[.18,.13,1.91,.13],postColor:dark,heights:[.57,1.66],radius:.045,railColor:steel,sides:5});
   railings.boxPickets(geo,ax,az,bx-ax,bz-az,{spacing:.62,y:.56,width:.045,height:1.10,depth:.045,color:steel,origin:[x,z]});
  }
  fence(-7.70,-13.68,7.70,-13.68);
  fence(-7.70,-13.68,-7.70,13.38);
  fence(7.70,-13.68,7.70,13.38);
  fence(-5.55,13.38,-2.70,13.38);
  fence(2.70,13.38,5.55,13.38);
  for(const X of [-2.70,2.70]){
   B(X,.18,13.38,.23,2.22,.23,green);
   B(X,2.40,13.38,.27,.10,.27,yellow);
   B(X,.18,12.62,.18,.88,.18,yellow);
  }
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
 function legacyRecruitment(x,z,part,paving){
  box(x,.025,z,3.72,.13,3.70,'#c4b59b');
  box(x,.155,z-1.52,3.28,2.22,.20,'#f2e3c9');
  for(const side of [-1,1]){
   box(x+1.54*side,.155,z,.20,2.22,3.17,'#a2c5d2');
   box(x+1.12*side,.155,z+1.50,.84,2.22,.22,'#f2e3c9');
  }
  box(x,1.82,z+1.51,1.62,.50,.23,'#274969');
  roof(x,2.30,z,3.75,3.45,.68,'#416b93');
  box(x,2.02,z+1.66,1.85,.25,.12,'#274969');
  for(const offset of [-.44,0,.44])box(x+offset,2.10,z+1.74,.23,.12,.06,'#f4cf75');
   }
 // Static control office; no live monitor textures or bespoke animation.
 function securityOfficeLegacy(x,z){
  const navy=surface('#293e5b','paintedMetal'),trim=surface('#e0dfd5','concrete'),base=surface('#a9b6bd','concrete');
  const glass=surface('#709caf','glass'),dark=surface('#1c2b3c','paintedMetal'),blue=surface('#456d9d','paintedMetal');
  box(x,.02,z,7.84,.12,5.84,base);
  box(x,.14,z,7.60,.065,5.60,'#d7d9d3');
  shells.solidWall(geo,x,z-.38,[.205,6.78,2.52,4.35,navy],[.205,6.86,.27,4.43,trim]);
  shells.flatRoof(geo,x,z-.38,[2.725,7.06,.18,4.61,trim],[2.905,6.82,.10,4.36,dark]);
  for(const side of [-1,1]){
   box(x+side*3.37,.205,z-.38,.18,2.50,4.40,trim);
   box(x+side*2.96,.49,z+1.81,.20,1.95,.12,trim);
   box(x+side*1.14,.49,z+1.81,.16,1.95,.12,trim);
   windowArt.framed(geo,'monitorLegacyFront',[[x+side*2.06,z+1.84],[x+side*2.06,z+1.89],[x+side*2.06,z+1.92]],[dark,glass,dark]);
   box(x+side*2.06,2.20,z+1.99,1.76,.16,.50,blue);
   for(const offset of [-.34,.34]){
    box(x+side*2.06+offset,.82,z+1.922,.41,.35,.025,'#405c70');
    box(x+side*2.06+offset,.92,z+1.938,.32,.18,.012,'#91bcc9');
   }
   windowArt.framed(geo,'monitorLegacySide',[[x+side*3.43,z-.55],[x+side*3.47,z-.55],[x+side*3.49,z-.55]],[dark,glass,trim]);
   box(x+side*.99,1.39,z+1.97,.15,.44,.12,dark);
   box(x+side*.99,1.47,z+2.04,.085,.27,.035,'#f6e3b4');
   box(x+side*2.49,.20,z+2.43,2.01,.28,.65,trim);
   for(const off of [-.61,0,.61])sphere(x+side*2.49+off,.51,z+2.43,.32,.28,.28,'#5d8d48',6,3);
  }
  box(x,.205,z+1.82,1.66,2.04,.12,dark);
  for(const side of [-1,1]){
   doors.leaf(geo,'legacyLobby',[[x+side*.40,z+1.89],[x+side*.13,z+1.95]],[glass,trim]);
  }
  box(x,2.28,z+2.02,2.40,.19,.64,blue);
  box(x,2.50,z+1.91,2.28,.77,.19,trim);
  box(x,2.56,z+2.025,2.04,.65,.05,navy);
  const P=(u,v)=>[x+u,2.89+v,z+2.064];
  tri(P(-.25,.22),P(-.20,-.07),P(0,-.23),'#e9c66a');
  tri(P(-.25,.22),P(0,-.23),P(.25,.22),'#e9c66a');
  tri(P(.25,.22),P(0,-.23),P(.20,-.07),'#e9c66a');
  box(x-.035,2.84,z+2.078,.22,.10,.025,'#344f74');
  box(x+.11,2.81,z+2.078,.055,.15,.025,'#344f74');
  fixtures.ventUnit(geo,x-1.57,z-.85,z-.335,{body:[3.005,1.48,.42,1.00,base],slat:[3.07,.065,1.15,.027,.028,dark],count:4});
  cylinder(x+1.78,3.005,z-.96,.27,.27,.13,trim,8);
  rod([x+1.78,3.13,z-.96],[x+1.78,3.92,z-.96],.037,dark,5);
  rod([x+1.39,3.60,z-.96],[x+2.17,3.60,z-.96],.028,dark,5);
  box(x+1.78,3.86,z-.96,.10,.07,.10,'#a9bcd1');
 }
 // Trauma Centre: static twin wards, glazed reception, and covered patient approach.
 function traumaCentre(x,z){
  const white=surface('#f1eee8','concrete'),stone=surface('#c0c9cb','concrete'),navy=surface('#2d4757','paintedMetal');
  const glass=surface('#75aeba','glass'),red=surface('#bc3545','paintedMetal'),teal=surface('#4a8791','paintedMetal');
  const B=(a,y,b,w,h,d,c)=>box(x+a,y,z+b,w,h,d,c);
  B(0,.02,0,19.8,.12,17.8,stone);
  B(0,.14,0,19.5,.06,17.5,'#e3e5e0');
  for(const side of [-1,1]){
   const cx=side*5.8;
   shells.solidWall(geo,x+(cx),z+(-2),[.20,7.2,3.9,12,white],[.20,7.3,.32,12.1,navy]);
   shells.flatRoof(geo,x+(cx),z+(-2),[4.10,7.45,.25,12.25,teal],[4.35,7.16,.12,11.95,stone]);
   B(cx,2.74,4.03,6.9,.20,.13,red);
   for(const off of [-2.35,0,2.35]){
    const a=cx+off;
    windowArt.framed(geo,'wardFront',[[x+(a),z+(4.035)],[x+(a),z+(4.115)],[x+(a),z+(4.151)],[x+(a),z+(4.151)],[x+(a),z+(4.2)]],[navy,glass,white,white,stone]);
   }
   for(const b of [-6.1,-3.4,-.7,2]){
    windowArt.framed(geo,'wardSide',[[x+(side*9.43),z+(b)],[x+(side*9.505),z+(b)],[x+(side*9.533),z+(b)]],[navy,glass,white]);
   }
   for(const b of [-5.6,0]){
    B(cx,4.47,b,2.4,.62,1.75,stone);
    B(cx,5.09,b,2.48,.12,1.83,navy);
    for(let n=0;n<5;n++)B(cx,4.55+n*.10,b+.89,2.05,.036,.045,navy);
   }
   B(cx,4.47,-7.91,7.1,.32,.16,white);
   B(side*9.29,4.47,-2,.16,.32,11.8,white);
   vegetation.rectangularPlanter(geo,x+side*6.8,z+6.65,[.20,3.9,.34,1.48,white],[.54,3.65,.05,1.25,'#526c4a']);
   vegetation.foliageRow(geo,x+side*6.8,z+6.65,[-1.2,0,1.2],{y:.75,rx:.43,ry:.29,rz:.40,color:'#6d9859',n:8,m:4});
   B(side*4.1,.20,7.75,.18,.72,.18,navy);
   B(side*4.1,.92,7.75,.19,.16,.19,'#f5e4b1');
  }
  B(0,.20,-.55,4.8,5.82,12.65,white);
  shells.flatRoof(geo,x+(0),z+(-.55),[6.02,5.05,.24,12.9,teal],[6.26,4.7,.14,12.55,stone]);
  B(0,.20,5.82,3.3,2.70,.16,navy);
  for(const side of [-1,1]){
   doors.leaf(geo,'wardLobby',[[x+(side*.77),z+(5.925)],[x+(side*.10),z+(5.982)]],[glass,white]);
   B(side*1.95,.20,5.89,.25,5.8,.24,teal);
   B(side*1.48,.20,7.55,.25,2.62,.25,white);
  }
  B(0,3.06,5.90,3.28,1.64,.10,navy);
  B(0,3.18,5.97,3.06,1.40,.06,glass);
  for(const a of [-.99,0,.99])B(a,3.18,6.01,.06,1.40,.025,white);
  B(0,2.82,7.14,4.65,.22,2.95,white);
  B(0,3.04,8.50,4.65,.32,.16,red);
  B(0,4.90,5.93,2.25,1.03,.10,navy);
  B(0,5.00,6.01,.27,.79,.055,white);
  B(0,5.26,6.01,.79,.27,.055,white);
  B(0,6.40,-2.5,2.4,.20,1.7,navy);
  B(0,.201,7.42,3.25,.025,2.75,'#c9d9dc');
  for(const side of [-1,1])B(side*2.3,.206,7.83,.10,.025,1.8,red);
  // Low painted pads at the authoritative future standby anchors.
  for(const a of ParkModel.items.trauma_centre.medicalFacility.standby){
   B(a.x,a.y+.003,a.z,.67,.012,.67,teal);
   B(a.x,a.y+.015,a.z,.10,.012,.40,white);
   B(a.x,a.y+.015,a.z,.40,.012,.10,white);
  }
 }
 // Expanded headquarters: tall central lobby and two lower monitoring wings.
 function securityOffice(x,z){
  const navy=surface('#293e5b','paintedMetal'),trim=surface('#e0dfd5','concrete'),stone=surface('#a9b6bd','concrete');
  const dark=surface('#182a3d','paintedMetal'),blue=surface('#4876aa','paintedMetal'),glass=surface('#769eaf','glass');
  const gold='#e9c66a',white='#e6edf0',light='#f9e2ac';
  const B=(a,y,b,w,h,d,c)=>box(x+a,y,z+b,w,h,d,c);
  const R=(a,b,r,c,n=5)=>rod([x+a[0],a[1],z+a[2]],[x+b[0],b[1],z+b[2]],r,c,n);
  B(0,.02,0,13.84,.12,9.84,stone);
  B(0,.14,0,13.60,.065,9.60,'#d5d8d5');
  shells.solidWall(geo,x+(0),z+(-.74),[.205,12.36,3.14,6.92,navy],[.205,12.46,.28,7.02,trim]);
  shells.flatRoof(geo,x+(0),z+(-.74),[3.345,12.62,.20,7.16,trim],[3.545,12.32,.095,6.86,dark]);
  B(0,.205,.01,4.28,4.56,7.74,navy);
  shells.flatRoof(geo,x+(0),z+(.01),[4.765,4.56,.22,7.98,trim],[4.985,4.24,.10,7.64,dark]);
  B(0,.205,3.91,2.56,2.46,.13,dark);
  for(const side of [-1,1]){
   doors.leaf(geo,'securityLobby',[[x+(side*.58),z+(4.00)],[x+(side*.14),z+(4.058)]],[glass,trim]);
   B(side*1.51,.205,3.89,.24,4.54,.20,trim);
   B(side*1.15,2.94,3.905,.09,1.25,.075,trim);
  }
  B(0,2.93,3.93,2.20,1.28,.065,glass);
  B(0,2.94,4.00,.075,1.24,.035,dark);
  B(0,2.55,4.09,3.52,.22,.94,blue);
  B(0,4.28,3.93,3.16,.39,.16,dark);
  const letters={S:[[0,1,1,1],[0,1,0,.5],[0,.5,1,.5],[1,.5,1,0],[1,0,0,0]],E:[[0,0,0,1],[0,1,1,1],[0,.5,.8,.5],[0,0,1,0]],C:[[1,1,0,1],[0,1,0,0],[0,0,1,0]],U:[[0,1,0,0],[0,0,1,0],[1,0,1,1]],R:[[0,0,0,1],[0,1,1,1],[1,1,1,.5],[1,.5,0,.5],[0,.5,1,0]],I:[[.5,0,.5,1]],T:[[0,1,1,1],[.5,1,.5,0]],Y:[[0,1,.5,.5],[1,1,.5,.5],[.5,.5,.5,0]]};
  signage.strokeSegments(geo,'SECURITY',letters,(i,a,b)=>{const start=-1.27+i*.34;return [x+(start+a*.24),4.36+b*.22,z+4.03]},.019,white,4);
  B(0,4.77,3.91,.94,.53,.19,navy);
  const P=(a,b)=>[x+a,5.00+b,z+4.015];
  tri(P(-.31,.20),P(-.25,-.07),P(0,-.24),gold);
  tri(P(-.31,.20),P(0,-.24),P(.31,.20),gold);
  tri(P(.31,.20),P(0,-.24),P(.25,-.07),gold);
  B(-.055,4.97,4.027,.28,.13,.028,navy);
  B(.13,4.93,4.027,.075,.19,.028,navy);
  for(const side of [-1,1]){
   for(const off of [2.90,4.20,5.50]){
    const a=side*off;
    windowArt.framed(geo,'monitorFront',[[x+(a),z+(2.76)],[x+(a),z+(2.84)],[x+(a),z+(2.901)]],[dark,glass,dark]);
    B(a,.87,2.921,.82,.16,.025,'#496477');
    B(a-.24,1.06,2.925,.31,.25,.022,'#405b72');
    B(a+.24,1.06,2.925,.31,.25,.022,'#a3c9d1');
   }
   B(side*4.20,2.60,2.96,3.91,.18,.49,blue);
   B(side*6.05,.205,2.74,.21,3.14,.22,trim);
   windowArt.framed(geo,'monitorSide',[[x+(side*6.20),z+(-1.32)],[x+(side*6.27),z+(-1.32)],[x+(side*6.31),z+(-1.32)]],[dark,glass,trim]);
   B(side*4.39,.205,3.76,3.42,.30,.93,trim);
   B(side*4.39,.505,3.76,3.20,.045,.73,'#596e47');
   for(const off of [-1.14,-.57,0,.57,1.14]){
    sphere(x+side*4.39+off,.69,z+3.76,.27,.23,.29,'#568b4d',6,3);
    if(Math.abs(off)>.5)sphere(x+side*4.39+off,.86,z+3.88,.085,.075,.085,'#e1a3aa',5,3);
   }
   B(side*2.12,.205,4.42,.18,.63,.18,dark);
   B(side*2.12,.72,4.42,.13,.15,.13,light);
   B(side*1.70,1.43,4.02,.18,.47,.14,dark);
   B(side*1.70,1.51,4.105,.10,.30,.04,light);
   fixtures.ventUnit(geo,x+side*4.14,z-1.23,z-.628,{body:[3.64,1.54,.48,1.18,stone],slat:[3.71,.075,1.22,.033,.027,dark],count:5});
  }
  doors.glazed(geo,'securityRear',[[x+(0),z+(-4.231)],[x+(0),z+(-4.305)],[x+(.40),z+(-4.348)]],[dark,blue,trim]);
  for(const a of [-4.7,4.7])B(a,1.21,-4.24,1.45,.65,.12,dark);
  cylinder(x+1.18,5.085,z-1.35,.25,.25,.12,stone,8);
  R([1.18,5.205,-1.35],[1.18,5.91,-1.35],.04,dark);
  R([.82,5.63,-1.35],[1.54,5.63,-1.35],.028,dark);
  B(-1.06,5.085,-1.15,.90,.32,.80,stone);
  B(1.18,5.87,-1.35,.10,.07,.10,'#a9bcd1');
 }
 // Square security mast and directional bullet camera; +Z is the optical axis.
 const cameraOptics=()=>ParkModel.items.security_camera.securityCamera;
 function securityCamera(x,z,full=true){
  const steel=surface('#667c8b','paintedMetal'),dark=surface('#263b4a','paintedMetal');
  const y=cameraOptics().viewHeight;
  box(x,.02,z,.88,.12,.88,'#aeb9ba');
  box(x,.14,z,.43,.13,.43,dark);
  box(x,.27,z,.18,y-.49,.18,steel);
  for(const dx of [-.30,.30])for(const dz of [-.30,.30])cylinder(x+dx,.14,z+dz,.045,.045,.045,dark,6);
  // Lockable electrical cabinet and warning stripe, not a lamp fixture.
  box(x,.93,z+.12,.34,.49,.25,dark);
  box(x,1.00,z+.257,.27,.34,.035,steel);
  box(x+.09,1.13,z+.28,.04,.10,.025,'#172b37');
  box(x,1.39,z+.27,.27,.055,.035,'#e0bd61');
  cylinder(x,y-.27,z,.15,.15,.12,dark,8);
  if(full)securityCameraHead(x,z);
 }
 function securityCameraHead(x,z){
  const metal=surface('#657986','paintedMetal'),dark=surface('#263b4a','paintedMetal'),white=surface('#e6eceb','paintedMetal');
  const {viewHeight:y,viewOffset:front}=cameraOptics();
  // Compact swivel and reinforced projecting mount below the camera.
  cylinder(x,y-.15,z,.13,.13,.14,dark,8);
  rod([x,y-.08,z],[x,y-.18,z+.38],.075,metal,6);
  box(x,y-.20,z+.36,.26,.15,.32,dark);
  // Long rectangular housing, dark rear cap, recessed optical face and sunshield.
  box(x,y-.20,z+.33,.45,.42,.78,white);
  box(x,y-.17,z-.075,.39,.35,.07,dark);
  box(x,y-.17,z+front-.10,.38,.34,.045,dark);
  box(x,y+.22,z+.37,.52,.11,.88,white);
  box(x,y+.33,z+.37,.48,.12,.78,white);
  for(const side of [-1,1])box(x+side*.228,y+.015,z+front-.18,.065,.205,.26,white);
  rod([x,y,z+front-.10],[x,y,z+front-.025],.125,'#182b39',10);
  rod([x,y,z+front-.025],[x,y,z+front],.083,surface('#365d73','glass'),10);
  box(x+.153,y-.115,z+front-.102,.044,.045,.026,'#d56c53');
 }
 // One shared head mesh; only the head rotates, and the pole stays in static chunks.
 let cameraHeadMesh,cameraHeadUpload;
 const cameraMotion={source:'security-camera',cosmetic:true,
  prepare(upload){cameraHeadUpload=upload;cameraHeadMesh=null;},
  draw(mesh,b,pose,tint,_instance,_animate,visible){
   if(!cameraHeadUpload)return;
   const x=pose?.pivotX??(b.x+.5)*2,z=pose?.pivotZ??(b.z+.5)*2;
   if(visible&&!visible(x,cameraOptics().viewHeight,z,1))return;
   const heading=pose?.heading??-(b.rot??0)*Math.PI/2,s=Math.sin(heading),c=Math.cos(heading);
   cameraHeadMesh??=cameraHeadUpload(()=>securityCameraHead(0,0));
   mesh(cameraHeadMesh,0,-1,0,undefined,tint,{x,y:0,z,side:[c,0,-s],up:[0,1,0],forward:[s,0,c]});
  }};
  function medicalStretcher(){
   // One reusable carried litter, local +Z toward the head.
   const metal='#aebdc5',grip='#344955',pad='#e0e8e2';
   box(0,.58,0,.66,.08,1.78,'#37576a');
   box(0,.66,0,.60,.08,1.72,pad);
   box(0,.74,.63,.48,.045,.30,'#f0f3ec');
   for(const side of [-1,1]){
    rod([side*.29,.64,-1.00],[side*.29,.64,1.00],.035,metal,6);
    for(const end of [-1,1]){
     rod([side*.29,.64,end*.90],[side*.29,.64,end*1.02],.048,grip,6);
     rod([side*.29,.58,end*.67],[side*.29,.48,end*.67],.025,metal,6);
    }
   }
   for(const end of [-1,1])rod([-.29,.58,end*.67],[.29,.58,end*.67],.025,metal,6);
  }
  return {restroomSign,restroom,medicalStretcher,models:{
   security_camera:{build:({x,z,b,preview})=>securityCamera(x,z,!b||preview||ParkModel.constructing(b)),motion:cameraMotion},
   trauma_centre:{build:({x,z})=>traumaCentre(x,z)},
   security_office:{build:({x,z})=>securityOffice(x,z)},
   security_office_legacy:{build:({x,z})=>securityOfficeLegacy(x,z)},
   recycling_centre:{build:({x,z})=>recyclingCentre(x,z)},
   maintenance_depot:{build:({x,z})=>maintenanceDepot(x,z)},
   staff_training_centre:{build:({x,z})=>staffTrainingCentre(x,z)},
   staff_canteen:{build:({x,z})=>staffCanteen(x,z)},
   staff_restroom:{build:({x,z})=>staffRestroom(x,z)},
   staff_lounge:{build:({x,z,part})=>staffLounge(x,z,part)},
   staff_recreation_addon:{build:({x,z})=>recreationAddon(x,z)},
   staff_lounge_legacy:{build:({x,z,part,paving})=>legacyStaffLounge(x,z,part,paving)},
   recruitment:{build:({x,z,part})=>recruitmentOffice(x,z,part)},
   research_centre:{build:({x,z,part})=>researchCentre(x,z,part)},
   recruitment_legacy:{build:({x,z,part,paving})=>legacyRecruitment(x,z,part,paving)},
   universalToilet:{build:({x,z,part})=>restroom(x,z,part)},
   outhouse:{build:({x,z})=>outhouse(x,z)},
   premium_restroom:{build:({x,z})=>premiumRestroom(x,z)}
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFacilityModels;

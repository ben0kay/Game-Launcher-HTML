'use strict';
const ParkStaffFacilityModels=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../library/architecture/shells.js');
 const fixtures=typeof ParkModelFixtures!=='undefined'?ParkModelFixtures:require('../library/architecture/fixtures.js');
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../library/vegetation.js');
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('../library/furniture.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../library/signage.js');
 function create(geo){
  const {palette,quad,box,cylinder,sphere,rod,roof,surface,vertexCount}=geo;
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
   fixtures.roofVentUnit(geo,x+X,z-1.85,{body:[3.37,.92,.38,.76,steel],slat:[3.75,.09,.05,.55,dark],slatXs:[0,1,2].map(i=>x+(X-.27+i*.27))});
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
  return {
   maintenance_depot:{build:({x,z})=>maintenanceDepot(x,z)},
   staff_training_centre:{build:({x,z})=>staffTrainingCentre(x,z)},
   staff_canteen:{build:({x,z})=>staffCanteen(x,z)},
   staff_restroom:{build:({x,z})=>staffRestroom(x,z)},
   staff_lounge:{build:({x,z,part})=>staffLounge(x,z,part)},
   staff_recreation_addon:{build:({x,z})=>recreationAddon(x,z)},
   staff_lounge_legacy:{build:({x,z,part,paving})=>legacyStaffLounge(x,z,part,paving)},
   recruitment:{build:({x,z,part})=>recruitmentOffice(x,z,part)},
   research_centre:{build:({x,z,part})=>researchCentre(x,z,part)},
   recruitment_legacy:{build:({x,z,part,paving})=>legacyRecruitment(x,z,part,paving)}
  };
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStaffFacilityModels;

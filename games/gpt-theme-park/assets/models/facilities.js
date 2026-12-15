'use strict';
const ParkFacilityModels=(()=>{
 function create(geo,ParkModel){
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
 // Accessible universal restroom: recessed front forecourt with two waiting
 // columns. Shell and roof share the same geometry in preview and construction.
 // Four-sided raised wayfinding sign. Geometry stays inside the footprint,
 // above the roof and clear of the public waiting area.
 function restroomSign(x,z){
  const navy='#19485f',white='#fff9e7',gold='#edc777';
  box(x,2.84,z,.20,1.04,.20,navy);
  box(x,3.78,z,1.76,1.46,1.76,navy);
  box(x,3.76,z,1.82,.11,1.82,gold);
  box(x,5.19,z,1.82,.12,1.82,gold);
  for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
   const P=(u,v)=>[x+dx*.892+dz*u,3.96+v,z+dz*.892-dx*u];
   const rect=(u,v,w,h,c)=>quad(P(u,v),P(u+w,v),P(u+w,v+h),P(u,v+h),c);
   const disk=(u,v,r,c)=>{for(let i=0;i<12;i++){const a=i*Math.PI/6,b=(i+1)*Math.PI/6;tri(P(u,v),P(u+Math.cos(a)*r,v+Math.sin(a)*r),P(u+Math.cos(b)*r,v+Math.sin(b)*r),c)}};
   rect(-.018,.08,.036,1.04,'#70b8c2');
   for(const [u,skirt] of [[-.42,false],[.42,true]]){
    disk(u,.98,.125,white);
    rect(u-.12,.49,.24,.32,white);
    rect(u-.25,.51,.10,.27,white);rect(u+.15,.51,.10,.27,white);
    if(skirt)tri(P(u-.24,.36),P(u+.24,.36),P(u,.80),white);
    rect(u-.12,.09,.085,skirt?.28:.40,white);rect(u+.035,.09,.085,skirt?.28:.40,white);
   }
  }
 }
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
   box(x,.19,z+.69,.86,2.08,.10,'#344e68');
   box(x,.19,z+.58,.70,1.94,.09,'#547f85');
   box(x,2.27,z+.76,3.48,.34,.20,dark);
  }
  if(part!=='station'){
   box(x,2.61,z-.37,3.72,.19,2.83,teal);
   roof(x,2.80,z-.37,3.75,2.85,.38,dark);
   box(x,2.16,z+1.08,1.42,.12,.66,teal);
   box(x,2.35,z+.91,1.26,.48,.11,'#f3f5e8');
   // WC lettering uses simple strokes, no textures or extra draw calls.
   const line=(a,b)=>rod([x+a[0],2.47+a[1],z+.98],[x+b[0],2.47+b[1],z+.98],.024,dark,4);
   for(const [a,b] of [[[-.48,.21],[-.39,0]],[[-.39,0],[-.30,.13]],[[-.30,.13],[-.21,0]],[[-.21,0],[-.12,.21]],[[.39,.20],[.12,.20]],[[.12,.20],[.12,0]],[[.12,0],[.39,0]]])line(a,b);
   for(const side of [-1,1])box(x+side*.83,2.34,z+.90,.09,.42,.09,gold);
   restroomSign(x,z-.35);
  }
 }
 // Simple single-user cubicle. The front door is aligned with the shared
 // center frontage; no external queue is authored for the one-tile site.
 function wcLetters(x,y,z,scale,color){
  const line=(a,b)=>rod([x+a[0]*scale,y+a[1]*scale,z],[x+b[0]*scale,y+b[1]*scale,z],.023*scale,color,4);
  for(const [a,b] of [[[-.48,.21],[-.39,0]],[[-.39,0],[-.30,.13]],[[-.30,.13],[-.21,0]],[[-.21,0],[-.12,.21]],[[.39,.20],[.12,.20]],[[.12,.20],[.12,0]],[[.12,0],[.39,0]]])line(a,b);
 }
 function outhouse(x,z){
  const wood=surface('#987451','wood'),trim=surface('#6b5037','wood'),roofColor=surface('#56634b','paintedMetal');
  box(x,.025,z,1.88,.12,1.88,'#a99e88');
  box(x,.145,z-.10,1.46,2.10,1.48,wood);
  for(const side of [-1,1]){
   box(x+side*.69,.145,z-.10,.10,2.10,1.48,trim);
   for(let i=0;i<5;i++)box(x+side*.741,.19,z-.66+i*.28,.025,1.99,.025,'#70563d');
  }
  for(let i=0;i<5;i++)box(x-.57+i*.285,.19,z-.85,.025,1.99,.025,'#70563d');
  box(x,.145,z+.66,1.02,1.94,.07,trim);
  box(x,.19,z+.706,.86,1.83,.045,surface('#b28b63','wood'));
  for(let i=1;i<4;i++)box(x-.43+i*.215,.21,z+.732,.015,1.77,.012,'#806143');
  box(x+.31,1.04,z+.745,.10,.045,.08,'#d3b57b');
  box(x,1.68,z+.741,.49,.24,.035,'#e9dfc4');
  wcLetters(x,1.73,z+.766,.40,'#4c513e');
  box(x,2.245,z-.08,1.70,.10,1.71,trim);
  roof(x,2.345,z-.08,1.84,1.80,.375,roofColor);
 }
 // Premium washroom: open forecourt accommodates the existing two-column
 // FIFO waiting positions. The actual indoor service stays invisible.
 function premiumRestroom(x,z){
  const stone=surface('#e5e3db','concrete'),base=surface('#b7c5c3','concrete'),navy=surface('#294b61','paintedMetal'),glass=surface('#78aab4','glass'),wood=surface('#ac895c','wood');
  box(x,.025,z,11.82,.105,9.80,'#b9c4c3');
  box(x,.13,z,11.58,.06,9.56,'#dbe2df');
  box(x,.19,z-1.35,11.14,3.42,6.90,stone);
  box(x,.19,z-1.35,11.22,.42,6.94,base);
  // Central entry is set back 2.9 wu from the front edge.
  box(x,.19,z+2.12,2.18,2.65,.12,navy);
  box(x,.22,z+2.19,1.80,2.40,.055,'#385464');
  box(x,2.64,z+2.20,1.98,.13,.08,'#93b9c0');
  for(const side of [-1,1]){
   for(let i=0;i<3;i++){
    const X=x+side*(2.00+i*1.18);
    box(X,1.75,z+2.13,.95,1.07,.09,navy);
    box(X,1.83,z+2.19,.80,.91,.045,glass);
   }
   for(let i=0;i<3;i++){
    const Z=z-3.55+i*1.65;
    box(x+side*5.60,1.82,Z,.10,.94,1.14,navy);
    box(x+side*5.66,1.88,Z,.045,.82,1.01,glass);
   }
   box(x+side*5.45,.19,z+3.38,.50,.46,2.24,base);
   box(x+side*5.45,.65,z+3.38,.45,.08,2.15,wood);
   box(x+side*3.55,.19,z+4.05,.20,2.99,.20,navy);
   box(x+side*3.55,.19,z+2.51,.20,2.99,.20,navy);
   box(x+side*4.91,.19,z+4.01,.60,.47,.62,base);
   box(x+side*4.91,.66,z+4.01,.50,.07,.52,'#719d78');
  }
  box(x,3.61,z-1.35,11.58,.19,7.12,navy);
  box(x,3.80,z-1.35,11.30,.18,6.90,stone);
  // Overhang remains inside the facility footprint, with clear waiting lanes.
  box(x,3.18,z+3.30,7.62,.24,2.52,navy);
  box(x,3.42,z+3.30,7.76,.10,2.62,stone);
  for(const side of [-1,1])box(x+side*1.65,3.14,z+3.35,.92,.045,.16,surface('#f4e6b5','emissive'));
  box(x,3.98,z+1.20,3.36,.68,.68,navy);
  box(x,4.66,z+1.20,3.50,.06,.78,'#d9bf88');
  wcLetters(x,4.14,z+1.56,1.55,'#fff6dc');
  // Discreet wayfinding strips on the paved forecourt.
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
    box(X,.21,z-.42,3.34,3.01,3.98,stone);
    box(X,.21,z-.42,3.42,.35,4.02,'#a8a8a0');
    for(let i=0;i<3;i++){
     const xx=X+(i-1)*1.02;
     box(xx,.84,z+1.59,.88,1.64,.08,navy);
     box(xx,.92,z+1.65,.75,1.48,.055,glass);
     box(xx,1.62,z+1.69,.78,.055,.045,trim);
     box(xx,.92,z+1.69,.046,1.48,.045,trim);
    }
    for(const Z of [-1.35,.10]){
     box(x+side*4.57,.84,z+Z,.065,1.65,1.12,navy);
     box(x+side*4.62,.92,z+Z,.045,1.48,.98,glass);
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
    box(X,3.22,z-.42,3.60,.18,4.22,navy);
    box(X,3.40,z-.42,3.34,.11,3.98,'#b7c5c8');
    for(const Z of [-2.35,1.51])box(X,3.51,z+Z,3.34,.17,.12,navy);
    for(const xx of [-1.61,1.61])box(X+xx,3.51,z-.42,.12,.17,3.98,navy);
   }
   box(x,3.22,z-.45,2.56,.46,4.10,navy);
   box(x,3.68,z-.45,2.70,.12,4.18,trim);
   box(x,3.80,z-.45,1.72,.22,1.40,'#a0aeb1');
   box(x,2.65,z+2.04,2.78,.17,1.70,navy);
   box(x,2.82,z+2.04,2.78,.07,1.70,gold);
   box(x,2.62,z+2.91,2.56,.18,.09,'#f3e6bb');
   mark(start,.10);
   start=vertexCount();
   // Legible geometric lettering on a dark corporate fascia.
   box(x,3.00,z+1.74,5.62,.64,.18,navy);
   box(x,3.05,z+1.84,5.44,.50,.055,'#355b73');
   const glyph={R:[[0,0],[0,1],[.66,1],[.8,.8],[.66,.55],[0,.55],null,[.4,.55],[.85,0]],E:[[.8,1],[0,1],[0,0],[.8,0],null,[0,.52],[.65,.52]],C:[[.8,1],[.15,1],[0,.8],[0,.2],[.15,0],[.8,0]],U:[[0,1],[0,.15],[.16,0],[.65,0],[.8,.15],[.8,1]],I:[[.1,1],[.7,1],null,[.4,1],[.4,0],null,[.1,0],[.7,0]],T:[[0,1],[.8,1],null,[.4,1],[.4,0]],M:[[0,0],[0,1],[.4,.5],[.8,1],[.8,0]],N:[[0,0],[0,1],[.8,0],[.8,1]]};
   const word='RECRUITMENT CENTRE';
   for(let i=0;i<word.length;i++){
    let prev=null;
    for(const v of glyph[word[i]]||[]){if(!v){prev=null;continue}const pos=[x+(i-(word.length-1)/2)*.296+(v[0]-.4)*.27,3.12+v[1]*.32,z+1.88];if(prev)rod(prev,pos,.017,'#fff2d3',5);prev=pos;}
   }
   // Low planters, accent lighting and a small flag at each corner.
   for(const side of [-1,1]){
    const X=x+side*3.25;
    box(X,.21,z+2.40,2.45,.25,.77,'#8b9c9f');
    box(X,.46,z+2.40,2.23,.045,.58,'#627f50');
    for(const d of [-.78,0,.78])sphere(X+d,.66,z+2.40,.28,.26,.25,'#6ea25e',8,5);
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
    B(X,.83,-.17,3.14,1.93,.16,frame);
    for(const dx of [-.77,.77])B(X+dx,.92,-.065,1.39,1.75,.045,glass);
    B(X,2.76,-.17,3.14,.21,.18,wood);
    // Two sofas face the open terrace, not a serving counter.
    const C=side*2.76;
    B(C,.323,1.10,2.45,.24,.90,wood);
    B(C,.563,1.16,2.21,.20,.72,teal);
    B(C,.70,.78,2.24,.62,.21,teal);
    for(const dx of [-1.06,1.06])B(C+dx,.56,1.16,.18,.51,.90,teal);
    for(const dx of [-.68,0,.68]){
     B(C+dx,.763,1.23,.64,.09,.60,cushion);
     B(C+dx,.81,.94,.59,.34,.16,dx===0?clay:cushion);
    }
    cylinder(x+C,.323,z+2.13,.25,.20,.32,frame,8);
    cylinder(x+C,.643,z+2.13,.47,.47,.08,oak,10);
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
   B(0,.30,-.025,1.48,2.25,.12,frame);
   B(0,.37,.045,1.30,2.10,.055,glass);
   B(0,.37,.085,.055,2.10,.035,wood);
   B(.43,1.12,.10,.065,.26,.045,oak);
   B(1.02,1.10,.015,.13,.24,.09,frame);
   B(1.02,1.24,.07,.07,.06,.025,'#a0d99a');
   B(0,2.60,.04,2.98,.37,.16,teal);
   welfareSign(x,2.65,z+.127,'STAFF LOUNGE',.058);
   for(const side of [-1,1])B(side*1.22,2.20,.115,.10,.17,.045,light);
  }
  if(part!=='station'){
   // Slatted shade keeps outdoor seating readable from the park camera.
   B(0,2.97,-1.19,9.54,.22,2.82,wood);
   B(0,3.19,-1.19,9.30,.12,2.60,'#596f63');
   B(0,3.31,-1.19,8.88,.075,2.24,sage);
   B(0,2.98,.43,9.45,.16,.22,oak);
   for(const side of [-1,1]){
    B(side*4.48,2.97,1.63,.18,.16,2.44,wood);
    B(side*4.48,.323,2.70,.17,2.66,.17,wood);
    B(side*2.80,3.13,-1.35,1.42,.045,1.10,glass);
   }
   for(let i=0;i<9;i++)B(-4.38+i*1.095,3.13,1.60,.115,.14,2.42,oak);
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
  B(0,2.795,-1.30,5.50,.18,2.83,wood);
  B(0,2.975,-1.30,5.40,.11,2.72,teal);
  for(let i=0;i<7;i++)B(-2.43+i*.81,2.795,1.35,.12,.16,2.63,oak);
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
    box(X,.24,z-.45,4.28,3.36,5.50,stone);
    box(X,.24,z-.45,4.36,.40,5.56,navy);
    // Recessed-looking lab window bands and vertical mullions.
    for(const dx of [-1.36,0,1.36]){
     box(X+dx,.93,z+2.32,1.23,1.92,.10,navy);
     box(X+dx,1.02,z+2.39,1.07,1.74,.06,glass);
     box(X+dx,1.86,z+2.43,1.10,.07,.05,metal);
    }
    for(const dz of [-2.05,-.30,1.45]){
     box(x+side*5.66,1.06,z+dz,.08,1.65,1.40,navy);
     box(x+side*5.71,1.13,z+dz,.05,1.50,1.24,glass);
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
    box(X,3.60,z-.45,4.48,.20,5.68,navy);
    box(X,3.80,z-.45,4.17,.12,5.36,'#c7d3d1');
    for(const Z of [-3.05,2.15])box(X,3.92,z+Z,4.17,.17,.13,teal);
    box(X,3.92,z-1.60,1.50,.47,1.12,metal);
    for(let i=0;i<4;i++)box(X-.51+i*.34,4.39,z-1.60,.13,.045,.81,navy);
    box(X,3.92,z+.55,2.65,.18,1.56,navy);
    for(const dx of [-.66,.66])box(X+dx,4.10,z+.55,1.20,.10,1.38,glass);
   }
   box(x,4.18,z-.46,2.96,.22,4.91,navy);
   box(x,4.40,z-.46,2.68,.11,4.64,teal);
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
    box(x+side*3.58,.24,z+3.26,2.46,.26,.60,navy);
    box(x+side*3.58,.50,z+3.26,2.24,.07,.44,'#567c63');
    for(const d of [-.73,0,.73])sphere(x+side*3.58+d,.65,z+3.26,.25,.22,.20,'#6da35e',8,5);
   }
  }
 }

 // Staff welfare shells: no visitor service, seating reservation or need relief
 // until OPS-02 registers the staff welfare activity. Shared generic assembly.
 const welfareGlyphs={
  A:['010','101','111','101','101'],C:['111','100','100','100','111'],
  E:['111','100','110','100','111'],F:['111','100','110','100','100'],
  N:['101','111','111','111','101'],O:['111','101','101','101','111'],
  S:['111','100','111','001','111'],T:['111','010','010','010','010'],
  W:['101','101','111','111','101'],
  M:['101','111','111','101','101'],I:['111','010','010','010','111'],D:['110','101','101','101','110'],P:['110','101','110','100','100'],
  R:['110','101','110','101','101'],Y:['101','101','010','010','010'],
  L:['100','100','100','100','111'],U:['101','101','101','101','111'],G:['111','100','101','101','111']
 };
 function welfareSign(x,y,z,label,pixel){
  const width=(label.length*4-1)*pixel;
  for(let i=0;i<label.length;i++){
   const glyph=welfareGlyphs[label[i]];if(!glyph)continue;
   for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(glyph[r][c]==='1'){
    const X=x-width/2+(i*4+c)*pixel,Y=y+(4-r)*pixel;
    quad([X,Y,z],[X+pixel*.9,Y,z],[X+pixel*.9,Y+pixel*.9,z],[X,Y+pixel*.9,z],'#f6edda');
   }
  }
 }
 function staffWelfareShell(x,z,{w,d,wallHeight,accent,label,windows}){
  const dark='#354d55',cream='#dedbd0',glass=surface('#82aeb5','glass'),metal=surface('#a2b0ad','paintedMetal');
  const front=d/2-.95,depth=d-.95;
  box(x,.025,z,w-.22,.12,d-.22,'#b5b5a9');
  box(x,.145,z-.40,w-.56,wallHeight,depth-.20,cream);
  box(x,.145,z-.40,w-.48,.35,depth-.12,accent);
  // Recessed-looking central door, framed and marked for employees.
  box(x,.26,z+front,1.30,2.12,.13,dark);
  box(x,.32,z+front+.08,1.10,1.98,.07,glass);
  box(x,.32,z+front+.125,.055,1.98,.035,metal);
  box(x+.39,1.17,z+front+.13,.055,.24,.045,'#d9bd80');
  box(x+ .81,1.25,z+front+.08,.13,.23,.08,dark);
  box(x+.81,1.39,z+front+.13,.07,.055,.025,'#a0d99a');
  for(const side of [-1,1]){
   if(windows){
    for(const offset of [1.70,2.80]){
     box(x+side*offset,.83,z+front,1.0,1.22,.12,dark);
     box(x+side*offset,.91,z+front+.07,.85,1.06,.06,glass);
     box(x+side*offset,1.41,z+front+.11,.87,.045,.035,metal);
    }
   }else{
    box(x+side*1.25,1.72,z+front,.56,.42,.11,dark);
    box(x+side*1.25,1.77,z+front+.065,.44,.32,.05,'#96b7b6');
   }
   box(x+side*.88,.145,z+front+.54,.10,2.16,.10,dark);
  }
  const roofY=.145+wallHeight;
  box(x,roofY,z-.40,w-.28,.18,depth+.08,dark);
  box(x,roofY+.18,z-.40,w-.48,.10,depth-.18,accent);
  box(x,2.31,z+front+.40,2.08,.14,.91,dark);
  box(x,2.45,z+front+.40,2.08,.06,.91,accent);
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
    B(side*4.75,1.02,Z,.10,1.56,1.13,frame);
    B(side*4.81,1.10,Z,.035,1.38,.95,glass);
    B(side*4.84,1.72,Z,.025,.055,1.0,gold);
   }
   B(side*3.75,1.02,3.07,1.02,1.60,.10,frame);
   B(side*3.75,1.10,3.13,.84,1.42,.035,glass);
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
   B(X,.19,1.89,3.32,2.78,.19,dark);
   B(X,.25,2.01,3.05,2.60,.10,steel);
   for(let i=0;i<10;i++)B(X,.37+i*.24,2.075,3.03,.035,.028,'#52636a');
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
  B(3.20,.20,1.89,1.35,2.40,.17,dark);
  B(3.20,.27,2.00,1.14,2.18,.075,glass);
  B(3.20,.27,2.05,.055,2.18,.035,dark);
  B(3.61,1.21,2.06,.07,.24,.045,amber);
  B(4.73,1.10,1.89,1.26,1.25,.14,dark);
  B(4.73,1.17,1.99,1.08,1.11,.065,glass);
  B(4.73,1.68,2.04,1.10,.055,.04,dark);
  B(3.76,2.72,2.26,3.48,.15,.88,dark);
  B(3.76,2.87,2.26,3.48,.09,.88,amber);
  // Side windows, corrugated cladding, low-pitched roof and vents.
  for(const side of [-1,1]){
   const X=side<0?-5.57:5.55;
   for(const Z of [-2.25,-.85,.55]){
    B(X,1.65,Z,.12,.92,1.02,dark);
    B(X+side*.075,1.72,Z,.035,.78,.86,glass);
    B(X+side*.095,2.08,Z,.025,.045,.88,steel);
   }
  }
  B(-1.80,3.49,-.68,7.78,.17,5.28,dark);
  roof(x-1.80,3.66,z-.68,7.76,5.24,.78,roofMetal);
  B(3.83,3.07,-.68,3.56,.18,5.28,dark);
  B(3.83,3.25,-.68,3.32,.12,5.00,roofMetal);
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
  B(-2.65,.325,-7.2,9.30,3.94,10.3,light);
  B(-2.65,.325,-7.2,9.38,.48,10.38,green);
  B(-2.65,4.265,-7.2,9.70,.18,10.7,dark);
  roof(x-2.65,4.445,z-7.2,9.70,10.7,.955,roofMetal);
  // Front loading shutter, staff entrance and windows.
  B(-3.65,.325,-1.98,3.7,3.15,.16,dark);
  B(-3.65,.40,-1.87,3.40,2.95,.085,steel);
  for(let i=0;i<10;i++)B(-3.65,.52+i*.27,-1.815,3.37,.045,.025,dark);
  B(-3.65,3.40,-1.79,3.74,.16,.19,yellow);
  B(.65,.325,-1.98,1.35,2.35,.16,dark);
  B(.65,.41,-1.875,1.13,2.13,.06,glass);
  B(.65,.41,-1.83,.055,2.13,.035,dark);
  B(.98,1.32,-1.81,.07,.23,.04,yellow);
  B(-.97,1.57,-1.98,1.05,1.07,.12,dark);
  B(-.97,1.63,-1.90,.88,.91,.05,glass);
  B(-.97,2.05,-1.86,.88,.055,.03,steel);
  for(const Z of [-10.2,-7.2,-4.2]){
   B(-7.34,1.55,Z,.14,1.48,1.85,dark);
   B(-7.43,1.62,Z,.06,1.31,1.65,glass);
   B(-7.47,2.23,Z,.04,.055,1.65,steel);
  }
  // Shallow loading canopy, striped bollards and fascia.
  B(-2.65,3.80,-.95,9.35,.16,2.30,green);
  B(-2.65,3.96,-.95,9.35,.08,2.30,light);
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
   const length=Math.hypot(bx-ax,bz-az),n=Math.ceil(length/2.3);
   for(let i=0;i<=n;i++){
    const t=i/n;B(ax+(bx-ax)*t,.18,az+(bz-az)*t,.13,1.91,.13,dark);
   }
   for(const Y of [.57,1.66])line([ax,Y,az],[bx,Y,bz],.045,steel);
   for(let i=1;i<Math.ceil(length/.62);i++){
    const t=i/Math.ceil(length/.62),X=ax+(bx-ax)*t,Z=az+(bz-az)*t;
    B(X,.56,Z,.045,1.10,.045,steel);
   }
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
  box(x,.205,z-.38,6.78,2.52,4.35,navy);
  box(x,.205,z-.38,6.86,.27,4.43,trim);
  box(x,2.725,z-.38,7.06,.18,4.61,trim);
  box(x,2.905,z-.38,6.82,.10,4.36,dark);
  for(const side of [-1,1]){
   box(x+side*3.37,.205,z-.38,.18,2.50,4.40,trim);
   box(x+side*2.96,.49,z+1.81,.20,1.95,.12,trim);
   box(x+side*1.14,.49,z+1.81,.16,1.95,.12,trim);
   box(x+side*2.06,.64,z+1.84,1.58,1.47,.07,dark);
   box(x+side*2.06,.72,z+1.89,1.42,1.31,.04,glass);
   box(x+side*2.06,.70,z+1.92,.045,1.35,.04,dark);
   box(x+side*2.06,2.20,z+1.99,1.76,.16,.50,blue);
   for(const offset of [-.34,.34]){
    box(x+side*2.06+offset,.82,z+1.922,.41,.35,.025,'#405c70');
    box(x+side*2.06+offset,.92,z+1.938,.32,.18,.012,'#91bcc9');
   }
   box(x+side*3.43,.87,z-.55,.06,1.02,1.64,dark);
   box(x+side*3.47,.94,z-.55,.04,.88,1.48,glass);
   box(x+side*3.49,.94,z-.55,.025,.88,.055,trim);
   box(x+side*.99,1.39,z+1.97,.15,.44,.12,dark);
   box(x+side*.99,1.47,z+2.04,.085,.27,.035,'#f6e3b4');
   box(x+side*2.49,.20,z+2.43,2.01,.28,.65,trim);
   for(const off of [-.61,0,.61])sphere(x+side*2.49+off,.51,z+2.43,.32,.28,.28,'#5d8d48',6,3);
  }
  box(x,.205,z+1.82,1.66,2.04,.12,dark);
  for(const side of [-1,1]){
   box(x+side*.40,.28,z+1.89,.72,1.85,.045,glass);
   box(x+side*.13,1.02,z+1.95,.055,.27,.045,trim);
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
  box(x-1.57,3.005,z-.85,1.48,.42,1.00,base);
  for(let i=0;i<4;i++)box(x-1.57,3.07+i*.065,z-.335,1.15,.027,.028,dark);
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
   B(cx,.20,-2,7.2,3.9,12,white);
   B(cx,.20,-2,7.3,.32,12.1,navy);
   B(cx,4.10,-2,7.45,.25,12.25,teal);
   B(cx,4.35,-2,7.16,.12,11.95,stone);
   B(cx,2.74,4.03,6.9,.20,.13,red);
   for(const off of [-2.35,0,2.35]){
    const a=cx+off;
    B(a,.88,4.035,1.8,1.66,.13,navy);
    B(a,.99,4.115,1.61,1.44,.035,glass);
    B(a,.99,4.151,.065,1.44,.022,white);
    B(a,1.58,4.151,1.59,.065,.022,white);
    B(a,.88,4.2,1.91,.09,.25,stone);
   }
   for(const b of [-6.1,-3.4,-.7,2]){
    B(side*9.43,.95,b,.12,1.54,1.9,navy);
    B(side*9.505,1.06,b,.035,1.32,1.68,glass);
    B(side*9.533,1.06,b,.022,1.32,.07,white);
   }
   for(const b of [-5.6,0]){
    B(cx,4.47,b,2.4,.62,1.75,stone);
    B(cx,5.09,b,2.48,.12,1.83,navy);
    for(let n=0;n<5;n++)B(cx,4.55+n*.10,b+.89,2.05,.036,.045,navy);
   }
   B(cx,4.47,-7.91,7.1,.32,.16,white);
   B(side*9.29,4.47,-2,.16,.32,11.8,white);
   B(side*6.8,.20,6.65,3.9,.34,1.48,white);
   B(side*6.8,.54,6.65,3.65,.05,1.25,'#526c4a');
   for(const off of [-1.2,0,1.2])sphere(x+side*6.8+off,.75,z+6.65,.43,.29,.40,'#6d9859',8,4);
   B(side*4.1,.20,7.75,.18,.72,.18,navy);
   B(side*4.1,.92,7.75,.19,.16,.19,'#f5e4b1');
  }
  B(0,.20,-.55,4.8,5.82,12.65,white);
  B(0,6.02,-.55,5.05,.24,12.9,teal);
  B(0,6.26,-.55,4.7,.14,12.55,stone);
  B(0,.20,5.82,3.3,2.70,.16,navy);
  for(const side of [-1,1]){
   B(side*.77,.29,5.925,1.42,2.40,.07,glass);
   B(side*.10,1.12,5.982,.09,.32,.06,white);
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
  B(0,.205,-.74,12.36,3.14,6.92,navy);
  B(0,.205,-.74,12.46,.28,7.02,trim);
  B(0,3.345,-.74,12.62,.20,7.16,trim);
  B(0,3.545,-.74,12.32,.095,6.86,dark);
  B(0,.205,.01,4.28,4.56,7.74,navy);
  B(0,4.765,.01,4.56,.22,7.98,trim);
  B(0,4.985,.01,4.24,.10,7.64,dark);
  B(0,.205,3.91,2.56,2.46,.13,dark);
  for(const side of [-1,1]){
   B(side*.58,.30,4.00,1.06,2.18,.055,glass);
   B(side*.14,1.06,4.058,.075,.35,.045,trim);
   B(side*1.51,.205,3.89,.24,4.54,.20,trim);
   B(side*1.15,2.94,3.905,.09,1.25,.075,trim);
  }
  B(0,2.93,3.93,2.20,1.28,.065,glass);
  B(0,2.94,4.00,.075,1.24,.035,dark);
  B(0,2.55,4.09,3.52,.22,.94,blue);
  B(0,4.28,3.93,3.16,.39,.16,dark);
  const letters={S:[[0,1,1,1],[0,1,0,.5],[0,.5,1,.5],[1,.5,1,0],[1,0,0,0]],E:[[0,0,0,1],[0,1,1,1],[0,.5,.8,.5],[0,0,1,0]],C:[[1,1,0,1],[0,1,0,0],[0,0,1,0]],U:[[0,1,0,0],[0,0,1,0],[1,0,1,1]],R:[[0,0,0,1],[0,1,1,1],[1,1,1,.5],[1,.5,0,.5],[0,.5,1,0]],I:[[.5,0,.5,1]],T:[[0,1,1,1],[.5,1,.5,0]],Y:[[0,1,.5,.5],[1,1,.5,.5],[.5,.5,.5,0]]};
  for(const [i,l] of [...'SECURITY'].entries())for(const [a,b,c,d] of letters[l]){
   const start=-1.27+i*.34;
   R([start+a*.24,4.36+b*.22,4.03],[start+c*.24,4.36+d*.22,4.03],.019,white,4);
  }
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
    B(a,.76,2.76,1.17,1.75,.12,dark);
    B(a,.85,2.84,1.02,1.56,.055,glass);
    B(a,.86,2.901,.045,1.53,.028,dark);
    B(a,.87,2.921,.82,.16,.025,'#496477');
    B(a-.24,1.06,2.925,.31,.25,.022,'#405b72');
    B(a+.24,1.06,2.925,.31,.25,.022,'#a3c9d1');
   }
   B(side*4.20,2.60,2.96,3.91,.18,.49,blue);
   B(side*6.05,.205,2.74,.21,3.14,.22,trim);
   B(side*6.20,1.04,-1.32,.10,1.55,2.14,dark);
   B(side*6.27,1.13,-1.32,.045,1.37,1.97,glass);
   B(side*6.31,1.13,-1.32,.028,1.37,.06,trim);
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
   B(side*4.14,3.64,-1.23,1.54,.48,1.18,stone);
   for(let i=0;i<5;i++)B(side*4.14,3.71+i*.075,-.628,1.22,.033,.027,dark);
  }
  B(0,.205,-4.231,1.30,2.13,.12,dark);
  B(0,.28,-4.305,1.12,1.91,.055,blue);
  B(.40,1.13,-4.348,.08,.12,.04,trim);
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

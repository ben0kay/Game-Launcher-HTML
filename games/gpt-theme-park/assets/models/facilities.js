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
  const stone='#d4cec0',slate='#374c52',sage='#768e82',glass='#587984',trim='#a9b5ae',brass='#c8b47c';
  if(part!=='track'){
   box(x,.03,z,9.76,.14,5.76,'#b7b2a4');
   // Quiet staff clubhouse: solid rear and side walls, recessed central entrance.
   box(x,.17,z-2.30,9.14,2.86,.25,stone);
   for(const side of [-1,1]){
    const X=x+side*2.88;
    box(X,.17,z-.30,3.38,2.86,4.15,stone);
    box(x+side*4.52,.17,z-.25,.18,2.86,4.38,sage);
    for(const u of [-.81,.81]){
     box(X+u,1.05,z+1.81,1.30,1.25,.11,slate);
     box(X+u,1.13,z+1.88,1.14,1.09,.06,glass);
     for(const y of [1.38,1.70,2.02])box(X+u,y,z+1.93,1.17,.055,.055,trim);
    }
    box(x+side*1.17,.17,z+1.78,.18,2.86,.36,slate);
    box(x+side*.61,.17,z+1.40,1.08,2.35,.15,slate);
    box(x+side*.61,1.15,z+1.49,.85,.89,.045,glass);
    box(x+side*.15,1.00,z+1.54,.08,.28,.07,brass);
    box(x+side*3.95,.17,z+2.38,.75,.36,.66,'#727d73');
    box(x+side*3.95,.53,z+2.38,.61,.28,.53,'#638360');
   }
   box(x,.17,z-1.95,2.35,2.86,.20,stone);
   box(x,2.53,z+1.65,3.20,.50,.26,slate);
   // Restricted-access plaque and keycard reader.
   box(x,2.59,z+1.80,2.94,.36,.06,slate);
   const glyphs={S:['111','100','111','001','111'],T:['111','010','010','010','010'],A:['010','101','111','101','101'],F:['111','100','110','100','100'],O:['111','101','101','101','111'],N:['101','111','111','111','101'],L:['100','100','100','100','111'],Y:['101','101','010','010','010']};
   const label='STAFF ONLY',pixel=.062;
   for(let i=0;i<label.length;i++){
    const glyph=glyphs[label[i]];if(!glyph)continue;
    for(let r=0;r<5;r++)for(let c=0;c<3;c++)if(glyph[r][c]==='1')box(x+(i*4+c-19)*pixel,2.91-(r+1)*pixel,z+1.85,pixel*.9,pixel*.9,.025,'#f3e7c8');
   }
   box(x+1.23,1.07,z+1.99,.16,.27,.11,slate);
   box(x+1.23,1.23,z+2.05,.07,.06,.03,'#b7d99f');
  }
  if(part!=='station'){
   box(x,3.03,z-.23,9.62,.25,4.86,slate);
   box(x,3.28,z-.23,9.29,.11,4.54,sage);
   for(const side of [-1,1])box(x+side*4.56,3.39,z-.23,.16,.22,4.54,slate);
   for(const Z of [-2.42,1.96])box(x,3.39,z+Z,9.22,.22,.16,slate);
   box(x,2.98,z+2.15,3.34,.20,1.30,slate);
   for(const side of [-1,1]){
    box(x+side*1.48,.17,z+2.62,.12,2.80,.12,slate);
    box(x+side*2.95,3.39,z-.7,1.12,.37,.76,'#9ba6a3');
    for(let i=0;i<4;i++)box(x+side*2.95-.36+i*.24,3.76,z-.7,.10,.035,.54,slate);
   }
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
  return {restroomSign,restroom,models:{
   staff_lounge:{build:({x,z,part})=>staffLounge(x,z,part)},
   staff_lounge_legacy:{build:({x,z,part,paving})=>legacyStaffLounge(x,z,part,paving)},
   recruitment:{build:({x,z,part})=>recruitmentOffice(x,z,part)},
   recruitment_legacy:{build:({x,z,part,paving})=>legacyRecruitment(x,z,part,paving)},
   universalToilet:{build:({x,z,part})=>restroom(x,z,part)}
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkFacilityModels;

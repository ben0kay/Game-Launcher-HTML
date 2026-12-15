'use strict';
const ParkShopModels=(()=>{
 const furniture=typeof ParkModelFurniture!=='undefined'?ParkModelFurniture:require('./library/furniture.js');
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
 // Curved shell with an actual front (+Z) service opening.
 function servingShell(x,z,bottom,top,y,h,color){
  const n=24,point=(r,Y,a)=>[x+r*Math.cos(a),Y,z+r*Math.sin(a)];
  for(let i=0;i<n;i++){
   if(i>=4&&i<8)continue;
   const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n;
   quad(point(bottom,y,a),point(top,y+h,a),point(top,y+h,b),point(bottom,y,b),color);
  }
 }
 function counter(x,z,y,width,trim){
  box(x,y,z,width,.13,.42,surface(trim,'paintedMetal'));
  box(x,y+.13,z+.02,width-.12,.045,.35,surface('#fff0d0','wood'));
 }
 function kioskLamp(x,z,y){
  box(x,y,z,1.02,.15,.19,surface('#493c30','paintedMetal'));
  box(x,y+.02,z+.105,.90,.10,.035,surface('#ffdf95','emissive'));
 }
 // Hemispherical bun, not a full ellipsoid that would obstruct the counter.
 function bunDome(x,z,y,r,h,color){
  const n=24,m=6,at=(i,j)=>{const a=i*2*Math.PI/n,b=j*Math.PI/(2*m);return [x+r*Math.cos(b)*Math.cos(a),y+h*Math.sin(b),z+r*Math.cos(b)*Math.sin(a)]};
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   if(j===m-1)tri(at(i,j),[x,y+h,z],at(i+1,j),color);
   else quad(at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),color);
  }
 }
 function burger(x,z,part,paving){
  const bun='#dc9848',top='#efb761',patty='#70432e',lettuce='#72b944',cheese='#ffc343';
  if(part!=='track'){
   if(!paving)disk(x,z,1.92,1.92,'#78b64e');
   geo.taperedCylinder(x,.05,z,1.46,1.78,.23,surface('#b67838','wood'),16);
   geo.taperedCylinder(x,.28,z,1.78,1.74,.44,surface(bun,'wood'),16);
   geo.taperedCylinder(x,.72,z,1.77,1.77,.22,patty,16);
   servingShell(x,z,1.70,1.70,.94,1.12,surface(patty,'wood'));
   box(x,.94,z-.67,1.52,1.09,.12,'#392b27');
   for(const side of [-1,1])box(x+side*.85,.94,z+1.41,.13,1.12,.18,'#b76a36');
   counter(x,z+1.58,.94,1.85,'#a9542d');
   box(x,.98,z+.47,1.30,.32,.28,'#b99c77');
   for(const side of [-1,1])box(x+side*.42,1.30,z+.47,.24,.22,.22,side<0?'#e2b857':'#b64b33');
  }
  if(part!=='station'){
   geo.taperedCylinder(x,2.06,z,1.83,1.78,.13,'#bb4c37',16);
   geo.taperedCylinder(x,2.19,z,1.83,1.77,.14,lettuce,16);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(x+1.66*Math.cos(a),2.19,z+1.66*Math.sin(a),.28,.12,.28,lettuce);
   }
   geo.taperedCylinder(x,2.33,z,1.79,1.79,.10,cheese,16);
   for(let i=0;i<4;i++){
    const a=Math.PI/4+i*Math.PI/2;
    const p=[x+1.55*Math.cos(a-.16),2.33,z+1.55*Math.sin(a-.16)],q=[x+1.87*Math.cos(a),2.14,z+1.87*Math.sin(a)],r=[x+1.55*Math.cos(a+.16),2.33,z+1.55*Math.sin(a+.16)];
    tri(p,q,r,cheese);tri(r,q,p,cheese);
   }
   bunDome(x,z,2.43,1.83,1.08,surface(top,'wood'));
   for(let i=0;i<14;i++){
    const a=i*2.399963,r=.44+(i%4)*.31,dx=r*Math.cos(a),dz=r*Math.sin(a);
    const Y=2.43+1.08*Math.sqrt(1-r*r/(1.83*1.83));
    box(x+dx,Y-.02,z+dz,.15,.045,.075,'#fff1bc');
   }
   kioskLamp(x,z+1.77,2.08);
  }
 }
 // IPD-02: local art only; the ordinary kiosk shell is unchanged.
 const signGlyphs={
  '0':['111','101','101','101','111'],'1':['010','110','010','010','111'],
  '2':['111','001','111','100','111'],'3':['111','001','111','001','111'],
  '4':['101','101','111','001','001'],'5':['111','100','111','001','111'],
  '6':['111','100','111','101','111'],'7':['111','001','010','010','010'],
  '8':['111','101','111','101','111'],'9':['111','101','111','001','111'],
  '$':['010','111','110','011','010'],'.':['000','000','000','000','010'],
  'F':['111','100','110','100','100'],'R':['110','101','110','101','101'],
  'E':['111','100','110','100','111'],'S':['111','100','111','001','111'],
  'H':['101','101','111','101','101'],
  'L':['100','100','100','100','111'],'M':['101','111','111','101','101'],
  'O':['111','101','101','101','111'],'N':['101','111','111','111','101'],
  'A':['010','101','111','101','101'],'D':['110','101','101','101','110']
 };
 function shopSign(text,x,y,z,width,height,color){
  const pixel=Math.min(width/Math.max(1,text.length*4-1),height/5),left=x-(text.length*4-1)*pixel/2;
  for(let i=0;i<text.length;i++){
   const glyph=signGlyphs[text[i]];if(!glyph)continue;
   // Merge adjacent lit cells into strokes; the old separated dots became
   // difficult to read at a normal visitor's viewing distance.
   for(let row=0;row<5;row++)for(let col=0;col<3;){
    if(glyph[row][col]!=='1'){col++;continue}
    let end=col+1;while(end<3&&glyph[row][end]==='1')end++;
    const X=left+(i*4+col)*pixel,Y=y+(4-row)*pixel,R=X+(end-col)*pixel;
    quad([X,Y,z],[R,Y,z],[R,Y+pixel,z],[X,Y+pixel,z],color);
    col=end;
   }
  }
 }
 const lemonadeColors={teal:'#286e68',yellow:'#f4ce4c',cream:'#fff0ce',skin:'#dca481',hair:'#574036',shirt:'#fff0cd',apron:'#3b9486'};
 function lemonadeEquipment(){
  const {teal,yellow,cream}=lemonadeColors;
  const metal=surface('#8eaaa8','polishedMetal'),dark=surface('#264b49','paintedMetal'),juice=surface('#f0d260','glass');
  // Dispenser, liquid-colored chamber, lid, tap and drip tray.
  box(-.48,1.165,1.42,.40,.055,.30,dark);
  box(-.48,1.22,1.42,.34,.08,.24,metal);
  cylinder(-.48,1.30,1.42,.15,.15,.33,juice,12);
  cylinder(-.48,1.63,1.42,.17,.17,.05,dark,12);
  cylinder(-.48,1.68,1.42,.045,.045,.035,metal,8);
  box(-.48,1.31,1.58,.08,.055,.13,metal);
  box(-.48,1.27,1.64,.055,.08,.055,dark);
  box(-.48,1.165,1.565,.24,.025,.13,metal);
  for(const X of [-.55,-.48,-.41])box(X,1.191,1.565,.022,.009,.105,dark);
  // Cup stacks, straws, register, keys and receipt.
  cylinder(-.025,1.165,1.49,.067,.093,.20,cream,10);
  for(const Y of [1.22,1.28,1.34])cylinder(-.025,Y,1.49,.092,.092,.016,'#d6bb8f',8);
  cylinder(.29,1.165,1.53,.052,.065,.10,'#f5d174',8);
  for(let i=0;i<4;i++)rod([.26+i*.02,1.20,1.53],[.26+i*.02,1.38+i*.01,1.53],.009,i%2?'#ed7560':'#faf0d2',4);
  box(.55,1.165,1.40,.31,.075,.23,dark);
  box(.55,1.24,1.36,.26,.10,.12,surface('#35545d','plastic'));
  box(.55,1.26,1.425,.20,.055,.012,surface('#9bc6b7','emissive'));
  for(let i=0;i<3;i++)box(.47+i*.065,1.246,1.49,.04,.018,.035,cream);
  box(.66,1.245,1.48,.055,.012,.12,'#fff9ec');
  // Fruit and prep tray behind the serving counter.
  box(-.22,1.50,.47,.37,.045,.23,surface('#b58a55','wood'));
  for(const [X,Z] of [[-.34,.44],[-.20,.44],[-.29,.53]])sphere(X,1.59,Z,.067,.048,.05,yellow,8,4,true);
  cylinder(-.12,1.55,.53,.048,.048,.036,'#fff2a2',8);
  cylinder(-.12,1.586,.53,.039,.039,.006,'#f2c13a',8);
  box(.23,1.50,.47,.10,.17,.10,surface('#b1ba94','glass'));
  box(.23,1.67,.47,.065,.035,.065,teal);
  // Hanging menu. The price itself is a bounded cached variant.
  box(.54,1.79,1.49,.48,.26,.065,dark);
  box(.54,1.807,1.527,.44,.225,.010,'#fff1cb');
  shopSign('FRESH',.54,1.965,1.539,.34,.055,teal);
  for(const X of [.37,.71])rod([X,2.05,1.49],[X,2.12,1.49],.015,metal,4);
 }
 function lemonadeFitout(){
  const {teal,yellow,cream}=lemonadeColors;
  const wood=surface('#bc9c67','wood'),metal=surface('#a2b8b2','paintedMetal'),dark=surface('#264b49','paintedMetal');
  // POV-only jambs mask the curved shell's raw cut edge at oblique angles.
  for(const X of [-.79,.79]){
   box(X,.99,1.43,.16,1.12,.19,teal);
   box(X,.99,1.535,.10,1.12,.024,cream);
  }
  // The existing blank lamp becomes the mounting point for a branded fascia.
  box(0,2.10,1.86,1.65,.29,.07,dark);
  box(0,2.123,1.901,1.59,.243,.012,cream);
  box(0,2.13,1.914,1.55,.018,.012,yellow);
  shopSign('LEMONADE',0,2.167,1.922,1.36,.165,teal);
  for(const X of [-.73,.73]){
   sphere(X,2.255,1.932,.047,.033,.015,yellow,6,3,true);
  }
  // Working back wall: continuous shelf, brackets, stock and supplies.
  box(0,1.31,-.31,1.22,.055,.31,wood);
  box(0,1.77,-.31,1.22,.055,.31,wood);
  for(const X of [-.52,.52]){
   box(X,1.20,-.43,.045,.12,.08,metal);
   box(X,1.66,-.43,.045,.12,.08,metal);
  }
  // Spare cup sleeves and two labelled bottles on the rear shelves.
  for(const X of [-.48,-.33]){
   cylinder(X,1.825,-.29,.060,.072,.175,cream,8);
   box(X,1.86,-.221,.075,.06,.012,yellow);
  }
  for(const [X,color] of [[.33,'#f1cf64'],[.49,'#9fc5a1']]){
   cylinder(X,1.825,-.30,.055,.055,.12,color,8);
   cylinder(X,1.945,-.30,.025,.025,.045,teal,8);
   box(X,1.86,-.241,.068,.042,.012,cream);
  }
  // Fruit crate and folded cloth on the lower shelf.
  box(-.43,1.365,-.30,.31,.075,.23,wood);
  for(const X of [-.52,-.42,-.32])sphere(X,1.48,-.30,.058,.05,.049,yellow,6,3,true);
  box(.43,1.365,-.30,.27,.07,.20,'#a4d0c3');
  box(.43,1.44,-.30,.24,.035,.18,cream);
 }
 function lemonadeAttendant(){
  const {teal,yellow,cream,skin,hair,shirt,apron}=lemonadeColors;
  // Lower body sits behind the opaque kiosk counter.
  box(0,.84,.85,.30,.33,.23,'#344d5b');
  box(0,1.12,.85,.36,.39,.24,shirt);
  box(0,1.12,.978,.31,.35,.025,apron);
  for(const X of [-.105,.105])box(X,1.42,.976,.045,.09,.028,apron);
  box(0,1.19,1.003,.12,.09,.012,'#62afa0');
  box(-.115,1.40,1.006,.075,.038,.012,cream);
  cylinder(0,1.49,.85,.06,.07,.075,skin,8);
  sphere(0,1.69,.85,.150,.164,.136,skin,12,6,true);
  sphere(0,1.78,.81,.151,.085,.137,hair,10,4,true);
  for(const X of [-.135,.135])sphere(X,1.69,.85,.025,.045,.025,skin,6,3,true);
  for(const X of [-.043,.043]){
   box(X,1.708,.982,.021,.019,.013,'#453a32');
   box(X,1.737,.978,.028,.008,.012,hair);
  }
  sphere(0,1.679,.991,.023,.029,.025,skin,6,3,true);
  box(0,1.645,.980,.045,.008,.011,'#995c53');
  sphere(0,1.825,.85,.158,.075,.141,teal,12,4,true);
  box(0,1.805,.958,.21,.026,.13,teal);
  box(0,1.835,.973,.055,.035,.012,yellow);
  rod([-.17,1.45,.85],[-.23,1.32,.91],.066,shirt,6);
  rod([-.23,1.32,.91],[-.21,1.23,1.13],.045,skin,6);
  sphere(-.21,1.23,1.14,.048,.040,.055,skin,8,4,true);
 }
 function lemonadeServingArm(){
  const {shirt,skin,cream}=lemonadeColors;
  // Local shoulder pivot; renderer supplies pitch and yaw.
  rod([0,0,0],[.035,-.14,.08],.066,shirt,6);
  rod([.035,-.14,.08],[.015,-.22,.32],.045,skin,6);
  sphere(.015,-.22,.33,.048,.044,.055,skin,8,4,true);
  cylinder(.015,-.24,.377,.035,.049,.115,cream,8);
  cylinder(.015,-.125,.377,.049,.049,.012,'#e2b958',8);
 }
 const lemonadeWorkerVisible=(building,park,services)=>services?.serviceAge?.(building)!=null;
 const lemonadeDetail={
  bounds:{height:1.45,radius:2.55},
  static:{build:lemonadeEquipment},
  attachments:[
   {build:lemonadeAttendant,visible:lemonadeWorkerVisible},
   {build:lemonadeServingArm,visible:lemonadeWorkerVisible,rest:true,anchor:{x:.17,y:1.45,z:.85},
    pose(out,building,park,minutes,services){
     const age=services?.serviceAge?.(building);
     const serving=age>=0&&age<1.6?Math.sin(Math.PI*age/1.6):0;
     out.pitch=-.50*serving-.025*Math.sin(minutes*.65);
     out.yaw=.12*serving;
    }},
   {variant(building){const price=ParkModel.guestPrice(building)??ParkModel.items[building.id]?.service?.price;return Number.isFinite(price)?'$'+price.toFixed(2):null},
    build(price){shopSign(price,.54,1.83,1.539,.40,.115,'#264b49')}},
   {build:lemonadeFitout}
  ]
 };
 function lemonadeKiosk(x,z,part,paving){
  const yellow=surface('#f6d24c','plastic'),cream=surface('#fff2c9','plastic'),teal=surface('#409c91','paintedMetal');
  if(part!=='track'){
   if(!paving)disk(x,z,1.92,1.92,'#78b64e');
   geo.taperedCylinder(x,.05,z,1.19,1.26,.18,teal,16);
   geo.taperedCylinder(x,.23,z,1.26,1.43,.76,yellow,20);
   servingShell(x,z,1.43,1.65,.99,1.11,yellow);
   box(x,.99,z-.55,1.35,1.10,.12,'#506d53');
   for(const side of [-1,1])box(x+side*.78,.99,z+1.27,.12,1.10,.16,teal);
   counter(x,z+1.45,.99,1.70,'#3b8e82');
   const cx=x,cy=.62,cz=z+1.43,r=.31;
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
    tri([cx,cy,cz],[cx+r*Math.cos(a),cy+r*Math.sin(a),cz],[cx+r*Math.cos(b),cy+r*Math.sin(b),cz],'#fff4cb');
    tri([cx,cy,cz+.012],[cx+.25*Math.cos(a+.035),cy+.25*Math.sin(a+.035),cz+.012],[cx+.25*Math.cos(b-.035),cy+.25*Math.sin(b-.035),cz+.012],'#e8af29');
   }
   box(x,1.13,z+.45,.65,.37,.32,'#fff1c9');
  }
  if(part!=='station'){
   geo.taperedCylinder(x,2.10,z,1.65,1.73,.37,yellow,20);
   geo.taperedCylinder(x,2.47,z,1.80,1.84,.13,cream,20);
   geo.taperedCylinder(x,2.60,z,1.84,1.57,.22,cream,20);
   geo.taperedCylinder(x,2.82,z,1.57,1.34,.15,teal,20);
   const sx=x+.50,sz=z-.35,colors=['#fff4d2','#e76956'];
   for(let i=0;i<6;i++)geo.taperedCylinder(sx,2.94+i*.17,sz,.16,.16,.17,surface(colors[i%2],'plastic'),8);
   const p=[sx,3.96,sz],q=[sx+.57,4.38,sz+.06];
   for(let i=0;i<4;i++){
    const at=t=>p.map((v,k)=>v+(q[k]-v)*t);
    geo.smoothRod(at(i/4),at((i+1)/4),.16,surface(colors[i%2],'plastic'),8);
   }
   geo.ellipsoid(sx,3.96,sz,.16,.16,.16,surface('#fff4d2','plastic'),8,4);
   const axis=q.map((v,i)=>v-p[i]),len=Math.hypot(...axis),u=axis.map(v=>v/len);
   const tip=q.map((v,i)=>v+u[i]*.012),side=[-u[1],u[0],0],sn=Math.hypot(...side),s=side.map(v=>v/sn);
   const f=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]];
   for(let i=0;i<8;i++){
    const at=(a,r)=>tip.map((v,k)=>v+r*(s[k]*Math.cos(a)+f[k]*Math.sin(a)));
    const a=i*Math.PI/4,b=(i+1)*Math.PI/4;
    quad(at(a,.16),at(b,.16),at(b,.11),at(a,.11),'#fff4d2');
    tri(tip,at(a,.11),at(b,.11),'#573e38');
   }
   kioskLamp(x,z+1.72,2.08);
  }
 }
 // Independent static attraction model, centered on its authored 8 × 6 footprint.
 function spaceScienceCenter(x,z){
  const white=surface('#e8edf3','concrete'),navy=surface('#24394f','paintedMetal'),blue=surface('#507e9c','glass'),silver=surface('#b8c9d8','paintedMetal'),cyan='#72d6e7',gold='#f5bd68';
  box(x,.025,z,15.76,.14,11.76,white);
  box(x,.165,z-.65,14.6,3.15,8.8,white);
  box(x,3.315,z-.65,14.88,.28,9.08,navy);
  for(const side of [-1,1]){
   box(x+side*6.6,.165,z+3.65,1.6,2.72,2.75,white);
   box(x+side*6.6,2.885,z+3.65,1.75,.19,2.9,navy);
   for(let i=0;i<4;i++){
    const X=x+side*(2.0+i*1.28);
    box(X,.65,z+3.77,1.12,1.8,.11,blue);
    box(X,2.49,z+3.83,1.18,.10,.16,cyan);
   }
   for(let i=0;i<4;i++){
    const Z=z-3.9+i*2.0;
    box(x+side*7.32,.75,Z,.08,1.60,1.60,blue);
    box(x+side*7.39,.75,Z,.07,1.60,.07,silver);
   }
  }
  box(x,.165,z+4.27,3.65,2.87,2.5,navy);
  box(x,.28,z+5.54,2.55,2.31,.08,blue);
  for(const X of [-1.28,0,1.28])box(x+X,.28,z+5.61,.10,2.31,.10,silver);
  box(x,2.65,z+5.38,3.88,.15,1.0,white);
  box(x,2.91,z+5.48,3.3,.43,.12,navy);
  for(const [X,Y,r] of [[-.84,3.12,.12],[0,3.16,.18],[.84,3.12,.12]])sphere(x+X,Y,z+5.57,r,r,.045,gold,8,5);
  cylinder(x+1.1,3.59,z-1.35,3.4,3.4,.23,silver,24);
  sphere(x+1.1,3.82,z-1.35,3.18,2.9,3.18,blue,24,12);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   for(let j=0;j<5;j++){
    const t=j*Math.PI/10,u=(j+1)*Math.PI/10;
    const pt=v=>[x+1.1+3.2*Math.cos(v)*Math.cos(a),3.82+2.92*Math.sin(v),z-1.35+3.2*Math.cos(v)*Math.sin(a)];
    rod(pt(t),pt(u),.035,silver,5);
   }
  }
  // Rocket monument and ringed planet, away from the public entrance.
  const rx=x-5.1,rz=z+4.45;
  cylinder(rx,.165,rz,.72,.72,.22,navy,16);
  cylinder(rx,.385,rz,.38,.42,3.4,white,16);
  cylinder(rx,3.785,rz,.42,.34,.43,navy,16);
  cylinder(rx,4.215,rz,.34,0,1.02,silver,16);
  for(let i=0;i<3;i++){
   const a=i*2*Math.PI/3,c=Math.cos(a),s=Math.sin(a);
   tri([rx+.35*c,.45,rz+.35*s],[rx+.8*c,.45,rz+.8*s],[rx+.39*c,1.6,rz+.39*s],navy);
   tri([rx+.39*c,1.6,rz+.39*s],[rx+.8*c,.45,rz+.8*s],[rx+.35*c,.45,rz+.35*s],navy);
  }
  sphere(rx,3.05,rz+.405,.17,.19,.06,blue,10,6);
  const px=x+5.05,pz=z+4.4;
  cylinder(px,.165,pz,.82,.82,.20,navy,16);
  cylinder(px,.365,pz,.16,.16,1.14,silver,12);
  sphere(px,1.73,pz,.61,.61,.61,gold,18,10);
  for(let i=0;i<24;i++){
   const pt=(j,r)=>{const a=j*Math.PI/12;return [px+r*Math.cos(a),1.73+r*.36*Math.sin(a),pz+r*.93*Math.sin(a)]};
   quad(pt(i,.72),pt(i+1,.72),pt(i+1,1.04),pt(i,1.04),silver);
   quad(pt(i,1.04),pt(i+1,1.04),pt(i+1,.72),pt(i,.72),silver);
  }
 }
 // Generic open-air hedge art uses the authoritative walk-through grid.
 function hedgeMaze(x,z,item,part){
  const {layout}=item.service.walkthrough,w=item.w,h=item.h;
  // Match Trimmed hedge / Long hedge foliage, with a slightly brighter body.
  const grass=surface('#8dcd58','meadow'),body=surface('#51965a','foliage');
  const crowns=['#6cac63','#72ad65','#619f59'].map(c=>surface(c,'foliage'));
  if(part==='station'){box(x,.015,z,w*2,.055,h*2,grass);return;}
  if(part!=='track')box(x,.015,z,w*2,.055,h*2,grass);
  // Narrow straight runs extend to the shared cell edge only where connected.
  // At bends/junctions the local rectangle widens to maintain continuous joins.
  // Neither paving nor hedge geometry changes the authored corridor graph.
  function bounds(r,c,kind,half){
   const same=(R,C)=>layout[R]?.[C]===kind;
   const left=same(r,c-1)?1:half,right=same(r,c+1)?1:half;
   const back=same(r-1,c)?1:half,front=same(r+1,c)||(kind==='.'&&r===h-1)?1:half;
   return {dx:(right-left)/2,dz:(front-back)/2,width:left+right,depth:back+front};
  }
  for(let r=0;r<h;r++)for(let c=0;c<w;c++){
   const X=x+2*c+1-w,Z=z+2*r+1-h;
   if(layout[r][c]==='#'){
    const {dx,dz,width,depth}=bounds(r,c,'#',.72);
    box(X+dx,.055,Z+dz,width,1.44,depth,body);
    geo.beveledBox(X+dx,1.46,Z+dz,width,.28,depth,crowns[(r+c)%3],.09);
   }else{
    const {dx,dz,width,depth}=bounds(r,c,'.',.68);
    box(X+dx,.071,Z+dz,width,.025,depth,surface((r+c)%2?'#e2d1ad':'#d9c7a2','gardenPath'));
   }
  }
  // Gateway posts flank the same central entry used by visitors.
  const front=z+h-.25;
  for(const d of [-1,1])box(x+d*1.19,.055,front,.27,2.14,.38,'#766345');
  box(x,2.1,front,2.65,.22,.44,'#766345');
  box(x,1.96,front+.25,1.42,.28,.08,'#51965a');
 }
 // Static fenced court; the single rally ball is a reusable motion mesh.
 function tennisCourt(x,z){
  const green=surface(palette.grass,'meadow'),blue=surface('#598ca3','concrete');
  const line='#e9eee3',metal=surface('#6e8790','paintedMetal'),wire='#9baeb2';
  box(x,.015,z,14,.055,22,green);box(x,.071,z,9.6,.025,17.4,blue);
  const stripe=(X,Z,W,D)=>box(x+X,.097,z+Z,W,.012,D,line);
  for(const X of [-4.25,4.25])stripe(X,0,.065,16);
  for(const Z of [-8,8,-4,4])stripe(0,Z,8.56,.065);
  stripe(0,0,.065,8);stripe(0,0,8.56,.065);
  for(const X of [-4.8,4.8])box(x+X,.07,z,.13,1.14,.13,metal);
  box(x,.96,z,9.6,.07,.075,line);
  for(let i=0;i<=24;i++)box(x-4.8+i*.4,.23,z,.022,.74,.025,'#435b63');
  for(let i=0;i<4;i++)box(x,.26+i*.19,z,9.6,.022,.025,'#435b63');
  function fence(ax,az,bx,bz){
   const length=Math.hypot(bx-ax,bz-az),n=Math.ceil(length/1.2);
   const at=(t,y)=>[x+ax+(bx-ax)*t,y,z+az+(bz-az)*t];
   const post=t=>{const p=at(t,.07);box(p[0],p[1],p[2],.11,2.40,.11,metal)};
   for(let j=0;j<=n;j++)if(j===0||j===n||j%2===0)post(j/n);
   rod(at(0,2.42),at(1,2.42),.038,metal,4);
   rod(at(0,.14),at(1,.14),.025,metal,4);
   for(let j=0;j<n;j++)for(let row=0;row<3;row++){
    const a=j/n,b=(j+1)/n,y=.15+row*.75;
    rod(at(a,y),at(b,y+.75),.013,wire,4);
    rod(at(a,y+.75),at(b,y),.013,wire,4);
   }
  }
  fence(-6.86,-10.86,6.86,-10.86);fence(-6.86,-10.86,-6.86,10.86);
  fence(6.86,-10.86,6.86,10.86);fence(-6.86,10.86,-1.12,10.86);fence(1.12,10.86,6.86,10.86);
  box(x,.071,z+10.35,2.15,.026,1.25,surface('#bfc5b6','concrete'));
 }
 let rallyBall,ballUpload;
 const tennisMotion={source:'service',cosmetic:true,prepare:make=>{ballUpload=make;},
  draw(mesh,_b,record,tint,_instance,animate=true,visible){
   const pair=record?.pair;if(pair?.phase!=='playing'||!ballUpload)return;
   const {x,y,z}=pair.ball;if(visible&&!visible(x,y,z,.5))return;
   rallyBall??=ballUpload(()=>sphere(0,0,0,.13,.13,.13,'#d5ed65',8,4));
   mesh(rallyBall,0,-1,0,undefined,tint,{x,y,z,side:[1,0,0],up:[0,1,0],forward:[0,0,1]});
  }};
  return {kiosk,models:{
   tennis_court:{ground:'authored',build:({x,z})=>tennisCourt(x,z),motion:tennisMotion},
   hedge_maze:{build:({x,z,item,part})=>hedgeMaze(x,z,item,part)},
   space_science_center:{build:({x,z})=>spaceScienceCenter(x,z)},
   restaurant:{build:({x,z,part})=>restaurant(x,z,part)},
   balloon_shop:{build:({x,z,part})=>balloonShop(x,z,part)},
   umbrella_shop:{build:({x,z})=>umbrellaShop(x,z)},
   burger:{build:({x,z,part,paving})=>burger(x,z,part,paving)},
   lemonadeKiosk:{build:({x,z,part,paving})=>lemonadeKiosk(x,z,part,paving),immersive:lemonadeDetail}
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkShopModels;

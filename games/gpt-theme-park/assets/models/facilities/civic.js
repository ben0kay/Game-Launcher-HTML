'use strict';
const ParkCivicFacilityModels=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../library/architecture/shells.js');
 const fixtures=typeof ParkModelFixtures!=='undefined'?ParkModelFixtures:require('../library/architecture/fixtures.js');
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../library/vegetation.js');
 const railings=typeof ParkModelRailings!=='undefined'?ParkModelRailings:require('../library/railings.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../library/signage.js');
 function create(geo,ParkModel){
  const {tri,quad,box,cylinder,sphere,rod,surface}=geo;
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
  signage.welfareText(geo,x-2.65,3.73,z-1.68,'ECO',.068);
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
    fixtures.ventUnit(geo,x+cx,z+b,z+(b+.89),{body:[4.47,2.4,.62,1.75,stone],cap:[5.09,2.48,.12,1.83,navy],slat:[4.55,.10,2.05,.036,.045,navy],count:5});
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
  return {medicalStretcher,models:{
   security_camera:{build:({x,z,b,preview})=>securityCamera(x,z,!b||preview||ParkModel.constructing(b)),motion:cameraMotion},
   trauma_centre:{build:({x,z})=>traumaCentre(x,z)},
   security_office:{build:({x,z})=>securityOffice(x,z)},
   security_office_legacy:{build:({x,z})=>securityOfficeLegacy(x,z)},
   recycling_centre:{build:({x,z})=>recyclingCentre(x,z)}
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkCivicFacilityModels;

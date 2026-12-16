'use strict';
const ParkRecyclingCentreModel=(()=>{
 const windowArt=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../../../../models/library/architecture/doors.js');
 const shells=typeof ParkModelShells!=='undefined'?ParkModelShells:require('../../../../models/library/architecture/shells.js');
 const railings=typeof ParkModelRailings!=='undefined'?ParkModelRailings:require('../../../../models/library/railings.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 function create(geo,ParkModel){
  const {tri,quad,box,cylinder,sphere,rod,surface}=geo;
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
  return {recycling_centre:{build:({x,z})=>recyclingCentre(x,z)}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkRecyclingCentreModel;

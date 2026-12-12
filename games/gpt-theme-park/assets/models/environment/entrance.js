'use strict';
const ParkEntranceModels=(()=>{
 function create(geo,ParkModel,lamp,flower,contactPatch){
 const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=geo;
 // Each leaf is authored in hinge-local coordinates. 0 = shut, 1 = folded open.
 // Today the entrance is always open; a future gate controller can supply a pose.
 function gateLeafPose(x,z,side,open=1,width=4.05){
  const angle=Math.PI*Math.max(0,Math.min(1,open)),c=Math.cos(angle),s=Math.sin(angle);
  return {width,point:(u,y,v=0)=>[x+side*u*c+v*s,y,z-u*s+side*v*c]};
 }
 function gateLeaf(x,z,side,open=1){
  const {width,point}=gateLeafPose(x,z,side,open);
  const iron='#28565f',gold='#d4ac61';
  const bar=(u,y,U,Y,r,col,v=0)=>rod(point(u,y,v),point(U,Y,v),r,col,6);
  const top=u=>3.75+.80*Math.sin(u/width*Math.PI/2);
  bar(0,.22,width,.22,.105,iron);
  bar(0,.95,width,.95,.075,iron);
  bar(0,.22,0,top(0),.11,iron);
  bar(width,.22,width,top(width),.10,iron);
  for(let i=0;i<9;i++){
   const u=width*i/8,U=width*(i+1)/8;
   if(i<8)bar(u,top(u),U,top(U),.095,iron);
   if(i>0&&i<8){
    bar(u,.25,u,top(u)-.04,.055,iron);
    const q=point(u,top(u)+.10);
    cylinder(q[0],q[1]-.06,q[2],.095,0,.23,gold,6);
   }
  }
  // Decorative diamonds and gold accents stay attached to the moving leaf.
  for(const u of [width*.28,width*.72]){
   const w=.34,y=2.10,h=.48;
   bar(u-w,y,u,y+h,.055,gold);bar(u,y+h,u+w,y,.055,gold);
   bar(u+w,y,u,y-h,.055,gold);bar(u,y-h,u-w,y,.055,gold);
  }
  bar(.12,.52,width-.12,.52,.045,gold);
  for(const y of [.52,3.12])cylinder(x,y,z,.14,.14,.21,gold,10);
 }
 // A solid, layered elliptical arch; built with the existing static mesh primitives.
 function entranceArch(x,z,span,rise,spring){
  const point=(a,outer,Z)=>[x+(span+outer)*Math.cos(a),spring+(rise+outer)*Math.sin(a),Z];
  const stone='#efd9b2',teal='#397b83',gold='#d4ac61';
  for(let i=0;i<32;i++){
   const a=Math.PI*i/32,b=Math.PI*(i+1)/32,front=z+.66,back=z-.66;
   for(const Z of [front,back]){
    const ring=(r,R,offset,col)=>quad(point(a,r,Z+offset),point(b,r,Z+offset),point(b,R,Z+offset),point(a,R,Z+offset),col);
    const off=Z===front?.035:-.035;
    ring(-.32,.32,0,stone);ring(-.32,-.22,off,gold);ring(.13,.32,off,teal);
   }
   for(const r of [-.32,.32])quad(point(a,r,front),point(a,r,back),point(b,r,back),point(b,r,front),r>0?teal:stone);
  }
 }
 function grandEntrance(x,z){
  const stone='#ebd9b5',base='#ae9476',teal='#397b83',gold='#d4ac61',roofColor='#d85f54';
  for(const side of [-1,1]){
   const X=x+side*5.45;
   cylinder(X,.04,z,1.43,1.43,.40,base,16);
   cylinder(X,.44,z,1.23,1.23,5.45,stone,16);
   for(const y of [.65,4.52,5.55])cylinder(X,y,z,1.29,1.29,.18,gold,16);
   for(const face of [-1,1]){
    box(X,1.05,z+face*1.20,.78,3.22,.10,teal);
    box(X,1.19,z+face*1.26,.52,2.94,.04,stone);
    box(X,4.66,z+face*1.24,.86,.64,.10,teal);
    box(X,4.81,z+face*1.31,.53,.33,.06,gold);
   }
   cylinder(X,5.89,z,1.40,1.40,.28,teal,16);
   cylinder(X,6.17,z,1.32,1.32,.14,gold,16);
   cylinder(X,6.31,z,1.14,1.14,1.36,stone,16);
   cylinder(X,7.67,z,1.34,1.34,.22,teal,16);
   cylinder(X,7.89,z,1.42,.78,.70,roofColor,16);
   cylinder(X,8.59,z,.78,.12,.98,roofColor,16);
   cylinder(X,9.57,z,.19,.11,.26,gold,8);
   rod([X,9.80,z],[X,10.58,z],.045,gold,6);
   // Pennants are real geometry on the tower poles.
   tri([X,10.53,z],[X+side*.83,10.30,z],[X,10.04,z],side===-1?palette.red:palette.teal);
   tri([X,10.53,z],[X,10.04,z],[X+side*.83,10.30,z],side===-1?palette.red:palette.teal);
   gateLeaf(x+side*4.05,z+1.36,-side,1);
  }
  entranceArch(x,z,5.45,2.95,4.90);
  // Suspended marquee and central sun crest, clear of the pedestrian route.
  box(x,6.02,z,5.80,1.12,.82,teal);
  for(const face of [-1,1]){
   box(x,6.15,z+face*.44,5.48,.86,.08,gold);
   box(x,6.24,z+face*.50,5.20,.68,.06,teal);
   for(let i=0;i<7;i++){
    const X=x+(i-3)*.70,Y=6.56;
    sphere(X,Y,z+face*.57,.16,.16,.08,i%2?stone:gold,8,5);
   }
  }
  cylinder(x,7.92,z,.42,.42,.16,gold,12);
  sphere(x,8.35,z,.49,.49,.37,gold,12,8);
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4;
   rod([x+.48*Math.cos(a),8.35+.48*Math.sin(a),z],[x+.76*Math.cos(a),8.35+.76*Math.sin(a),z],.075,gold,6);
  }
  for(const side of [-1,1]){lamp(x+side*10.6,z+1.38);flower(x+side*10.6,z+.95)}
 }
 // Permanent park perimeter: one cached land mesh; independent of construction hoarding.
 // Keep the existing boundary offsets and width so purchased land and gate access stay unchanged.
 function perimeter(segments,contactRadius=0){
  const style={thickness:.85,spacing:5,base:'#b49b7d',stone:'#e1cba3',panel:'#f0dbb4',teal:'#397b83',gold:'#d4ac61',pillar:'#ebd9b5'};
  const posts=new Set();
  const wall=(x,z,len,alongX)=>{
   const band=(y,h,depth,color,length=len,offset=0)=>!contactRadius&&box(x+(alongX?offset:0),y,z+(alongX?0:offset),alongX?length:depth,h,alongX?depth:length,color);
   band(0,.38,.97,style.base);
   band(.38,4.02,style.thickness,style.stone);
   band(.43,.16,.98,style.gold);
   band(4.10,.17,.96,style.gold);
   band(4.40,.32,1.00,style.teal);
   band(4.72,.14,1.07,style.gold);
   const sections=Math.max(1,Math.ceil(len/style.spacing)),bay=len/sections;
   for(let i=0;i<sections;i++){
    // A shallow raised sandstone panel reads on both sides without separate face meshes.
    if(bay>1.45)band(.88,2.95,.89,style.panel,bay-1.18,-len/2+(i+.5)*bay);
   }
   for(let i=0;i<=sections;i++){
    const v=-len/2+i*bay,X=x+(alongX?v:0),Z=z+(alongX?0:v);
    const key=Math.round(X*20)+':'+Math.round(Z*20);
    if(posts.has(key))continue;
    posts.add(key);
    if(contactRadius){contactPatch(X,Z,contactRadius,contactRadius,-.79);continue}
    box(X,0,Z,1.02,.45,1.02,style.base);
    box(X,.45,Z,.94,4.36,.94,style.pillar);
    box(X,.70,Z,1.00,.14,1.00,style.gold);
    box(X,4.81,Z,1.13,.21,1.13,style.teal);
    box(X,5.02,Z,1.04,.12,1.04,style.gold);
    cylinder(X,5.14,Z,.53,.18,.32,style.teal,8);
    cylinder(X,5.46,Z,.19,.10,.14,style.gold,8);
   }
  };
  const T=ParkModel.TILE;
  for(const {alongX,line,side,start,end} of segments){
   const center=(start+end)*T/2,edge=line*T+side*.63;
   wall(alongX?center:edge,alongX?edge:center,(end-start)*T+1.28,alongX);
  }
 }
 return {gateLeafPose,gateLeaf,grandEntrance,perimeter};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkEntranceModels;

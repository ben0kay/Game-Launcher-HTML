'use strict';
const ParkSpaceScienceCenterModel=(()=>{
 function create(geo){
  const {palette,tri,quad,box,cylinder,sphere,rod,surface}=geo;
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
  return {build:({x,z})=>spaceScienceCenter(x,z)};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSpaceScienceCenterModel;

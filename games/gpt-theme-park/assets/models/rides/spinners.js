'use strict';
const ParkSpinnerModels=(()=>{
 function create(geo,ParkModel){
 const {palette,disk,cylinder,rod,box,sphere,quad,tri}=geo;
 function carouselBase(x,z){disk(x+.3,z+.25,3.85,3.7,'#78b64e');cylinder(x,.05,z,3.8,3.8,.23,palette.edge,48)}
 function carousel(x,z){
 cylinder(x,.28,z,3.55,3.55,.20,palette.gold,48);
 cylinder(x,.48,z,.48,.48,3.05,palette.teal,24);cylinder(x,.48,z,1.0,.75,.20,palette.cream,24);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,X=x+Math.cos(a)*2.5,Z=z+Math.sin(a)*2.5,col=i%2?palette.blue:palette.red;
 rod([X,.52,Z],[X,3.65,Z],.07,palette.gold,12);if(i===0){box(X,.48,Z,.94,.10,1.06,palette.teal);for(const side of [-1,1])box(X+side*.49,.58,Z,.07,.39,1.06,palette.gold);box(X,.58,Z-.50,.94,.39,.07,palette.teal);continue}sphere(X,1.2,Z,.55,.37,.36,col);sphere(X+.31,1.53,Z,.25,.34,.24,col);sphere(X+.5,1.65,Z,.20,.16,.21,palette.cream)}
 for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;const p=[x+3.45*Math.cos(a),3.4,z+3.45*Math.sin(a)],q=[x+3.45*Math.cos(b),3.4,z+3.45*Math.sin(b)],P=[x+1.8*Math.cos(a),4.55,z+1.8*Math.sin(a)],Q=[x+1.8*Math.cos(b),4.55,z+1.8*Math.sin(b)];const col=i%4<2?palette.red:palette.cream;quad(p,P,Q,q,col);tri([x,5.15,z],Q,P,col)}
 cylinder(x,3.27,z,3.5,3.5,.14,palette.gold,48);for(let i=0;i<24;i++){let a=i*Math.PI/12;sphere(x+3.44*Math.cos(a),3.25,z+3.44*Math.sin(a),.13,.13,.13,palette.cream,10,6)}
 sphere(x,5.2,z,.30,.35,.30,palette.gold);
 }
 function roundaboutSwings(x,z,item){
  cylinder(x,2.48,z,.96,.42,.28,'#efa758',18);
  for(const [i,slot] of item.ride.slots.entries()){
   const X=x+slot.x,Z=z+slot.z,color=['#e76869','#62acd4','#f5bd54','#74bd90'][i];
   rod([x,2.53,z],[X,2.53,Z],.078,'#3f7a85',7);
   for(const side of [-1,1]){
    const u=slot.z*.16*side,v=-slot.x*.16*side;
    rod([X+u,2.53,Z+v],[X+u,.59,Z+v],.027,'#a4b8bc',5);
   }
   box(X,.47,Z,.62,.14,.62,color);
   box(X-slot.x*.16,.61,Z-slot.z*.16,.19,.29,.19,color);
  }
 }
 function roundaboutBase(x,z){
  cylinder(x,.04,z,2.5,2.47,.13,'#68aab0',28);
  cylinder(x,.18,z,.17,.15,2.41,'#557e91',12);
 }
 function spinner(base,moving){
  function pivot(f){return [(f.x+f.w/2)*2,(f.z+f.h/2)*2]}
  function preview(b){
   const item=ParkModel.items[b.id],f=ParkModel.footprint(b.id,b.x,b.z,b.rot);
   const [x,z]=pivot(f);
   moving(x,z,item);
  }
  return {
   build({x,z,item,part}){(part==='track'?moving:base)(x,z,item)},
   preview,
   motion:{
    build:preview,
    draw(mesh,b,r,tint,instance){
     const f=ParkModel.footprint(b.id,b.x,b.z,b.rot);
     mesh(instance,0,-1,b.rot*Math.PI/2+(r?.angle||0),pivot(f),tint);
    }
   }
  };
 }
 return {carousel:spinner(carouselBase,carousel),mini_roundabout:spinner(roundaboutBase,roundaboutSwings)};

 }
 return {create};
})();

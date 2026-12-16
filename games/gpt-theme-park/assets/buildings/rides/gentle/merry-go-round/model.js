'use strict';
const ParkCarouselLocalModel=(()=>{
 function create(geo,ParkModel,ParkRides){
 const {palette,disk,cylinder,rod,box,sphere,quad,tri}=geo;
 function carouselBase(x,z){disk(x+.10,z+.15,3.85,3.7,'#78b64e');cylinder(x,.05,z,3.8,3.8,.23,palette.edge,48)}
 function carousel(x,z){
 cylinder(x,.28,z,3.55,3.55,.20,palette.gold,48);
 cylinder(x,.48,z,.48,.48,3.05,palette.teal,24);cylinder(x,.48,z,1.0,.75,.20,palette.cream,24);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,X=x+Math.cos(a)*2.5,Z=z+Math.sin(a)*2.5,col=i%2?palette.blue:palette.red;
 rod([X,.52,Z],[X,3.65,Z],.07,palette.gold,12);if(i===0){box(X,.48,Z,.94,.10,1.06,palette.teal);for(const side of [-1,1])box(X+side*.49,.58,Z,.07,.39,1.06,palette.gold);box(X,.58,Z-.50,.94,.39,.07,palette.teal);continue}sphere(X,1.2,Z,.55,.37,.36,col);sphere(X+.31,1.53,Z,.25,.34,.24,col);sphere(X+.5,1.65,Z,.20,.16,.21,palette.cream)}
 for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;const p=[x+3.45*Math.cos(a),3.4,z+3.45*Math.sin(a)],q=[x+3.45*Math.cos(b),3.4,z+3.45*Math.sin(b)],P=[x+1.8*Math.cos(a),4.55,z+1.8*Math.sin(a)],Q=[x+1.8*Math.cos(b),4.55,z+1.8*Math.sin(b)];const col=i%4<2?palette.red:palette.cream;quad(p,P,Q,q,col);tri([x,5.15,z],Q,P,col)}
 cylinder(x,3.27,z,3.5,3.5,.14,palette.gold,48);for(let i=0;i<24;i++){let a=i*Math.PI/12;sphere(x+3.44*Math.cos(a),3.25,z+3.44*Math.sin(a),.13,.13,.13,palette.cream,10,6)}
 sphere(x,5.14,z,.30,.35,.30,palette.gold);
 }
 return {carousel:ParkSpinnerModels.create(ParkModel,ParkRides,carouselBase,carousel)};
 }
 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkCarouselLocalModel;

'use strict';
const ParkUmbrellaShopModel=(()=>{
 function create(geo,ParkModel){
  const {tri,box,rod,roof}=geo;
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
  return {build:({x,z})=>umbrellaShop(x,z)};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkUmbrellaShopModel;

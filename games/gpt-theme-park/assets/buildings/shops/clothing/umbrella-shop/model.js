'use strict';
const ParkUmbrellaShopModel=(()=>{
 const L=typeof ParkUmbrellaShopInterior!=='undefined'?ParkUmbrellaShopInterior:require('./interior.js');
 const props=typeof ParkModelProps!=='undefined'?ParkModelProps:require('../../../../models/library/props.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../../../../models/library/architecture/doors.js');
 const signs=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 const stock=Object.freeze(['#e85c66','#4a95e2','#f1c74e','#57ad7f','#a875ce','#ec914d','#e994ba','#344c69']);
 const palettes=Object.freeze([stock,Object.freeze([...stock].reverse())]);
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
  const C=L.counter;
  box(x,.153,z,3.04,.012,3.12,'#e5d8bc');
  // Tiled floor (one quad per tile), mat, warm trim and counter signage.
  for(let iz=0;iz<6;iz++)for(let ix=0;ix<6;ix++){
   const X=x+(ix-2.5)*.49,Z=z+(iz-2.5)*.50,Y=.166;
   geo.quad([X-.239,Y,Z-.244],[X-.239,Y,Z+.244],[X+.239,Y,Z+.244],[X+.239,Y,Z-.244],(ix+iz)%2?'#e8dbc0':'#d9c9ab');
  }
  box(x,.167,z+1.31,1.20,.012,.36,'#536d79');
  for(const side of [-1,1]){box(x+side*1.452,.174,z,.045,.12,3.02,navy);
   box(x+side*1.452,1.58,z,.04,.065,3.02,'#d6ac62');}
  box(x+C.x,L.floor,z+C.z,C.width,.82,C.depth-.04,navy);
  box(x+C.x,L.floor+.82,z+C.z,C.width+.02,.06,C.depth,'#d8bb8f');
  props.cashRegister(geo,[x+.53,L.floor+.88,z+C.z],{dark:navy,cream});
  doors.openDouble(geo,x,L.floor,z+1.52,{frame:navy,foldBack:true});
  box(x+C.x,L.floor+.16,z+C.z+C.depth/2+.01,C.width-.18,.055,.025,gold);
  box(x-.49,L.floor+.88,z+C.z,.32,.035,.21,'#ebdfc6');
  signs.shopText(geo,'PAY HERE',x,L.floor+.43,z+C.z+C.depth/2+.025,.93,.13,cream,signs.fullAlphabet);
  box(x,1.91,z-1.35,1.10,.30,.065,navy);
  signs.shopText(geo,'RAIN SHOP',x,1.995,z-1.313,.92,.125,cream,signs.fullAlphabet);
  for(const Z of [-.60,.80]){
   box(x,2.27,z+Z,.62,.055,.23,navy);
   box(x,2.245,z+Z,.53,.025,.17,geo.surface('#fff1ca','emissive'));
  }
  for(const [i,R] of L.racks.entries())props.umbrellaRack(geo,[x+R.x,L.floor,z+R.z],{width:R.width,depth:R.depth,outerSide:Math.sign(R.x),colors:palettes[i]});
  for(const [i,D] of L.displays.entries())props.umbrellaShowcase(geo,[x+D.x,L.floor,z+D.z],{width:D.width,depth:D.depth,outerSide:Math.sign(D.x),colors:i?['#4a95e2','#57ad7f']:['#e85c66','#f1c74e']});
  box(x,2.325,z,3.54,.16,3.45,navy);
  roof(x,2.485,z,3.50,3.40,.46,aqua);
  for(let i=0;i<8;i++)box(x-1.40+i*.40,2.13,z+1.60,.39,.11,.51,i%2?cream:aqua);
  box(x,2.48,z+1.64,2.34,.52,.18,navy);
  // Readable fascia and the original colorful rooftop canopy.
  signs.shopText(geo,'UMBRELLAS',x+.15,2.64,z+1.742,1.65,.18,cream,signs.fullAlphabet);
  const signZ=z+1.77,emblemX=x-.91;
  rod([emblemX,2.59,signZ],[emblemX,2.81,signZ],.017,gold,4);
  for(let i=0;i<6;i++){
   const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
   tri([emblemX,2.76,signZ],[emblemX+.13*Math.cos(a),2.76+.075*Math.sin(a),signZ],[emblemX+.13*Math.cos(b),2.76+.075*Math.sin(b),signZ],gold);
  }
  rod([x,2.90,z],[x,3.58,z],.04,navy,5);
  const colors=['#e85c66','#4a95e2','#f1c74e','#57ad7f'];
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,b=(i+1)*Math.PI/4;
   tri([x,3.58,z],[x+.66*Math.cos(b),3.30,z+.66*Math.sin(b)],[x+.66*Math.cos(a),3.30,z+.66*Math.sin(a)],colors[i%colors.length]);
  }
 }
  const immersive={bounds:{height:1.2,radius:2.7},attachments:[
   {build:props.attendantBodyBuilder(geo),sharedMesh:true,anchor:L.worker,rest:true},
   {build:()=>{props.attendantUniform(geo,{vest:'#405b79',cap:'#63b8c5'});props.attendantIdleArm(geo)},anchor:L.worker,rest:true}
   ,...L.racks.map((R,i)=>({build:()=>props.umbrellaRackStock(geo,[0,0,0],{colors:palettes[i],outerSide:Math.sign(R.x),extra:true}),anchor:{x:R.x,y:L.floor,z:R.z},rest:true}))
   ,...[-1,1].map((side,i)=>({build:()=>{
     props.umbrellaStand(geo,[side*1.02,L.floor,-1.15],{colors:palettes[i]});
     for(const [j,Z] of [-.08,.83].entries())props.openUmbrella(geo,[side*1.42,1.94,Z],{side:-side,radius:.31,rise:.15,shaft:.02,colors:j?['#ef8cb4','#f1c74e','#63b8c5','#a875ce']:i?['#4a95e2','#57ad7f']:['#e85c66','#f1c74e']});
    },rest:true}))
  ]};
  return {build:({x,z})=>umbrellaShop(x,z),immersive};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkUmbrellaShopModel;

'use strict';
const ParkDecorModels=(()=>{
 const fountainModel=typeof ParkStoneFountainModel!=='undefined'?ParkStoneFountainModel:require('../buildings/scenery/water/stone-fountain/model.js');
 const grand_fountainModel=typeof ParkGrandFountainModel!=='undefined'?ParkGrandFountainModel:require('../buildings/scenery/water/grand-fountain/model.js');
 const lily_pondModel=typeof ParkLilyPondModel!=='undefined'?ParkLilyPondModel:require('../buildings/scenery/water/lily-pond/model.js');
 const parkBin=typeof ParkParkBinModel!=='undefined'?ParkParkBinModel:require('../buildings/facilities/waste/park-bin/model.js');
 function create(geo,tools){
  const bin=parkBin.create(geo);
  const {rgb,palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface,materials,vertexCount}=geo;
 function lamp(x,z){cylinder(x,.03,z,.19,.14,.15,palette.dark,8);rod([x,.15,z],[x,1.7,z],.055,surface(palette.dark,'paintedMetal'));sphere(x,1.72,z,.16,.19,.16,surface(palette.cream,'emissive'),8,5)}
  function variant(id,x,z){
   const {leaf,dark,stone,ball,planter}=tools.create(geo,x,z);
   switch(id){
   case 'bin':bin.build(x,z,dark);break;
   case 'lantern':case 'tall_lamp':{const tall=id==='tall_lamp',H=tall?4.86:2.3525; // Extend poles; retain the original base and lamp-head dimensions.
    cylinder(x,.04,z,.24,.16,.20,dark,8);rod([x,.23,z],[x,H,z],.055,dark,8);if(tall){rod([x-.58,H,z],[x+.58,H,z],.055,dark);for(const dx of [-.52,.52]){box(x+dx,H-.08,z,.42,.20,.34,dark);box(x+dx,H-.12,z,.33,.05,.26,surface('#ffe4a6','emissive'))}}else{cylinder(x,H-.18,z,.22,.20,.33,surface('#f5d6a0','emissive'),8);for(let i=0;i<4;i++){const a=i*Math.PI/2;rod([x+.20*Math.cos(a),H-.17,z+.20*Math.sin(a)],[x+.20*Math.cos(a),H+.16,z+.20*Math.sin(a)],.025,dark,4)}cylinder(x,H+.15,z,.29,.035,.26,dark,8)}break}
   case 'fountain':fountainModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   case 'grand_fountain':grand_fountainModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   case 'lily_pond':lily_pondModel.build(geo,x,z,{leaf,dark,stone,ball,planter});break;
   case 'statue':{box(x,.04,z,1.18,.18,1.18,stone);box(x,.22,z,.82,.82,.82,'#b7c7c5');box(x,1.04,z,.98,.13,.98,stone);const pts=Array.from({length:10},(_,i)=>{const a=Math.PI/2+i*Math.PI/5,r=i%2?.25:.61;return [x+Math.cos(a)*r,1.72+Math.sin(a)*r]});for(let i=0;i<10;i++){const a=pts[i],b=pts[(i+1)%10];tri([x,1.72,z+.12],[a[0],a[1],z+.12],[b[0],b[1],z+.12],'#e5b752');tri([x,1.72,z-.12],[b[0],b[1],z-.12],[a[0],a[1],z-.12],'#c6933c');quad([a[0],a[1],z-.12],[b[0],b[1],z-.12],[b[0],b[1],z+.12],[a[0],a[1],z+.12],'#bd8b40')}break}
   }
  }
  return {lamp,variants:Object.fromEntries(["bin","lantern","tall_lamp","fountain","grand_fountain","lily_pond","statue"].map(id=>[id,variant]))};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkDecorModels;

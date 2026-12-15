'use strict';
const ParkKioskModels=(()=>{
 const fixtures=typeof ParkModelFixtures!=='undefined'?ParkModelFixtures:require('../library/architecture/fixtures.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../library/signage.js');
 const props=typeof ParkModelProps!=='undefined'?ParkModelProps:require('../library/props.js');
 const burger=typeof ParkBurgerStandModel!=='undefined'?ParkBurgerStandModel:require('../../buildings/shops/food/burger-stand/model.js');
 const lemonade=typeof ParkLemonadeStandModel!=='undefined'?ParkLemonadeStandModel:require('../../buildings/shops/drink/lemonade-stand/model.js');
 function create(geo,ParkModel){
  const {palette,tri,quad,box,rod,roof,disk,surface}=geo;
 function kiosk(x,z,roofColor=palette.teal,awningColor=palette.red,finial=true,part=null){
 if(part!=='track'){geo.beveledBox(x,0,z,3,.22,2.7,surface(palette.edge,'concrete'));box(x,.22,z,2.65,1.72,2.3,surface(palette.cream,'wood'));box(x,.77,z+1.17,1.8,.73,.09,surface(palette.dark,'glass'));geo.bevelTrim(x,.72,z+1.24,2.05,.12,.35,surface(palette.wood,'wood'))}
 if(part!=='station'){roof(x,1.94,z,3.12,2.76,.72,surface(roofColor,'paintedMetal'));for(let i=0;i<6;i++)box(x-.9+i*.36,1.72,z+1.37,.35,.13,.68,i%2?palette.cream:awningColor);if(finial)geo.ellipsoid(x,2.72,z,.25,.3,.25,surface(palette.gold,'polishedMetal'),12,8)}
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
  fixtures.serviceCounter(geo,x,y,z,width,surface(trim,'paintedMetal'),surface('#fff0d0','wood'));
 }
 function kioskLamp(x,z,y){
  fixtures.kioskLamp(geo,x,y,z,surface('#493c30','paintedMetal'),surface('#ffdf95','emissive'));
 }
 const shopWorkerVisible=(b,park,services)=>services?.serviceAge?.(b)!=null;
 const shoulderAt=a=>({x:a.x+props.attendantShoulder.x,y:a.y+props.attendantShoulder.y,z:a.z+props.attendantShoulder.z});
 // Preview-only service clock, independent of the actual shop manager.
 function serviceDemo(){
  let age=Infinity;
  return {services:{serviceAge:()=>age},samples:[1],seek(seconds){age=seconds==null?Infinity:seconds%4;}};
 }
 function shopSign(text,x,y,z,width,height,color){signage.shopText(geo,text,x,y,z,width,height,color)}
  return {kiosk,models:{
   burger:burger.create(geo,ParkModel,{servingShell,counter,kioskLamp,shopWorkerVisible,shoulderAt,serviceDemo,shopSign}),
   lemonadeKiosk:lemonade.create(geo,ParkModel,{servingShell,counter,kioskLamp,shopWorkerVisible,shoulderAt,serviceDemo,shopSign})
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkKioskModels;

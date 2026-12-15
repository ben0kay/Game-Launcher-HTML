'use strict';
const ParkKioskModels=(()=>{
 const fixtures=typeof ParkModelFixtures!=='undefined'?ParkModelFixtures:require('../library/architecture/fixtures.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../library/signage.js');
 const props=typeof ParkModelProps!=='undefined'?ParkModelProps:require('../library/props.js');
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
 // Hemispherical bun, not a full ellipsoid that would obstruct the counter.
 function bunDome(x,z,y,r,h,color){
  const n=24,m=6,at=(i,j)=>{const a=i*2*Math.PI/n,b=j*Math.PI/(2*m);return [x+r*Math.cos(b)*Math.cos(a),y+h*Math.sin(b),z+r*Math.cos(b)*Math.sin(a)]};
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
   if(j===m-1)tri(at(i,j),[x,y+h,z],at(i+1,j),color);
   else quad(at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),color);
  }
 }
 function burger(x,z,part,paving){
  const bun='#dc9848',top='#efb761',patty='#70432e',lettuce='#72b944',cheese='#ffc343';
  if(part!=='track'){
   if(!paving)disk(x,z,1.92,1.92,'#78b64e');
   geo.taperedCylinder(x,.05,z,1.46,1.78,.23,surface('#b67838','wood'),16);
   geo.taperedCylinder(x,.28,z,1.78,1.74,.44,surface(bun,'wood'),16);
   geo.taperedCylinder(x,.72,z,1.77,1.77,.22,patty,16);
   servingShell(x,z,1.70,1.70,.94,1.12,surface(patty,'wood'));
   box(x,.94,z-.67,1.52,1.09,.12,'#392b27');
   for(const side of [-1,1])box(x+side*.85,.94,z+1.41,.13,1.12,.18,'#b76a36');
   counter(x,z+1.58,.94,1.85,'#a9542d');
   box(x,.98,z+.47,1.30,.32,.28,'#b99c77');
   for(const side of [-1,1])box(x+side*.42,1.30,z+.47,.24,.22,.22,side<0?'#e2b857':'#b64b33');
  }
  if(part!=='station'){
   geo.taperedCylinder(x,2.06,z,1.83,1.78,.13,'#bb4c37',16);
   geo.taperedCylinder(x,2.19,z,1.83,1.77,.14,lettuce,16);
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(x+1.66*Math.cos(a),2.19,z+1.66*Math.sin(a),.28,.12,.28,lettuce);
   }
   geo.taperedCylinder(x,2.33,z,1.79,1.79,.10,cheese,16);
   for(let i=0;i<4;i++){
    const a=Math.PI/4+i*Math.PI/2;
    const p=[x+1.55*Math.cos(a-.16),2.33,z+1.55*Math.sin(a-.16)],q=[x+1.87*Math.cos(a),2.14,z+1.87*Math.sin(a)],r=[x+1.55*Math.cos(a+.16),2.33,z+1.55*Math.sin(a+.16)];
    tri(p,q,r,cheese);tri(r,q,p,cheese);
   }
   bunDome(x,z,2.43,1.83,1.08,surface(top,'wood'));
   for(let i=0;i<14;i++){
    const a=i*2.399963,r=.44+(i%4)*.31,dx=r*Math.cos(a),dz=r*Math.sin(a);
    const Y=2.43+1.08*Math.sqrt(1-r*r/(1.83*1.83));
    box(x+dx,Y-.02,z+dz,.15,.045,.075,'#fff1bc');
   }
   kioskLamp(x,z+1.77,2.08);
  }
 }
 // IPD-03C: additive kitchen and counter fit-out.
 const burgerColors={dark:'#653b2d',cream:'#fff0cf',red:'#b84a35',gold:'#edb65e',shirt:'#fff0c9',vest:'#b84a35',cap:'#edb65e',skin:'#d4a17e'};
 function burgerKitchen(){
  const {dark}=burgerColors,metal=surface('#aeb8b9','paintedMetal');
  box(-.37,.20,-.33,1.16,1.04,.48,dark);
  box(-.37,1.24,-.33,1.19,.06,.50,metal);
  props.flatGriddle(geo,[-.48,1.30,-.33]);
  box(.43,.20,-.30,.43,1.04,.44,dark);
  box(.43,1.24,-.30,.46,.06,.46,metal);
  box(.43,1.30,-.30,.34,.027,.29,'#cfa675');
  props.burgerFood(geo,[.43,1.327,-.30]);
  box(-.48,1.78,-.37,.82,.16,.43,metal);
  box(-.48,1.76,-.17,.72,.035,.08,dark);
  for(let i=0;i<5;i++)box(-.73+i*.125,1.765,-.16,.07,.018,.055,'#98a4a5');
 }
 function burgerCounter(){
  const {dark,cream,red}=burgerColors;
  props.cashRegister(geo,[.53,1.115,1.58],{dark,cream,body:red});
  props.burgerTray(geo,[-.47,1.115,1.58]);
  props.condimentBottle(geo,[-.17,1.115,1.56],{color:'#b64b33'});
  props.condimentBottle(geo,[.01,1.115,1.56],{color:'#e8b64e'});
 }
 function burgerFitout(){
  const {dark,cream,red}=burgerColors,metal=surface('#aeb8b9','paintedMetal');
  for(const X of [-.85,.85]){
   box(X,.94,1.51,.095,1.12,.055,dark);
   box(X,.98,1.542,.055,1.01,.018,cream);
  }
  signage.framedPanel(geo,0,[2.15,1.82,1.72,.25,.075,dark],[2.177,1.866,1.65,.195,.019,red]);
  signage.shopText(geo,'BURGERS',0,2.195,1.877,1.35,.15,cream,'BURGERS');
  signage.framedPanel(geo,.60,[1.76,1.53,.48,.28,.058,dark],[1.78,1.565,.43,.24,.016,cream]);
  signage.shopText(geo,'BURGER',.60,1.923,1.575,.36,.064,dark,'BURGER');
  for(const X of [.43,.77])rod([X,2.04,1.53],[X,2.10,1.53],.012,metal,4);
 }
 const shopWorkerVisible=(b,park,services)=>services?.serviceAge?.(b)!=null;
 const sharedEmployeeBody=props.attendantBodyBuilder(geo);
 const burgerWorkerAnchor={x:0,y:.05,z:.90};
 const shoulderAt=a=>({x:a.x+props.attendantShoulder.x,y:a.y+props.attendantShoulder.y,z:a.z+props.attendantShoulder.z});
 // Preview-only service clock, independent of the actual shop manager.
 function serviceDemo(){
  let age=Infinity;
  return {services:{serviceAge:()=>age},samples:[1],seek(seconds){age=seconds==null?Infinity:seconds%4;}};
 }
 const burgerDetail={
  demo:serviceDemo,
  bounds:{height:1.25,radius:2.65},
  static:{build:burgerKitchen},
  attachments:[
   {build:burgerCounter},{build:burgerFitout},
   {build:sharedEmployeeBody,sharedMesh:true,anchor:burgerWorkerAnchor,visible:shopWorkerVisible},
   {build:()=>props.burgerServingArm(geo),anchor:shoulderAt(burgerWorkerAnchor),rest:true,visible:shopWorkerVisible,pose:props.attendantServingPose},
   {variant(b){const price=ParkModel.guestPrice(b)??ParkModel.items[b.id]?.service?.price;return Number.isFinite(price)?'$'+price.toFixed(2):null},
    build(price){shopSign(price,.60,1.815,1.575,.39,.092,burgerColors.dark)}},
   {build:()=>props.attendantUniform(geo,burgerColors),anchor:burgerWorkerAnchor,visible:shopWorkerVisible}
  ]
 };
 function shopSign(text,x,y,z,width,height,color){signage.shopText(geo,text,x,y,z,width,height,color)}
  return {kiosk,models:{
   burger:{build:({x,z,part,paving})=>burger(x,z,part,paving),immersive:burgerDetail},
   lemonadeKiosk:lemonade.create(geo,ParkModel,{servingShell,counter,kioskLamp,shopWorkerVisible,shoulderAt,serviceDemo,shopSign})
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkKioskModels;

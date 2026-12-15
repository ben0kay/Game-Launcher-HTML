'use strict';
const ParkKioskModels=(()=>{
 const fixtures=typeof ParkModelFixtures!=='undefined'?ParkModelFixtures:require('../library/architecture/fixtures.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../library/signage.js');
 const props=typeof ParkModelProps!=='undefined'?ParkModelProps:require('../library/props.js');
 function create(geo,ParkModel){
  const {palette,tri,quad,box,cylinder,sphere,rod,roof,disk,surface}=geo;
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
 const burgerWorkerVisible=(b,park,services)=>services?.serviceAge?.(b)!=null;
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
   {build:()=>props.boothAttendant(geo,{...burgerColors,rightArm:false}),anchor:{x:0,y:.05,z:.90},visible:burgerWorkerVisible},
   {build:()=>props.burgerServingArm(geo,burgerColors),anchor:{x:.19,y:1.48,z:.90},rest:true,visible:burgerWorkerVisible,
    pose(out,b,park,minutes,services){
     const age=services?.serviceAge?.(b),serving=age>=0&&age<1.6?Math.sin(Math.PI*age/1.6):0;
     out.pitch=-.48*serving-.018*Math.sin(minutes*.65);out.yaw=.12*serving;
    }},
   {variant(b){const price=ParkModel.guestPrice(b)??ParkModel.items[b.id]?.service?.price;return Number.isFinite(price)?'$'+price.toFixed(2):null},
    build(price){shopSign(price,.60,1.815,1.575,.39,.092,burgerColors.dark)}}
  ]
 };
 // IPD-02: local art only; the ordinary kiosk shell is unchanged.
 function shopSign(text,x,y,z,width,height,color){signage.shopText(geo,text,x,y,z,width,height,color)}
 const lemonadeColors={teal:'#286e68',yellow:'#f4ce4c',cream:'#fff0ce',skin:'#dca481',hair:'#574036',shirt:'#fff0cd',apron:'#3b9486'};
 function lemonadeEquipment(){
  const {teal,yellow,cream}=lemonadeColors;
  const metal=surface('#8eaaa8','polishedMetal'),dark=surface('#264b49','paintedMetal'),juice=surface('#f0d260','glass');
  // Dispenser, liquid-colored chamber, lid, tap and drip tray.
  props.drinkDispenser(geo,[-.48,1.165,1.42],{dark,metal,juice});
  // Cup stacks, straws, register, keys and receipt.
  props.cupStack(geo,[-.025,1.165,1.49],{cream});
  props.strawHolder(geo,[.29,1.165,1.53],{});
  props.cashRegister(geo,[.55,1.165,1.40],{dark,cream});
  // Fruit and prep tray behind the serving counter.
  box(-.22,1.50,.47,.37,.045,.23,surface('#b58a55','wood'));
  for(const [X,Z] of [[-.34,.44],[-.20,.44],[-.29,.53]])sphere(X,1.59,Z,.067,.048,.05,yellow,8,4,true);
  cylinder(-.12,1.55,.53,.048,.048,.036,'#fff2a2',8);
  cylinder(-.12,1.586,.53,.039,.039,.006,'#f2c13a',8);
  box(.23,1.50,.47,.10,.17,.10,surface('#b1ba94','glass'));
  box(.23,1.67,.47,.065,.035,.065,teal);
  // Hanging menu. The price itself is a bounded cached variant.
  signage.mountedShopPanel(geo,.54,{frame:[1.79,1.49,.48,.26,.065,dark],inset:[1.807,1.527,.44,.225,.010,'#fff1cb'],
   text:['FRESH',1.965,1.539,.34,.055,teal],mounts:[.37,.71].map(X=>[[X,2.05,1.49],[X,2.12,1.49],.015,metal,4])});
 }
 function lemonadeFitout(){
  const {teal,yellow,cream}=lemonadeColors;
  const wood=surface('#bc9c67','wood'),metal=surface('#a2b8b2','paintedMetal'),dark=surface('#264b49','paintedMetal');
  // POV-only jambs mask the curved shell's raw cut edge at oblique angles.
  for(const X of [-.79,.79]){
   box(X,.99,1.43,.16,1.12,.19,teal);
   box(X,.99,1.535,.10,1.12,.024,cream);
  }
  // The existing blank lamp becomes the mounting point for a branded fascia.
  signage.mountedShopPanel(geo,0,{frame:[2.10,1.86,1.65,.29,.07,dark],inset:[2.123,1.901,1.59,.243,.012,cream],
   accent:[2.13,1.914,1.55,.018,.012,yellow],text:['LEMONADE',2.167,1.922,1.36,.165,teal]});
  for(const X of [-.73,.73]){
   sphere(X,2.255,1.932,.047,.033,.015,yellow,6,3,true);
  }
  // Working back wall: continuous shelf, brackets, stock and supplies.
  props.wallShelves(geo,[0,1.31,-.31],{wood,metal});
  // Spare cup sleeves and two labelled bottles on the rear shelves.
  for(const X of [-.48,-.33])props.sleevedCup(geo,X,1.825,-.29,{cream,label:yellow});
  for(const [X,color] of [[.33,'#f1cf64'],[.49,'#9fc5a1']])props.labelledBottle(geo,X,1.825,-.30,{color,cap:teal,label:cream});
  // Fruit crate and folded cloth on the lower shelf.
  props.fruitCrate(geo,[-.43,1.365,-.30],{wood,fruit:yellow});
  box(.43,1.365,-.30,.27,.07,.20,'#a4d0c3');
  box(.43,1.44,-.30,.24,.035,.18,cream);
 }
 function lemonadeAttendant(){
  const {teal,yellow,cream,skin,hair,shirt,apron}=lemonadeColors;
  // Lower body sits behind the opaque kiosk counter.
  box(0,.84,.85,.30,.33,.23,'#344d5b');
  box(0,1.12,.85,.36,.39,.24,shirt);
  box(0,1.12,.978,.31,.35,.025,apron);
  for(const X of [-.105,.105])box(X,1.42,.976,.045,.09,.028,apron);
  box(0,1.19,1.003,.12,.09,.012,'#62afa0');
  box(-.115,1.40,1.006,.075,.038,.012,cream);
  cylinder(0,1.49,.85,.06,.07,.075,skin,8);
  sphere(0,1.69,.85,.150,.164,.136,skin,12,6,true);
  sphere(0,1.78,.81,.151,.085,.137,hair,10,4,true);
  for(const X of [-.135,.135])sphere(X,1.69,.85,.025,.045,.025,skin,6,3,true);
  for(const X of [-.043,.043]){
   box(X,1.708,.982,.021,.019,.013,'#453a32');
   box(X,1.737,.978,.028,.008,.012,hair);
  }
  sphere(0,1.679,.991,.023,.029,.025,skin,6,3,true);
  box(0,1.645,.980,.045,.008,.011,'#995c53');
  sphere(0,1.825,.85,.158,.075,.141,teal,12,4,true);
  box(0,1.805,.958,.21,.026,.13,teal);
  box(0,1.835,.973,.055,.035,.012,yellow);
  rod([-.17,1.45,.85],[-.23,1.32,.91],.066,shirt,6);
  rod([-.23,1.32,.91],[-.21,1.23,1.13],.045,skin,6);
  sphere(-.21,1.23,1.14,.048,.040,.055,skin,8,4,true);
 }
 function lemonadeServingArm(){
  const {shirt,skin,cream}=lemonadeColors;
  // Local shoulder pivot; renderer supplies pitch and yaw.
  rod([0,0,0],[.035,-.14,.08],.066,shirt,6);
  rod([.035,-.14,.08],[.015,-.22,.32],.045,skin,6);
  sphere(.015,-.22,.33,.048,.044,.055,skin,8,4,true);
  cylinder(.015,-.24,.377,.035,.049,.115,cream,8);
  cylinder(.015,-.125,.377,.049,.049,.012,'#e2b958',8);
 }
 const lemonadeWorkerVisible=(building,park,services)=>services?.serviceAge?.(building)!=null;
 const lemonadeDetail={
  demo:serviceDemo,
  bounds:{height:1.45,radius:2.55},
  static:{build:lemonadeEquipment},
  attachments:[
   {build:lemonadeAttendant,visible:lemonadeWorkerVisible},
   {build:lemonadeServingArm,visible:lemonadeWorkerVisible,rest:true,anchor:{x:.17,y:1.45,z:.85},
    pose(out,building,park,minutes,services){
     const age=services?.serviceAge?.(building);
     const serving=age>=0&&age<1.6?Math.sin(Math.PI*age/1.6):0;
     out.pitch=-.50*serving-.025*Math.sin(minutes*.65);
     out.yaw=.12*serving;
    }},
   {variant(building){const price=ParkModel.guestPrice(building)??ParkModel.items[building.id]?.service?.price;return Number.isFinite(price)?'$'+price.toFixed(2):null},
    build(price){shopSign(price,.54,1.83,1.539,.40,.115,'#264b49')}},
   {build:lemonadeFitout}
  ]
 };
 function lemonadeKiosk(x,z,part,paving){
  const yellow=surface('#f6d24c','plastic'),cream=surface('#fff2c9','plastic'),teal=surface('#409c91','paintedMetal');
  if(part!=='track'){
   if(!paving)disk(x,z,1.92,1.92,'#78b64e');
   geo.taperedCylinder(x,.05,z,1.19,1.26,.18,teal,16);
   geo.taperedCylinder(x,.23,z,1.26,1.43,.76,yellow,20);
   servingShell(x,z,1.43,1.65,.99,1.11,yellow);
   box(x,.99,z-.55,1.35,1.10,.12,'#506d53');
   for(const side of [-1,1])box(x+side*.78,.99,z+1.27,.12,1.10,.16,teal);
   counter(x,z+1.45,.99,1.70,'#3b8e82');
   const cx=x,cy=.62,cz=z+1.43,r=.31;
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
    tri([cx,cy,cz],[cx+r*Math.cos(a),cy+r*Math.sin(a),cz],[cx+r*Math.cos(b),cy+r*Math.sin(b),cz],'#fff4cb');
    tri([cx,cy,cz+.012],[cx+.25*Math.cos(a+.035),cy+.25*Math.sin(a+.035),cz+.012],[cx+.25*Math.cos(b-.035),cy+.25*Math.sin(b-.035),cz+.012],'#e8af29');
   }
   box(x,1.13,z+.45,.65,.37,.32,'#fff1c9');
  }
  if(part!=='station'){
   geo.taperedCylinder(x,2.10,z,1.65,1.73,.37,yellow,20);
   geo.taperedCylinder(x,2.47,z,1.80,1.84,.13,cream,20);
   geo.taperedCylinder(x,2.60,z,1.84,1.57,.22,cream,20);
   geo.taperedCylinder(x,2.82,z,1.57,1.34,.15,teal,20);
   const sx=x+.50,sz=z-.35,colors=['#fff4d2','#e76956'];
   for(let i=0;i<6;i++)geo.taperedCylinder(sx,2.94+i*.17,sz,.16,.16,.17,surface(colors[i%2],'plastic'),8);
   const p=[sx,3.96,sz],q=[sx+.57,4.38,sz+.06];
   for(let i=0;i<4;i++){
    const at=t=>p.map((v,k)=>v+(q[k]-v)*t);
    geo.smoothRod(at(i/4),at((i+1)/4),.16,surface(colors[i%2],'plastic'),8);
   }
   geo.ellipsoid(sx,3.96,sz,.16,.16,.16,surface('#fff4d2','plastic'),8,4);
   const axis=q.map((v,i)=>v-p[i]),len=Math.hypot(...axis),u=axis.map(v=>v/len);
   const tip=q.map((v,i)=>v+u[i]*.012),side=[-u[1],u[0],0],sn=Math.hypot(...side),s=side.map(v=>v/sn);
   const f=[u[1]*s[2]-u[2]*s[1],u[2]*s[0]-u[0]*s[2],u[0]*s[1]-u[1]*s[0]];
   for(let i=0;i<8;i++){
    const at=(a,r)=>tip.map((v,k)=>v+r*(s[k]*Math.cos(a)+f[k]*Math.sin(a)));
    const a=i*Math.PI/4,b=(i+1)*Math.PI/4;
    quad(at(a,.16),at(b,.16),at(b,.11),at(a,.11),'#fff4d2');
    tri(tip,at(a,.11),at(b,.11),'#573e38');
   }
   kioskLamp(x,z+1.72,2.08);
  }
 }
  return {kiosk,models:{
   burger:{build:({x,z,part,paving})=>burger(x,z,part,paving),immersive:burgerDetail},
   lemonadeKiosk:{build:({x,z,part,paving})=>lemonadeKiosk(x,z,part,paving),immersive:lemonadeDetail}
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkKioskModels;

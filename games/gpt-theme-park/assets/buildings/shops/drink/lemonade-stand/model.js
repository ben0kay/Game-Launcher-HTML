'use strict';
const ParkLemonadeStandModel=(()=>{
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 const props=typeof ParkModelProps!=='undefined'?ParkModelProps:require('../../../../models/library/props.js');

 function create(geo,ParkModel,{servingShell,counter,kioskLamp,shopWorkerVisible,shoulderAt,serviceDemo,shopSign}){
  const {tri,quad,box,cylinder,sphere,disk,surface}=geo;
  const sharedEmployeeBody=props.attendantBodyBuilder(geo);
  const lemonadeWorkerAnchor={x:0,y:.12,z:.85};
  // Additive POV art and the Lemonade Stand's serving pose.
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
  const lemonadeDetail={
   demo:serviceDemo,
   bounds:{height:1.45,radius:2.55},
   static:{build:lemonadeEquipment},
   attachments:[
    {build:sharedEmployeeBody,sharedMesh:true,anchor:lemonadeWorkerAnchor,visible:shopWorkerVisible},
    {build:()=>props.drinkServingArm(geo),visible:shopWorkerVisible,rest:true,anchor:shoulderAt(lemonadeWorkerAnchor),
     pose(out,b,park,minutes,services){props.attendantServingPose(out,b,park,minutes,services,{pitch:.50,idle:.025})}},
    {variant(building){const price=ParkModel.guestPrice(building)??ParkModel.items[building.id]?.service?.price;return Number.isFinite(price)?'$'+price.toFixed(2):null},
     build(price){shopSign(price,.54,1.83,1.539,.40,.115,'#264b49')}},
    {build:lemonadeFitout},
    {build:()=>props.attendantUniform(geo,{vest:lemonadeColors.apron,cap:lemonadeColors.teal,logo:lemonadeColors.yellow}),anchor:lemonadeWorkerAnchor,visible:shopWorkerVisible}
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
  return {build:({x,z,part,paving})=>lemonadeKiosk(x,z,part,paving),immersive:lemonadeDetail};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkLemonadeStandModel;

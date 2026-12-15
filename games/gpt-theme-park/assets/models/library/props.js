'use strict';
// Fixed-size retail prop recipes. Positions are local anchor coordinates, not footprint scales.
// The original anchor bypasses translation to preserve the exact authored numeric stream.
const ParkModelProps=(()=>{
 function at(geo,position,origin){
  const [x,y,z]=position,[ox,oy,oz]=origin;
  if(x===ox&&y===oy&&z===oz)return geo;
  const dx=x-ox,dy=y-oy,dz=z-oz;
  const point=p=>[p[0]+dx,p[1]+dy,p[2]+dz];
  return {
   box:(x,y,z,...args)=>geo.box(x+dx,y+dy,z+dz,...args),
   cylinder:(x,y,z,...args)=>geo.cylinder(x+dx,y+dy,z+dz,...args),
   sphere:(x,y,z,...args)=>geo.sphere(x+dx,y+dy,z+dz,...args),
   rod:(a,b,...args)=>geo.rod(point(a),point(b),...args)
  };
 }
 function drinkDispenser(geo,position,{dark,metal,juice}){
  const {box,cylinder}=at(geo,position,[-.48,1.165,1.42]);
  box(-.48,1.165,1.42,.40,.055,.30,dark);
  box(-.48,1.22,1.42,.34,.08,.24,metal);
  cylinder(-.48,1.30,1.42,.15,.15,.33,juice,12);
  cylinder(-.48,1.63,1.42,.17,.17,.05,dark,12);
  cylinder(-.48,1.68,1.42,.045,.045,.035,metal,8);
  box(-.48,1.31,1.58,.08,.055,.13,metal);
  box(-.48,1.27,1.64,.055,.08,.055,dark);
  box(-.48,1.165,1.565,.24,.025,.13,metal);
  for(const X of [-.55,-.48,-.41])box(X,1.191,1.565,.022,.009,.105,dark);
 }
 function cupStack(geo,position,{cream,rim='#d6bb8f'}){
  const {cylinder}=at(geo,position,[-.025,1.165,1.49]);
  cylinder(-.025,1.165,1.49,.067,.093,.20,cream,10);
  for(const Y of [1.22,1.28,1.34])cylinder(-.025,Y,1.49,.092,.092,.016,rim,8);
 }
 function strawHolder(geo,position,{holder='#f5d174',stripe='#ed7560',straw='#faf0d2'}={}){
  const {cylinder,rod}=at(geo,position,[.29,1.165,1.53]);
  cylinder(.29,1.165,1.53,.052,.065,.10,holder,8);
  for(let i=0;i<4;i++)rod([.26+i*.02,1.20,1.53],[.26+i*.02,1.38+i*.01,1.53],.009,i%2?stripe:straw,4);
 }
 function cashRegister(geo,position,{dark,cream,body='#35545d',display='#9bc6b7',receipt='#fff9ec'}){
  const {box}=at(geo,position,[.55,1.165,1.40]);
  box(.55,1.165,1.40,.31,.075,.23,dark);
  box(.55,1.24,1.36,.26,.10,.12,geo.surface(body,'plastic'));
  box(.55,1.26,1.425,.20,.055,.012,geo.surface(display,'emissive'));
  for(let i=0;i<3;i++)box(.47+i*.065,1.246,1.49,.04,.018,.035,cream);
  box(.66,1.245,1.48,.055,.012,.12,receipt);
 }
 function wallShelves(geo,position,{wood,metal}){
  const {box}=at(geo,position,[0,1.31,-.31]);
  box(0,1.31,-.31,1.22,.055,.31,wood);
  box(0,1.77,-.31,1.22,.055,.31,wood);
  for(const X of [-.52,.52]){
   box(X,1.20,-.43,.045,.12,.08,metal);
   box(X,1.66,-.43,.045,.12,.08,metal);
  }
 }
 function fruitCrate(geo,position,{wood,fruit}){
  const {box,sphere}=at(geo,position,[-.43,1.365,-.30]);
  box(-.43,1.365,-.30,.31,.075,.23,wood);
  for(const X of [-.52,-.42,-.32])sphere(X,1.48,-.30,.058,.05,.049,fruit,6,3,true);
 }
 // Independent stock items allow a future shop to choose its own placement and colours.
 function sleevedCup(geo,x,y,z,{cream,label}){
  const {cylinder,box}=at(geo,[x,y,z],[0,1.825,-.29]);
  cylinder(0,1.825,-.29,.060,.072,.175,cream,8);
  box(0,1.86,-.221,.075,.06,.012,label);
 }
 function labelledBottle(geo,x,y,z,{color,cap,label}){
  // Preserve absolute X and canonical Y/Z on the original recipe.
  const {cylinder,box}=at(geo,[0,y,z],[0,1.825,-.30]);
  cylinder(x,1.825,-.30,.055,.055,.12,color,8);
  cylinder(x,1.945,-.30,.025,.025,.045,cap,8);
  box(x,1.86,-.241,.068,.042,.012,label);
 }
 // Rigid mallet between grip and head anchors; side is a unit head axis.
 function mallet(geo,grip,head,side,{handle='#c88a52',metal='#a1afc2',gripColor='#384057'}={}){
  geo.rod(grip,head,.065,handle,8);
  geo.rod(grip,grip.map((v,i)=>v+(head[i]-v)*.24),.085,gripColor,8);
  const end=sign=>head.map((v,i)=>v+side[i]*sign*.25);
  geo.rod(end(-1),end(1),.20,geo.surface(metal,'paintedMetal'),10);
  for(const sign of [-1,1])geo.rod(end(sign),head.map((v,i)=>v+side[i]*sign*.29),.21,gripColor,10);
 }
 // Fixed-size temporary safety equipment, visual only.
 function trafficCone(geo,x,y,z){
  geo.box(x,y,z,.36,.065,.36,'#363d42');
  geo.cylinder(x,y+.065,z,.145,.043,.43,'#f47d20',10);
  geo.cylinder(x,y+.24,z,.105,.079,.11,'#fff1d8',10);
 }
 // Fixed-size carnival water gun fittings around an existing swivel/barrel.
 function waterBlasterFittings(geo,[x,y,z],{color='#e7bd65',metal='#b7d3d7',dark='#344650'}={}){
  const m=geo.surface(metal,'polishedMetal'),body=geo.surface(color,'plastic'),rubber=geo.surface(dark,'plastic');
  const P=(a,b,c)=>[x+a,y+b,z+c];
  geo.cylinder(x,y,z,.165,.165,.035,m,8);
  geo.rod(P(0,.24,.12),P(0,.26,-.17),.122,body,8);
  geo.rod(P(0,.27,-.18),P(0,.29,-.31),.116,m,8);
  geo.rod(P(0,.215,.13),P(0,.185,.24),.083,rubber,8);
  geo.rod(P(0,.18,.22),P(0,.045,.24),.063,rubber,6);
  geo.rod(P(-.065,.17,.16),P(-.065,.085,.10),.018,m,5);
  geo.rod(P(-.065,.085,.10),P(-.065,.085,-.01),.018,m,5);
  geo.rod(P(-.065,.085,-.01),P(-.065,.20,-.05),.018,m,5);
  geo.rod(P(-.048,.20,.07),P(-.048,.14,.12),.022,body,5);
  for(const side of [-1,1]){
   geo.box(x+side*.116,y+.205,z-.025,.022,.058,.16,dark);
   geo.box(x+side*.129,y+.218,z-.025,.008,.028,.10,metal);
  }
  const hose=[P(.04,.075,.20),P(.20,.025,.23),P(.28,-.13,.21),P(.23,-.30,.14)];
  for(let i=1;i<hose.length;i++)geo.rod(hose[i-1],hose[i],.029,rubber,6);
 }
 // Shallow metal collection tray with a recessed water-colored surface.
 function drainTray(geo,[x,y,z],{metal='#a6c1c5',water='#4697a8',dark='#3b5260'}={}){
  geo.box(x,y,z,.88,.025,.38,geo.surface(metal,'paintedMetal'));
  geo.box(x,y+.025,z,.78,.009,.28,geo.surface(water,'glass'));
  for(const side of [-1,1])geo.box(x+side*.42,y+.025,z,.04,.04,.38,metal);
  for(const side of [-1,1])geo.box(x,y+.025,z+side*.17,.80,.04,.04,metal);
  for(let i=0;i<7;i++)geo.box(x-.30+i*.10,y+.035,z,.027,.012,.24,dark);
 }
 return {waterBlasterFittings,drainTray,trafficCone,mallet,drinkDispenser,cupStack,strawHolder,cashRegister,wallShelves,fruitCrate,sleevedCup,labelledBottle};
})();
if(typeof module!=='undefined')module.exports=ParkModelProps;

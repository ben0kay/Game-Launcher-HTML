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
 // Fixed-size hanging plush; anchor is top of head, +Z is face.
 function hangingTeddy(geo,[x,y,z],{fur='#c78c54',muzzle='#f5d6a7',bow='#d85959'}={}){
  const ball=(dx,dy,dz,rx,ry,rz,c)=>geo.sphere(x+dx,y+dy,z+dz,rx,ry,rz,c,5,3,true);
  geo.rod([x,y+.15,z],[x,y+.01,z],.014,'#b7a08b',4);
  ball(0,-.16,0,.14,.15,.11,fur);ball(0,-.38,0,.13,.17,.10,fur);
  for(const side of [-1,1]){
   ball(side*.11,-.045,0,.062,.066,.045,fur);
   ball(side*.145,-.34,0,.055,.10,.055,fur);
   ball(side*.074,-.52,.025,.07,.075,.08,fur);
   geo.box(x+side*.048,y-.139,z+.104,.025,.027,.015,'#3c3033');
  }
  ball(0,-.207,.098,.075,.055,.042,muzzle);
  geo.box(x,y-.190,z+.138,.034,.027,.016,'#3c3033');
  for(const side of [-1,1])geo.box(x+side*.044,y-.277,z+.10,.075,.045,.025,bow);
  geo.box(x,y-.273,z+.118,.035,.038,.03,bow);
 }
 function ticketDispenser(geo,[x,y,z],{body='#326f75',gold='#efc360',dark='#3c4351'}={}){
  geo.box(x,y,z,.38,.24,.28,geo.surface(body,'paintedMetal'));
  geo.box(x,y+.24,z,.35,.035,.25,geo.surface('#a8bdc3','polishedMetal'));
  geo.box(x,y+.09,z+.142,.24,.065,.018,dark);
  for(let i=0;i<4;i++){
   geo.box(x,y+.105-i*.015,z+.16+i*.038,.19,.013,.049,gold);
   geo.box(x,y+.119-i*.015,z+.17+i*.038,.15,.002,.007,dark);
  }
  geo.cylinder(x-.10,y+.275,z,.062,.062,.048,gold,8);
  geo.cylinder(x+.08,y+.275,z,.036,.036,.028,geo.surface('#86ce9a','emissive'),6);
 }
 // Cosmetic booth worker, floor origin and +Z frontage. Not a simulated person.
 // One neutral employee body per geometry sink, shared by every immersive booth.
 // The stable builder identity is the opt-in renderer mesh key.
 const attendantBodies=new WeakMap();
 function attendantBody(geo,{shirt='#fff0c9',skin='#d4a17e',hair='#533c33'}={}){
  const {box,rod,sphere,cylinder}=geo;
  for(const side of [-1,1]){
   box(side*.09,.035,.04,.15,.095,.24,'#34404c');
   box(side*.09,.13,0,.145,.70,.17,'#344c5e');
  }
  rod([-.19,1.43,0],[-.24,1.22,.10],.065,shirt,6);
  rod([-.24,1.22,.10],[-.17,1.13,.23],.046,skin,6);
  sphere(-.17,1.13,.25,.05,.045,.06,skin,5,3,true);
  box(0,.78,0,.33,.60,.24,shirt);
  cylinder(0,1.38,0,.055,.065,.10,skin,6);
  sphere(0,1.62,0,.143,.154,.13,skin,8,4,true);
  sphere(0,1.70,-.025,.145,.092,.13,hair,6,3,true);
  for(const side of [-1,1]){
   box(side*.046,1.633,.126,.021,.019,.012,'#40312c');
   sphere(side*.135,1.60,0,.026,.04,.026,skin,5,3,true);
  }
  sphere(0,1.60,.137,.023,.026,.022,skin,5,3,true);
  box(0,1.565,.129,.045,.009,.012,'#90534f');
 }
 function attendantBodyBuilder(geo){
  let build=attendantBodies.get(geo);
  if(!build){build=()=>attendantBody(geo);attendantBodies.set(geo,build);}
  return build;
 }
 function attendantUniform(geo,{vest='#329fa7',cap='#d96d58',badge='#fff5cf',logo=null}={}){
  const {box,sphere}=geo;
  box(0,.83,.123,.29,.48,.025,vest);
  for(const side of [-1,1])box(side*.105,1.27,.127,.045,.13,.024,vest);
  box(-.09,1.23,.142,.067,.035,.01,badge);
  sphere(0,1.758,0,.15,.07,.137,cap,6,3,true);
  box(0,1.735,.13,.20,.023,.14,cap);
  if(logo)box(0,1.762,.145,.055,.035,.012,logo);
 }
 // Same shoulder-origin right arm for drinks, food or idle pose.
 const attendantShoulder=Object.freeze({x:.19,y:1.43,z:0});
 function attendantArm(geo,{shirt='#fff0c9',skin='#d4a17e',held=null}={}){
  geo.rod([0,0,0],[.05,-.21,.10],.065,shirt,6);
  geo.rod([.05,-.21,.10],[-.02,-.30,.23],.046,skin,6);
  geo.sphere(-.02,-.30,.25,.05,.045,.06,skin,5,3,true);
  held?.(geo,[-.02,-.25,.30]);
 }
 function attendantIdleArm(geo,colors={}){
  const {x,y,z}=attendantShoulder;
  attendantArm(at(geo,[x,y,z],[0,0,0]),colors);
 }
 function boothAttendant(geo,colors={}){
  attendantBody(geo,colors);attendantUniform(geo,colors);
  if(colors.rightArm!==false)attendantIdleArm(geo,colors);
 }
 function attendantServingPose(out,b,park,minutes,services,{pitch=.48,idle=.018}={}){
  const age=services?.serviceAge?.(b),serving=age>=0&&age<1.6?Math.sin(Math.PI*age/1.6):0;
  out.pitch=-pitch*serving-idle*Math.sin(minutes*.65);out.yaw=.12*serving;
 }
 function drinkServingArm(geo){
  attendantArm(geo,{held(g,[x,y,z]){
   g.cylinder(x,y-.035,z+.03,.035,.049,.115,'#fff0ce',8);
   g.cylinder(x,y+.08,z+.03,.049,.049,.012,'#e2b958',8);
  }});
 }
 // Human-scale food preparation props, anchored on supporting surfaces.
 function burgerFood(geo,[x,y,z],{bun='#edb460',patty='#75452f',lettuce='#71a64b',cheese='#ffc452'}={}){
  geo.cylinder(x,y,z,.104,.118,.035,bun,8);
  geo.cylinder(x,y+.035,z,.117,.117,.027,patty,8);
  geo.cylinder(x,y+.062,z,.125,.116,.016,lettuce,8);
  geo.box(x,y+.078,z,.174,.013,.174,cheese);
  geo.sphere(x,y+.097,z,.118,.044,.118,bun,8,4,true);
  for(const [dx,dz] of [[-.044,0],[.035,.035],[.02,-.046]])geo.box(x+dx,y+.137,z+dz,.016,.006,.009,'#fff0c9');
 }
 function flatGriddle(geo,[x,y,z],{steel='#aeb8b9',dark='#40474b'}={}){
  const metal=geo.surface(steel,'paintedMetal');
  geo.box(x,y,z,.70,.14,.42,metal);
  geo.box(x,y+.14,z,.64,.025,.36,geo.surface(dark,'paintedMetal'));
  geo.box(x,y+.165,z-.175,.66,.11,.035,metal);
  for(const side of [-1,1])geo.box(x+side*.315,y+.165,z,.035,.065,.34,metal);
  for(const X of [-.20,0,.20]){
   geo.rod([x+X,y+.065,z+.205],[x+X,y+.065,z+.245],.032,'#32383d',6);
   geo.box(x+X,y+.108,z+.214,.023,.012,.008,'#e3a257');
  }
  for(const X of [-.17,.17])geo.cylinder(x+X,y+.166,z,.10,.10,.026,'#75452f',8);
 }
 function condimentBottle(geo,[x,y,z],{color='#b64b33',cap='#fff0c9'}={}){
  geo.cylinder(x,y,z,.036,.041,.12,geo.surface(color,'plastic'),8);
  geo.cylinder(x,y+.12,z,.038,.015,.034,cap,8);
  geo.cylinder(x,y+.154,z,.014,.010,.024,cap,6);
  geo.box(x,y+.035,z+.04,.05,.038,.008,'#fff0c9');
 }
 function burgerTray(geo,[x,y,z]){
  geo.box(x,y,z,.34,.022,.27,'#ad5341');
  geo.box(x,y+.022,z,.29,.008,.22,'#fff0cf');
  burgerFood(geo,[x,y+.03,z]);
 }
 // Right shoulder-origin attachment; matches the booth worker at rest.
 function burgerServingArm(geo,{shirt='#fff0c9',skin='#d4a17e'}={}){
  attendantArm(geo,{shirt,skin,held:burgerTray});
 }
 // Static retail merchandise, with separate stock rows for cached close-up detail.
 function foldedUmbrella(geo,x,y,z,color,{compact=false}={}){
  const handle='#34495e';
  if(compact){
   // Tapered sleeve, wrapped tie band and a short grip. Low-poly stock for dense racks.
   geo.cylinder(x,y+.02,z,.022,.044,.265,color,5);
   geo.cylinder(x,y+.16,z,.043,.043,.025,handle,4);
   geo.box(x,y+.285,z,.065,.045,.065,handle);
   return;
  }
  geo.rod([x,y,z],[x,y+.55,z],.013,'#546575',4);
  geo.cylinder(x,y+.035,z,.022,.047,.38,color,6);
  geo.cylinder(x,y+.25,z,.051,.051,.027,handle,6);
  const pts=[[x,y+.46,z],[x+.025,y+.505,z],[x+.067,y+.508,z],[x+.095,y+.475,z],[x+.095,y+.435,z]];
  for(let i=1;i<pts.length;i++)geo.rod(pts[i-1],pts[i],.017,handle,4);
 }
 // Eight fabric panels and curved rib profile. Axis is +Y or cardinal +/-X.
 function openUmbrella(geo,[x,y,z],{radius=.35,rise=.15,colors,side=0,ribs=true,shaft=.43}){
  const P=(u,v,w)=>side?[x+side*v,y+u,z-side*w]:[x+u,y+v,z+w];
  const apex=P(0,rise,0),metal='#758393',point=(i,r,h)=>P(Math.cos(i*Math.PI/4)*r,h,Math.sin(i*Math.PI/4)*r);
  for(let i=0;i<8;i++){
   const A=point(i,radius*.56,rise*.77),B=point(i+1,radius*.56,rise*.77),C=point(i,radius,0),D=point(i+1,radius,0),color=colors[i%colors.length];
   geo.tri(apex,B,A,color);geo.tri(apex,A,B,color);
   geo.tri(A,B,D,color);geo.tri(A,D,C,color);geo.tri(A,D,B,color);geo.tri(A,C,D,color);
   if(ribs){geo.rod(P(0,rise-.012,0),point(i,radius*.56,rise*.77-.012),.007,metal,4);
    geo.rod(point(i,radius*.56,rise*.77-.012),point(i,radius,-.012),.007,metal,4);}
  }
  geo.rod(P(0,-shaft,0),P(0,rise+.025,0),.013,metal,5);
 }
 function umbrellaRackStock(geo,[x,y,z],{colors,outerSide=1,extra=false}){
  const count=extra?5:4,X=x+(extra?outerSide*.105:-outerSide*.085);
  for(let row=0;row<3;row++)for(let i=0;i<count;i++)
   foldedUmbrella(geo,X,y+.04+row*.46,z+(i-(count-1)/2)*(extra?.13:.16),colors[(row*3+i+(extra?2:0))%colors.length],{compact:true});
 }
 function umbrellaRack(geo,[x,y,z],{width=.43,depth=.78,frame='#405b79',wood='#d4bc91',colors,outerSide=1}){
  for(const Y of [0,.46,.92,1.38]){
   geo.box(x,y+Y,z,width,.04,depth,wood);
   for(const s of [-1,1])geo.box(x+s*(width/2-.014),y+Y+.04,z,.028,.028,depth,frame);
  }
  for(const X of [-1,1])for(const Z of [-1,1])geo.box(x+X*(width/2-.025),y,z+Z*(depth/2-.025),.045,1.42,.045,frame);
  umbrellaRackStock(geo,[x,y,z],{colors,outerSide});
 }
 function umbrellaStand(geo,[x,y,z],{colors,frame='#405b79'}){
  geo.box(x,y,z,.52,.07,.29,frame);
  geo.box(x,y+.07,z,.52,.13,.29,'#d4bc91');
  for(const s of [-1,1])geo.box(x+s*.25,y+.20,z,.035,.52,.29,frame);
  geo.box(x,y+.66,z-.11,.52,.035,.035,frame);
  for(let i=0;i<4;i++)foldedUmbrella(geo,x+(i-1.5)*.122,y+.20,z,colors[i%colors.length]);
 }
 function umbrellaShowcase(geo,[x,y,z],{width=.58,depth=.72,frame='#405b79',outerSide=1,colors}){
  const cream='#ded9cf',glass=geo.surface('#a6cbd4','glass');
  geo.box(x,y,z,width,.24,depth,frame);
  geo.box(x,y+.24,z,width,.035,depth,'#d4bc91');
  geo.box(x-outerSide*(width/2-.008),y+.15,z,.015,.055,.27,'#e8c76d');
  geo.box(x,y+.275,z-depth/2+.02,width,1.00,.035,glass);
  // Reflective glass is opaque, so keep the aisle-facing and front faces open.
  for(const s of [-1,1]){
   const X=x+s*(width/2-.02);
   if(outerSide===s)geo.box(X,y+.275,z,.035,1.00,depth,glass);
   for(const Z of [-1,1])geo.box(X,y+.275,z+Z*(depth/2-.025),.035,1.01,.035,frame);
  }
  geo.box(x,y+1.285,z,width,.035,depth,frame);
  geo.box(x,y+1.26,z,.22,.025,.17,geo.surface('#fff1c1','emissive'));
  geo.cylinder(x,y+.275,z,.112,.12,.06,cream,8);
  for(const s of [-1,1])geo.rod([x+s*.038,y+.335,z],[x+s*.045,y+.54,z],.032,cream,5);
  geo.cylinder(x,y+.52,z,.078,.095,.25,cream,8);
  geo.sphere(x,y+.83,z,.071,.082,.065,cream,8,4);
  geo.rod([x,y+.74,z],[x+.07,y+.60,z+.06],.03,cream,5);
  geo.rod([x+.07,y+.60,z+.06],[x+.02,y+.76,z+.035],.026,cream,5);
  openUmbrella(geo,[x,y+1.075,z],{radius:.255,rise:.14,colors,shaft:.36,ribs:false});
 }
 // Reusable static balloon retail props. Foil shapes face the aisle; strings join a real tether.
 function displayBalloon(geo,[x,y,z],{color,shape='round',size=.135,side=0,tether=null}){
  const P=(u,v,w)=>side?[x+side*w,y+v,z-side*u]:[x+u,y+v,z+w];
  const finish=geo.surface(color,shape==='round'?'plastic':'polishedMetal');
  let bottom=y-size*1.24;
  if(shape==='round'){
   geo.sphere(x,y,z,size,size*1.24,size*.88,finish,8,5);
  }else{
   const outline=[];
   if(shape==='star'){
    for(let i=0;i<10;i++){const a=Math.PI/2-i*Math.PI/5,r=size*(i%2?.49:1);outline.push([Math.cos(a)*r,Math.sin(a)*r]);}
   }else{
    // Inflated heart silhouette: lobes, center dip and tapered point.
    for(const [u,v] of [[0,.47],[-.46,.88],[-.83,.80],[-1,.40],[-.86,-.05],[-.55,-.48],[0,-1],[.55,-.48],[.86,-.05],[1,.40],[.83,.80],[.46,.88]])outline.push([u*size,v*size]);
   }
   bottom=y+Math.min(...outline.map(p=>p[1]));
   for(let i=0;i<outline.length;i++){
    const A=P(...outline[i],0),B=P(...outline[(i+1)%outline.length],0);
    geo.tri(P(0,0,size*.31),A,B,finish);geo.tri(P(0,0,-size*.31),B,A,finish);
   }
  }
  geo.cylinder(x,bottom-.027,z,.025,.012,.03,finish,5);
  if(tether)geo.rod([x,bottom-.027,z],tether,.0045,'#d8c6a8',4);
 }
 function balloonDisplayRack(geo,[x,y,z],{width=.48,depth=.66,frame='#795d9d',wood='#f0d3a6'}={}){
  geo.box(x,y,z,width,.13,depth,frame);
  geo.box(x,y+.13,z,width,.035,depth,wood);
  geo.box(x,y+.165,z,.065,.60,.065,frame);
  geo.box(x,y+.765,z,width,.045,depth*.8,wood);
  geo.box(x,y+.81,z,.10,.075,.12,frame);
 }
 function balloonBouquet(geo,[x,y,z],{colors,side=1,extra=false}){
  // Two staggered groups fit a slim display pedestal. No physical balloon simulation.
  const entries=extra?[[.09,1.52,-.15,'heart'],[-.06,1.75,.12,'star'],[.08,1.12,.17,'round']]:
   [[-.065,1.18,-.16,'round'],[.065,1.41,.14,'round'],[-.06,1.68,-.05,'round']];
  for(const [i,[dx,dy,dz,shape]] of entries.entries())
   displayBalloon(geo,[x+side*dx,y+dy,z+dz],{color:colors[(i+(extra?3:0))%colors.length],shape,size:shape==='round'?.125:.15,side:-side,tether:[x,y+.885,z]});
 }
 function heliumFillingStation(geo,[x,y,z],{tank='#4ca9ad',frame='#795d9d'}={}){
  geo.cylinder(x,y,z,.12,.13,.055,frame,8);
  geo.cylinder(x,y+.055,z,.112,.112,.61,geo.surface(tank,'paintedMetal'),10);
  geo.sphere(x,y+.66,z,.112,.105,.112,tank,8,4);
  geo.box(x,y+.73,z,.09,.09,.09,frame);
  geo.rod([x-.08,y+.82,z],[x+.08,y+.82,z],.025,'#d7b270',6);
  geo.rod([x+.055,y+.77,z],[x+.20,y+.77,z],.022,frame,6);
  geo.rod([x+.20,y+.77,z],[x+.20,y+.68,z+.05],.018,frame,5);
 }
 return {displayBalloon,balloonDisplayRack,balloonBouquet,heliumFillingStation,foldedUmbrella,openUmbrella,umbrellaRackStock,umbrellaRack,umbrellaStand,umbrellaShowcase,attendantBodyBuilder,attendantUniform,attendantShoulder,attendantIdleArm,attendantServingPose,drinkServingArm,burgerFood,flatGriddle,condimentBottle,burgerTray,burgerServingArm,hangingTeddy,ticketDispenser,boothAttendant,waterBlasterFittings,drainTray,trafficCone,mallet,drinkDispenser,cupStack,strawHolder,cashRegister,wallShelves,fruitCrate,sleevedCup,labelledBottle};
})();
if(typeof module!=='undefined')module.exports=ParkModelProps;

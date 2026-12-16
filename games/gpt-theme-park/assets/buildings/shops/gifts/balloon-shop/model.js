'use strict';
const ParkBalloonShopModel=(()=>{
 const L=typeof ParkBalloonShopInterior!=='undefined'?ParkBalloonShopInterior:require('./interior.js');
 const props=typeof ParkModelProps!=='undefined'?ParkModelProps:require('../../../../models/library/props.js');
 const doors=typeof ParkModelDoors!=='undefined'?ParkModelDoors:require('../../../../models/library/architecture/doors.js');
 const signs=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 const palette=Object.freeze(['#e87d9e','#64bfd0','#f1c75c','#a68ad9','#72bd8d','#ed9068','#e97b78','#6b9fe0']);
 const colorSets=Object.freeze(L.racks.map((_,i)=>Object.freeze(palette.map((_,j)=>palette[(i*2+j)%palette.length]))));
 function create(geo,ParkModel){
  const {box,cylinder,sphere,rod,roof,vertexCount}=geo;
 function balloonShop(x,z,part){
  const plum='#795d9d',cream='#f7e2c2',pink='#d97697',teal='#4ca9ad',gold='#e8ba67';
  if(part==='site'){
   box(x,.035,z,3.78,.10,3.74,'#c5b59b');
   for(const X of [-1.65,1.65])for(const Z of [-1.58,1.58]){
    box(x+X,.14,z+Z,.20,.18,.20,'#8b7b63');
    rod([x+X,.32,z+Z],[x+X,2.55,z+Z],.055,'#c18b45',5);
   }
   for(const Z of [-1.58,1.58])rod([x-1.65,2.25,z+Z],[x+1.65,2.25,z+Z],.045,'#c18b45',5);
   return;
  }
  const delays=part==='track'?[]:null;
  const mark=(start,delay)=>{if(delays)for(let i=start;i<vertexCount();i++)delays.push(delay)};
  if(part!=='track'){
   box(x,.025,z,3.72,.13,3.70,'#c9b7a1');box(x,.155,z,3.44,.055,3.44,'#eed9ba');
   box(x,.21,z-1.48,3.22,2.16,.20,cream);
   for(const side of [-1,1]){
    const X=x+side*1.51;
    box(X,.21,z,.20,.62,3.08,plum);
    for(const Z of [-1.25,1.25])box(X,.83,z+Z,.20,1.54,.58,cream);
    box(X,1.98,z,.20,.39,3.08,cream);
    box(X,.83,z,.12,1.12,1.88,'#83b6bd');box(X+side*.08,1.36,z,.05,.065,1.94,'#f5e7d0');
    box(X+side*.08,.83,z,.05,1.12,.08,'#f5e7d0');
    box(x+side*1.14,.21,z+1.49,.92,.53,.18,plum);
    box(x+side*1.14,.74,z+1.49,.92,1.12,.13,'#8dbec5');
    box(x+side*.68,.21,z+1.49,.13,2.08,.20,plum);
    box(x+side*1.61,.21,z+1.49,.16,2.16,.22,plum);
    box(x+side*1.14,1.86,z+1.49,.92,.51,.18,cream);
   }
   box(x,2.29,z+1.49,3.25,.22,.24,plum);
   // Keep construction shell/station work separate from roof/track geometry.
   const C=L.counter;
   for(let iz=0;iz<6;iz++)for(let ix=0;ix<6;ix++){
    const X=x+(ix-2.5)*.47,Z=z+(iz-2.5)*.48,Y=L.floor+.001;
    geo.quad([X-.23,Y,Z-.235],[X-.23,Y,Z+.235],[X+.23,Y,Z+.235],[X+.23,Y,Z-.235],(ix+iz)%2?'#f3dfc4':'#e7cdb4');
   }
   box(x,L.floor+.003,z+1.31,1.12,.015,.33,'#795d9d');
   doors.openDouble(geo,x,L.floor,z+1.49,{halfWidth:.65,leafWidth:.60,height:2.02,frame:plum,foldBack:true});
   box(x+C.x,L.floor,z+C.z,C.width,.80,C.depth-.04,plum);
   box(x+C.x,L.floor+.80,z+C.z,C.width+.02,.065,C.depth,'#e9bc91');
   for(const X of [-.83,0,.83])box(x+X,L.floor+.13,z+C.z+C.depth/2,.73,.49,.028,pink);
   signs.shopText(geo,'GIFTS',x,L.floor+.31,z+C.z+C.depth/2+.02,.65,.14,cream,signs.fullAlphabet);
   props.cashRegister(geo,[x+.50,L.floor+.865,z+C.z],{dark:plum,cream});
   box(x-.56,L.floor+.865,z+C.z,.38,.055,.22,cream);
   box(x,1.98,z-1.355,1.13,.29,.06,plum);
   signs.shopText(geo,'BALLOONS',x,2.06,z-1.32,1.0,.12,cream,signs.fullAlphabet);
   for(const Z of [-.58,.72]){
    box(x,2.36,z+Z,.63,.055,.23,plum);
    box(x,2.345,z+Z,.54,.026,.17,geo.surface('#fff0cb','emissive'));
   }
   for(const [i,R] of L.racks.entries()){
    props.balloonDisplayRack(geo,[x+R.x,L.floor,z+R.z],{width:R.width,depth:R.depth,frame:plum});
    props.balloonBouquet(geo,[x+R.x,L.floor,z+R.z],{side:Math.sign(R.x),colors:colorSets[i]});
   }
  }
  if(part!=='station'){
   let start=vertexCount();
   box(x,2.43,z,3.52,.16,3.40,plum);
   roof(x,2.59,z,3.50,3.30,.55,teal);
   box(x,2.48,z+1.58,3.52,.14,.28,gold);
   for(let i=0;i<8;i++)box(x-1.40+i*.40,2.16,z+1.67,.39,.13,.51,i%2?cream:pink);
   box(x,2.58,z+1.67,2.30,.70,.20,plum);
   box(x,2.65,z+1.79,2.12,.54,.06,'#f7d9a9');
   for(const [X,Y,col] of [[-.78,3.00,pink],[-.54,3.06,teal],[-.30,3.00,'#efb85d']]){
    sphere(x+X,Y,z+1.85,.10,.13,.065,col,8,5);
    rod([x+X,Y-.13,z+1.86],[x-.54,2.73,z+1.86],.012,plum,4);
   }
   signs.shopText(geo,'BALLOONS',x+.36,2.86,z+1.825,1.14,.18,plum,signs.fullAlphabet);
   mark(start,.08);
   start=vertexCount();
   // Fixed roof decorations, not visitor-held items.
   for(const [X,Y,Z,col] of [[-.52,3.65,.28,'#e87d9e'],[.05,3.89,.08,'#f1c75c'],[.53,3.69,.36,'#64bfd0']]){
    rod([x,2.99,z+.12],[x+X,Y-.27,z+Z],.022,plum,5);
    sphere(x+X,Y,z+Z,.27,.35,.26,col,12,8);
    cylinder(x+X,Y-.38,z+Z,.067,.035,.11,col,6);
   }
   mark(start,1.38);
  }
  return delays;
 }
  const immersive={bounds:{height:1.2,radius:2.7},attachments:[
   {build:props.attendantBodyBuilder(geo),sharedMesh:true,anchor:L.worker,rest:true},
   {build:()=>{props.attendantUniform(geo,{vest:'#795d9d',cap:'#d97697'});props.attendantIdleArm(geo)},anchor:L.worker,rest:true},
   ...L.racks.map((R,i)=>({build:()=>props.balloonBouquet(geo,[0,0,0],{side:Math.sign(R.x),colors:colorSets[i],extra:true}),anchor:{x:R.x,y:L.floor,z:R.z},rest:true})),
   {build:()=>{
    props.heliumFillingStation(geo,[-1.12,L.floor,-1.10],{tank:'#4ca9ad'});
    for(const [i,X] of [-1.18,-.91,-.66].entries())props.displayBalloon(geo,[X,1.56+(i%2)*.25,-1.16],{color:palette[i+2],shape:i===1?'star':'round',size:.12,tether:[-.94,1.05,-1.16]});
    for(const [i,X] of [.72,1.01,1.22].entries())props.displayBalloon(geo,[X,1.52+(i%2)*.27,-1.14],{color:palette[i+5],shape:i===1?'heart':'round',size:.12,tether:[.98,.85,-1.14]});
    box(1.01,L.floor,-1.14,.52,.58,.30,'#c88ba2');
    box(1.01,L.floor+.58,-1.14,.54,.045,.32,'#f2d8ae');
   },rest:true},
   {build:()=>{
    // Party garland hangs above the head rather than occupying the walking floor.
    for(const [i,X] of [-.90,-.60,-.30,0,.30,.60,.90].entries()){
     props.displayBalloon(geo,[X,2.17+(i%2)*.045,-.25],{color:palette[i],size:.10,shape:i===3?'star':'round',tether:[X,2.34,-.25]});
    }
   },rest:true}
  ]};
  return {build:({x,z,part})=>balloonShop(x,z,part),immersive};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkBalloonShopModel;

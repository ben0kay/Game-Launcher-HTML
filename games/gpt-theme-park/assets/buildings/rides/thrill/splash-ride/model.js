'use strict';
const ParkSplashLocalModel=(()=>{
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 function create(geo,ParkRides){
 const {box,rod,sphere,cylinder,quad,roof}=geo;
 // Colourful waterside pavilion; keep the existing docks and channel openings.
 function splashStation(x,z,part=null){
  const teal='#1c93a5',navy='#17495d',sand='#f0dbac',cream='#fff0cb',coral='#ef8d54',aqua='#64d4db';
  if(part!=='track'){
   for(const X of [x-4.65,x,x+4.65])box(X,.045,z+.3,X===x?3.55:1.8,.35,6.9,sand);
   box(x,.045,z+3.48,11.75,.34,.98,sand);
   // Colourful corner pillars, contrasting bases and striped tile edging.
   for(const X of [x-5.38,x+5.38])for(const Z of [z-3.16,z+3.08]){
    box(X,.045,Z,.72,.43,.72,navy);cylinder(X,.475,Z,.30,.23,2.57,teal,10);
    for(const h of [.65,1.54,2.71])cylinder(X,h,Z,.29,.29,.14,cream,10);
    cylinder(X,2.94,Z,.36,.36,.16,coral,10);
   }
   for(const side of [-1,1])for(let i=0;i<8;i++)box(x+side*5.35,.40,z-2.8+i*.79,.34,.04,.37,i%2?cream:aqua);
  }
  if(part!=='station'){
   // Broad striped canopy with a wave crest and playful splash droplets.
   for(let i=0;i<7;i++)roof(x,3.10,z-2.94+i*.98,11.54,.985,1.05,i%2? '#2198ab':'#36b9c7');
   box(x,3.00,z+3.53,11.58,.20,.25,cream);
   for(let i=0;i<14;i++)box(x-5.39+i*.83,2.79,z+3.53,.78,.22,.32,i%2?coral:cream);
   // Rounded crest on a dark, raised sign above the front roofline.
   signage.framedPanel(geo,x,[3.48,z+3.45,7.22,1.20,.36,navy],[3.57,z+3.66,6.98,1.00,.08,'#187f94']);
   box(x,4.65,z+3.45,7.36,.12,.40,cream);
   const glyphs={S:[[1,1],[0,1],[0,.52],[1,.52],[1,0],[0,0]],P:[[0,0],[0,1],[1,1],[1,.53],[0,.53]],L:[[0,1],[0,0],[1,0]],A:[[0,0],[.5,1],[1,0],null,[.22,.42],[.78,.42]],H:[[0,0],[0,1],null,[0,.5],[1,.5],null,[1,0],[1,1]]};
   signage.strokePaths(geo,'SPLASH',glyphs,(i,point)=>[x+(i-2.5)*.88+(point[0]-.5)*.55,3.77+point[1]*.64,z+3.74],.055,cream,6);
   // A crest of sculpted water above the sign, visible from the overhead camera.
   for(const [u,h,r] of [[-1.36,4.81,.30],[-.75,5.02,.36],[0,5.19,.43],[.74,5.02,.36],[1.35,4.81,.30]]){
    sphere(x+u,h,z+3.32,r,r*1.25,.24,aqua,10,6);
    sphere(x+u-.07,h+.13,z+3.39,r*.40,r*.45,.09,'#d9f7ef',6,4);
   }
   // Life rings on the corner pillars, without narrowing the passenger lanes.
   for(const side of [-1,1]){
    const X=x+side*5.35,Z=z+3.44;
    for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8;rod([X+.39*Math.cos(a),2.05+.39*Math.sin(a),Z],[X+.39*Math.cos(b),2.05+.39*Math.sin(b),Z],.105,i%4<2?coral:cream,5)}
   }
  }
 }
 function splashBoat(){
  const hull='#e87936',accent='#ffd468';
  const rings=[{z:-.94,w:.30},{z:-.69,w:.58},{z:.53,w:.58},{z:.96,w:.32},{z:1.12,w:.08}];
  for(let i=1;i<rings.length;i++){
   const a=rings[i-1],b=rings[i];
   for(const sign of [-1,1]){
    const rail=(p,y,k)=>[sign*p.w*k,y,p.z];
    quad(rail(a,-.20,.72),rail(b,-.20,.72),rail(b,.13,1),rail(a,.13,1),hull);
    quad(rail(a,.13,1),rail(b,.13,1),rail(b,.20,.89),rail(a,.20,.89),accent);
   }
   quad([-a.w,.04,a.z],[-b.w,.04,b.z],[b.w,.04,b.z],[a.w,.04,a.z],'#633e33');
  }
  for(const Z of [-.42,.39]){
   box(0,.05,Z,1.01,.17,.36,'#46788d');
   box(0,.17,Z-.2,1.01,.22,.085,'#28546c');
  }
  box(0,.12,-.91,.53,.16,.08,hull);
 }
 let boat;
 return {splash:{
  build:({x,z,part})=>splashStation(x,z,part),
  motion:{
   prepare(upload){boat=upload(splashBoat)},
   draw(mesh,b,r,tint){
    if(!b.route||!r?.track)return;
    if(r.fleet){
     let visible=false;
     for(const carrier of r.fleet.carriers){
      if(carrier.state==='parked')continue;
      mesh(boat,0,-1,0,undefined,tint,ParkRides.partPose(b,r,'boat',carrier));
      visible=true;
     }
     if(visible)return;
    }
    mesh(boat,0,-1,0,undefined,tint,ParkRides.partPose(b,r,'boat'));
   }
  }
 }};

 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSplashLocalModel;

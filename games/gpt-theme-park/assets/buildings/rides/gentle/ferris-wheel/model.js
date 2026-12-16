'use strict';
const ParkFerrisLocalModel=(()=>{
 function create(geo,ParkModel,ParkRides){
 const {palette,box,rod,sphere,surface,appendPose,beveledBox,smoothRod,roundedPost,bevelTrim,getModelProfile}=geo;
 function wheelRim(cx,cy,z,r){for(let i=0;i<36;i++){const a=i*2*Math.PI/36,b=(i+1)*2*Math.PI/36;for(const Z of [z-.24,z+.24])rod([cx+r*Math.cos(a),cy+r*Math.sin(a),Z],[cx+r*Math.cos(b),cy+r*Math.sin(b),Z],.09,palette.teal,6)}
 }
 const wheelColors=[palette.red,palette.gold,palette.blue,palette.cream];
 function ferrisRim(w,grand){
  const r=w.radius;
  wheelRim(0,0,0,r);
  for(let i=0;i<w.cars;i++){
   const a=i*2*Math.PI/w.cars,X=r*Math.sin(a),Y=-r*Math.cos(a);
   for(const Z of [-.24,.24])rod([0,0,Z],[X,Y,Z],.064,palette.dark,6);
   rod([X,Y,-.48],[X,Y,.48],.09,surface(palette.gold,'polishedMetal'),6);
  }
  sphere(0,0,0,.34,.34,.52,palette.gold,12,8);
  if(grand){
   // Decorative inner ring and short triangulated rim braces, baked into the rim mesh.
   const inner=r-.52,segments=40;
   for(let i=0;i<segments;i++){
    const a=i*2*Math.PI/segments,b=(i+1)*2*Math.PI/segments;
    for(const Z of [-.24,.24]){
     rod([inner*Math.cos(a),inner*Math.sin(a),Z],[inner*Math.cos(b),inner*Math.sin(b),Z],.055,palette.gold,5);
     if(i%2===0)rod([inner*Math.cos(a),inner*Math.sin(a),Z],[r*Math.cos(b),r*Math.sin(b),Z],.035,'#a9d3d4',5);
    }
    if(i%2===0)for(const Z of [-.34,.34])sphere(r*Math.cos(a),r*Math.sin(a),Z,.105,.105,.075,i%4===0?'#fff0ba':'#e6f4f0',6,4);
   }
   for(let i=0;i<8;i++){const a=i*Math.PI/4;for(const Z of [-.23,.23])rod([.48*Math.cos(a),.48*Math.sin(a),Z],[inner*Math.cos(a+.16),inner*Math.sin(a+.16),Z],.042,'#6c9da2',5)}
   sphere(0,0,0,.49,.49,.55,palette.teal,12,8);
   for(const Z of [-.54,.54])sphere(0,0,Z,.30,.30,.10,palette.gold,12,6);
  }
 }
 function ferrisCabin(color){
  color=surface(color,'paintedMetal');
  const trim=surface(palette.gold,'polishedMetal');
  // The hanger is the origin; the cabin hangs below it and never spins with the rim.
  for(const X of [-.70,.70])for(const Z of [-.48,.48]){
   rod([X,.10,Z],[X,-1.53,Z],.035,palette.dark,5);
   rod([0,0,0],[X,.10,Z],.045,trim,5);
  }
  beveledBox(0,-1.71,0,1.58,.15,1.30,palette.dark);
  beveledBox(0,-1.56,-.49,1.56,.95,.17,color);
  box(0,-1.46,-.20,1.32,.19,.65,color);
  for(const X of [-.72,.72])box(X,-1.56,0,.12,.70,1.12,color);
  beveledBox(0,-1.56,.55,1.55,.38,.11,color);
  smoothRod([-.72,-.90,.55],[.72,-.90,.55],.036,trim,6);
  for(const X of [-.72,.72])rod([X,-1.18,.55],[X,-.90,.55],.036,trim,6);
  for(const X of [-.72,.72])box(X,-1.50,.04,.025,.09,.99,trim);
  bevelTrim(0,-1.48,.615,1.40,.075,.035,trim);
  for(const X of [-.49,.49])sphere(X,-1.29,.62,.065,.065,.04,'#fff0ba',6,4);
  // Open cabins keep seated visitors visible; no roof intersects heads.
 }
 function ferrisBase(x,z,hub){
  box(x,.025,z,11.76,.13,7.76,'#c1bba9');
  box(x,.16,z+.1,9.4,.12,3.8,'#e4dac1');
  for(const Z of [-1.35,1.35]){
   for(const X of [-3.1,3.1]){
    box(x+X,.16,z+Z,.68,.30,.68,palette.dark);
    smoothRod([x+X,.46,z+Z],[x,hub,z+Z],.21,'#e9d3a0',8);
   }
   rod([x,hub,z+Z],[x,hub,z],.18,palette.dark,8);
  }
  // Front loading apron, clear entrance and exit, low side landscaping.
  box(x,.28,z+1.7,7.4,.12,1.55,'#cfbd9c');
  for(const X of [-5.3,5.3]){
   box(x+X,.16,z+2.4,.75,.30,2.10,'#9b9c87');
   for(const Z of [-.68,0,.68])sphere(x+X,.66,z+2.4+Z,.28,.28,.28,'#69a35d',8,5);
  }
  for(const X of [-5.1,5.1])for(let i=0;i<5;i++){
   const Z=z-3.2+i*1.12;roundedPost(x+X,.16,Z,.065,.87,palette.dark);
   if(i<4)box(x+X,.81,Z+.56,.10,.08,1.12,palette.teal);
  }
  for(const X of [-4.9,0,4.9])box(x+X,.16,z+3.55,.14,.85,.14,palette.dark);
  box(x,.88,z+3.55,1.15,.10,.12,palette.teal);
 }
 function grandFerrisBase(x,z,hub){
  const stone='#ddd2b6',navy='#294b5d',cream='#f3e5c2',teal='#3b9297';
  box(x,.025,z,15.76,.13,7.76,'#b8baa8');
  box(x,.16,z,13.8,.12,5.9,stone);
  box(x,.28,z+.75,11.7,.12,2.75,'#ccbda1');
  for(const Z of [-1.60,1.60]){
   for(const X of [-4.7,4.7]){
    beveledBox(x+X,.16,z+Z,.92,.30,.86,navy);
    smoothRod([x+X,.46,z+Z],[x,hub,z+Z],.25,cream,8);
    rod([x+X*.95,.59,z+Z],[x+.46*X,hub*.57,z+Z],.085,teal,6);
    rod([x+X,.53,z+Z],[x,hub*.57,z+Z],.08,palette.gold,6);
   }
   rod([x,hub,z+Z],[x,hub,z],.24,navy,8);
   sphere(x,hub,z+Z,.33,.33,.21,palette.gold,10,6);
  }
  // Loading apron is unobstructed at the two front ports (local x ±5).
  for(const X of [-7.15,7.15]){
   box(x+X,.16,z+2.20,.82,.40,2.55,'#9e9f89');
   for(const Z of [-.82,0,.82])sphere(x+X,.65,z+2.20+Z,.31,.33,.30,'#6ba15e',8,5);
   for(let i=0;i<6;i++){
    const Z=z-3.25+i*1.24;
    roundedPost(x+X,.16,Z,.075,.88,navy);
    if(i<5){box(x+X,.91,Z+.62,.11,.10,1.24,teal);box(x+X,.55,Z+.62,.08,.07,1.24,navy)}
   }
  }
  for(const X of [-6.45,-3.35,3.35,6.45]){
   box(x+X,.16,z+3.48,.23,1.05,.23,navy);
   sphere(x+X,1.31,z+3.48,.16,.16,.16,'#fff0b6',8,5);
  }
  box(x,.16,z+3.49,5.45,.30,.28,navy);
  for(const X of [-2.60,2.60])box(x+X,.46,z+3.49,.16,.62,.16,teal);
  box(x,1.08,z+3.49,5.40,.12,.18,teal);
  box(x,.65,z+3.48,2.68,.45,.18,navy);
  box(x,.73,z+3.60,2.42,.29,.05,palette.gold);
  // Three small wheel motifs on the front sign.
  for(const X of [-.70,0,.70])sphere(x+X,.88,z+3.64,.13,.13,.04,teal,8,5);
 }
 function variant(grand){
  let rim,uploadCabin;
  const makeRim=wheel=>ferrisRim(wheel,grand);
  function preview(b){
   const wheel=ParkModel.items[b.id].ride.wheel;
   appendPose(()=>makeRim(wheel),ParkRides.partPose(b,null,'rim'));
   for(let i=0;i<wheel.cars;i++)appendPose(()=>ferrisCabin(wheelColors[i%4]),ParkRides.partPose(b,null,'cabin',i));
  }
  return {
   build({b,item,f,x,z,part}){
    if(part==='track')preview({...b,rot:0,x:f.x+(f.w-item.w)/2,z:f.z+(f.h-item.h)/2});
    else (grand?grandFerrisBase:ferrisBase)(x,z,item.ride.wheel.hub);
   },
   preview,ghost:preview,
   motion:{
    prepare(upload,item){
     rim=upload(()=>makeRim(item.ride.wheel));
     uploadCabin=upload;
    },
    draw(mesh,b,r,tint){
     const key=getModelProfile().key;
     if(!cabins.has(key))cabins.set(key,wheelColors.map(color=>uploadCabin(()=>ferrisCabin(color))));
     const models=cabins.get(key);
     mesh(rim,0,-1,0,undefined,tint,ParkRides.partPose(b,r,'rim'));
     for(let i=0;i<ParkModel.items[b.id].ride.wheel.cars;i++){
      mesh(models[i%4],0,-1,0,undefined,tint,ParkRides.partPose(b,r,'cabin',i));
     }
    }
   }
  };
 }
 const cabins=new Map();
 return {wheelRim,models:{ferris_wheel:variant(true),ferris_wheel_legacy:variant(false)}};

 }
 return {create};
})();

if(typeof module!=='undefined')module.exports=ParkFerrisLocalModel;

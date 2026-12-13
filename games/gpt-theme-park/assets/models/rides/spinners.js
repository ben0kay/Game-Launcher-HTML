'use strict';
const ParkSpinnerModels=(()=>{
 function create(geo,ParkModel,ParkRides){
 const {palette,disk,cylinder,rod,box,sphere,quad,tri}=geo;
 function carouselBase(x,z){disk(x+.3,z+.25,3.85,3.7,'#78b64e');cylinder(x,.05,z,3.8,3.8,.23,palette.edge,48)}
 function carousel(x,z){
 cylinder(x,.28,z,3.55,3.55,.20,palette.gold,48);
 cylinder(x,.48,z,.48,.48,3.05,palette.teal,24);cylinder(x,.48,z,1.0,.75,.20,palette.cream,24);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,X=x+Math.cos(a)*2.5,Z=z+Math.sin(a)*2.5,col=i%2?palette.blue:palette.red;
 rod([X,.52,Z],[X,3.65,Z],.07,palette.gold,12);if(i===0){box(X,.48,Z,.94,.10,1.06,palette.teal);for(const side of [-1,1])box(X+side*.49,.58,Z,.07,.39,1.06,palette.gold);box(X,.58,Z-.50,.94,.39,.07,palette.teal);continue}sphere(X,1.2,Z,.55,.37,.36,col);sphere(X+.31,1.53,Z,.25,.34,.24,col);sphere(X+.5,1.65,Z,.20,.16,.21,palette.cream)}
 for(let i=0;i<32;i++){const a=i*Math.PI/16,b=(i+1)*Math.PI/16;const p=[x+3.45*Math.cos(a),3.4,z+3.45*Math.sin(a)],q=[x+3.45*Math.cos(b),3.4,z+3.45*Math.sin(b)],P=[x+1.8*Math.cos(a),4.55,z+1.8*Math.sin(a)],Q=[x+1.8*Math.cos(b),4.55,z+1.8*Math.sin(b)];const col=i%4<2?palette.red:palette.cream;quad(p,P,Q,q,col);tri([x,5.15,z],Q,P,col)}
 cylinder(x,3.27,z,3.5,3.5,.14,palette.gold,48);for(let i=0;i<24;i++){let a=i*Math.PI/12;sphere(x+3.44*Math.cos(a),3.25,z+3.44*Math.sin(a),.13,.13,.13,palette.cream,10,6)}
 sphere(x,5.2,z,.30,.35,.30,palette.gold);
 }
 function roundaboutSwings(x,z,item){
  cylinder(x,2.48,z,.96,.42,.28,'#efa758',18);
  for(const [i,slot] of item.ride.slots.entries()){
   const X=x+slot.x,Z=z+slot.z,color=['#e76869','#62acd4','#f5bd54','#74bd90'][i];
   rod([x,2.53,z],[X,2.53,Z],.078,'#3f7a85',7);
   for(const side of [-1,1]){
    const u=slot.z*.16*side,v=-slot.x*.16*side;
    rod([X+u,2.53,Z+v],[X+u,.59,Z+v],.027,'#a4b8bc',5);
   }
   box(X,.47,Z,.62,.14,.62,color);
   box(X-slot.x*.16,.61,Z-slot.z*.16,.19,.29,.19,color);
  }
 }
 function roundaboutBase(x,z){
  cylinder(x,.04,z,2.5,2.47,.13,'#68aab0',28);
  cylinder(x,.18,z,.17,.15,2.41,'#557e91',12);
 }
 function spinner(base,moving){
  function pivot(f){return [(f.x+f.w/2)*2,(f.z+f.h/2)*2]}
  function preview(b){
   const item=ParkModel.items[b.id],f=ParkModel.footprint(b.id,b.x,b.z,b.rot);
   const [x,z]=pivot(f);
   moving(x,z,item);
  }
  return {
   build({x,z,item,part}){(part==='track'?moving:base)(x,z,item)},
   preview,
   motion:{
    build:preview,
    draw(mesh,b,r,tint,instance){
     const f=ParkModel.footprint(b.id,b.x,b.z,b.rot);
     mesh(instance,0,-1,b.rot*Math.PI/2+(r?.angle||0),pivot(f),tint);
    }
   }
  };
 }
  // Kraken: one static platform and three shared moving mesh templates.
 const purple='#7244a1',violet='#a66dd4',dark='#27354b',teal='#39bdb5',gold='#f1be64';
 function krakenBase(x,z){
  box(x,.025,z,19.76,.14,19.76,'#a7b0a6');
  cylinder(x,.16,z,8.85,8.85,.20,'#314f66',48);
  cylinder(x,.36,z,8.50,8.50,.08,'#4f8588',48);
  for(let i=0;i<24;i++){const a=i*Math.PI/12,X=x+8.65*Math.cos(a),Z=z+8.65*Math.sin(a);sphere(X,.40,Z,.12,.09,.12,gold,6,4)}
  cylinder(x,.44,z,1.8,1.4,.58,dark,24);cylinder(x,1.02,z,1.42,1.42,.33,teal,24);
  // Keep the front entrance and rear exit clear at local x=-1.
  for(const sign of [-1,1]){
   box(x-1,.16,z+sign*9.18,2.25,.13,1.3,'#d4c8a7');
   for(const X of [-9.65,-2.15,.15,9.65])box(x+X,.17,z+sign*9.65,.13,1.06,.13,dark);
   for(const [lo,hi] of [[-9.65,-2.15],[.15,9.65]])for(const h of [.58,1.12])box(x+(lo+hi)/2,h,z+sign*9.65,hi-lo,.08,.12,teal);
   for(const X of [-9.65,9.65]){box(x+X,.17,z,.13,1.06,.13,dark);for(const h of [.58,1.12])box(x+X,h,z+sign*4.8,.12,.08,9.6,teal)}
   for(const X of [-2.15,.15]){box(x+X,1.24,z+sign*9.65,.21,.38,.21,purple);sphere(x+X,1.70,z+sign*9.65,.13,.14,.13,gold,8,5)}
  }
  // Gate names are conveyed by the standard access arrows, not new UI.
 }
 function krakenSite(x,z){
  box(x,.03,z,19.6,.10,19.6,'#bcb19a');
  for(const X of [-2.7,2.7])for(const Z of [-2.7,2.7]){
   rod([x+X,.13,z+Z],[x+X,4.6,z+Z],.09,gold,6);
   rod([x+X,.25,z+Z],[x-X,4.5,z+Z],.055,'#a88b61',5);
   for(const h of [1.6,3.2,4.6])rod([x+X,h,z+Z],[x-X,h,z+Z],.065,gold,5);
  }
 }
 function krakenHead(){
  cylinder(0,-.12,0,1.38,1.42,.45,dark,24);
  sphere(0,1.65,0,1.72,2.05,1.66,purple,24,14);
  sphere(0,2.75,-.2,1.33,1.02,1.37,violet,18,10);
  for(const X of [-.69,.69]){
   sphere(X,1.74,1.39,.53,.59,.37,'#f3edcf',14,9);
   sphere(X,1.76,1.69,.24,.32,.13,teal,12,8);
   sphere(X,1.76,1.78,.105,.20,.065,dark,10,6);
   rod([X-.36,2.32,1.48],[X+.34,2.43,1.48],.09,dark,7);
  }
  rod([-.35,.95,1.48],[.35,.95,1.48],.065,dark,8);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;sphere(1.25*Math.cos(a),.42,1.25*Math.sin(a),.26,.24,.26,gold,8,5)}
 }
 function krakenArm(w){
  const L=w.length,points=[[0,0,0],[0,.22,L*.28],[0,.46,L*.58],[0,.20,L*.82],[0,0,L]];
  for(let i=0;i<points.length-1;i++)rod(points[i],points[i+1],.41-i*.045,purple,10);
  for(let i=0;i<points.length;i++){const q=points[i],r=.43-i*.045;sphere(...q,r,r,r,violet,10,7)}
  for(let i=1;i<=7;i++){const z=L*i/8; sphere(0,-.27,z,.22,.11,.22,teal,8,5)}
  rod([0,.38,.2],[0,.64,L*.58],.055,gold,6);
 }
 function krakenPod(){
  box(0,-.23,0,1.97,.28,1.48,dark);
  box(0,.05,0,1.84,.19,1.33,teal);
  for(const X of [-.43,.43]){
   box(X,.24,.02,.74,.16,.70,violet);
   box(X,.24,-.42,.75,.78,.17,purple);
   for(const dx of [-.34,.34])rod([X+dx,.36,-.35],[X+dx,.68,.40],.055,gold,6);
   rod([X-.34,.68,.40],[X+.34,.68,.40],.055,gold,6);
  }
  for(const X of [-.94,.94])sphere(X,.22,.26,.09,.11,.09,gold,8,5);
 }
 function kraken(){
  const {appendPose,vertexCount}=geo;
  let upload,parts;
  function poses(b,def,time,emit){
   emit('head',()=>krakenHead(),ParkRides.radialWavePose(b,def,time));
   for(let arm=0;arm<def.radialWave.arms;arm++){
    emit('arm',()=>krakenArm(def.radialWave),ParkRides.radialWavePose(b,def,time,arm));
    emit('pod',krakenPod,ParkRides.radialWavePose(b,def,time,arm,true));
   }
  }
  function preview(b){const def=ParkModel.items[b.id].ride;poses(b,def,0,(_k,make,p)=>appendPose(make,p))}
  return {
   build({b,item,x,z,part}){
    if(part==='site'){krakenSite(x,z);return}
    if(part==='track'){
     const start=vertexCount();preview({...b,rot:0});
     return Array(vertexCount()-start).fill(.12);
    }
    krakenBase(x,z);
   },
   preview,ghost:preview,
   motion:{
    prepare(make){upload=make},
    draw(mesh,b,r,tint){
     const def=ParkModel.items[b.id].ride,time=r?.phase==='running'?r.time:0;
     if(!parts)parts={head:upload(krakenHead),arm:upload(()=>krakenArm(def.radialWave)),pod:upload(krakenPod)};
     poses(b,def,time,(key,_make,p)=>mesh(parts[key],0,-1,0,undefined,tint,p));
    }
   }
  };
 }
 return {carousel:spinner(carouselBase,carousel),mini_roundabout:spinner(roundaboutBase,roundaboutSwings),kraken:kraken()};

 }
 return {create};
})();

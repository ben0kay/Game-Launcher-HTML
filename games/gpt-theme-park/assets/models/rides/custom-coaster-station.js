'use strict';
// Steel Viper static station art. Train and procedural-track certification are independent.
const ParkCustomCoasterStation=(()=>{
 const freeze=Object.freeze;
 // Model-centred world units; ports are future catalogue tile coordinates.
 const Profiles=typeof ParkTrackProfiles!=='undefined'?ParkTrackProfiles:require('../../../simulation/tracks/profiles.js');
 const design=Profiles.stationDesign;
 function create(geo){
  const {box,rod,quad,tri,surface}=geo;
  function build({x=0,z=0}={}){
   const metal=surface('#242e35','paintedMetal'),teal=surface('#526d30','paintedMetal'),gold=surface('#b8e84d','paintedMetal'),
    rail=surface('#a5da37','paintedMetal'),concrete=surface('#777f80','concrete'),deck=surface('#aeb4ae','concrete'),
    glass=surface('#78adb0','glass'),light=surface('#d6ffa1','emissive'),roofDark=surface('#303a42','paintedMetal'),roofMid=surface('#46535a','paintedMetal'),black=surface('#17252c','paintedMetal');
   const B=(X,Y,Z,W,H,D,C)=>box(x+X,Y,z+Z,W,H,D,C);
   const P=(X,Y,Z)=>[x+X,Y,z+Z];
   const R=(a,b,r,c,n=6)=>rod(P(...a),P(...b),r,c,n);
   // Ground slab, central rail trench and separate raised loading platforms.
   B(0,.04,0,15.8,.14,9.8,concrete);
   B(0,.18,-1.3,15.72,.12,2.15,metal);
   B(0,.18,1.35,15.7,.83,2.9,deck); B(0,.18,-3.48,15.7,.83,1.38,deck);
   for(const Z of [-2.76,-.10]) B(0,1.015,Z,15.7,.035,.13,gold);
   // Shallow entrance and exit ramps, open at the front, one on either end.
   for(const X of [-5,5]){
    const a=P(X-.95,.19,4.9),b=P(X+.95,.19,4.9),c=P(X+.95,1.01,2.8),d=P(X-.95,1.01,2.8);
    quad(a,d,c,b,deck);tri(a,P(X-.95,.19,2.8),d,concrete);tri(b,c,P(X+.95,.19,2.8),concrete);
    for(const s of [-1,1])R([X+s*.98,.97,4.85],[X+s*.98,1.79,2.85],.045,metal);
   }
   // Fixed station rails; the two socket positions terminate at footprint edges.
   const {gauge,railRadius,railY,centerZ}=design.track;
   for(const s of [-1,1])R([design.track.anchors.entry.x,railY,centerZ+s*gauge/2],[design.track.anchors.exit.x,railY,centerZ+s*gauge/2],railRadius,rail,8);
   for(let i=0;i<20;i++){
    const X=-7.6+i*.8;B(X,.85,centerZ,.14,.10,1.25,metal);
    if(i%2===0)B(X,.30,centerZ,.23,.55,.60,metal);
   }
   // Industrial portal frames, cross-bracing and bright platform lights.
   for(const X of [-7.35,-3.65,0,3.65,7.35]){
    for(const Z of [-4.05,2.45]){
     B(X,.18,Z,.54,.24,.54,concrete);B(X,.42,Z,.31,3.73,.31,metal);
     B(X,3.79,Z,.54,.24,.45,gold);
    }
    R([X,4.15,-4.05],[X,4.15,2.45],.095,metal);
    R([X,4.15,-4.05],[X,5.06,-.80],.075,metal);
    R([X,5.06,-.80],[X,4.15,2.45],.075,metal);
    B(X,4.05,.85,.38,.055,.85,light);
    // Knee braces stay above the pedestrian and future carrier lanes.
    for(const Z of [-4.05,2.45])R([X,3.48,Z],[X,4.15,Z+(Z<0?.68:-.68)],.065,metal,6);
   }
   // Segmented two-tone steel roof with a lime longitudinal spine and fascia.
   const ends=[-7.76,7.76],sides=[-4.36,2.76],ridge=-.80;
   const cuts=[-7.76,-5.82,-3.88,-1.94,0,1.94,3.88,5.82,7.76];
   for(let i=0;i<cuts.length-1;i++){
    const X=cuts[i],XX=cuts[i+1],col=i%2?roofMid:roofDark;
    for(const side of sides){
     const shoulder=ridge+(side-ridge)*.20;
     const A=P(X,4.20,side),B1=P(XX,4.20,side),C=P(XX,4.936,shoulder),D=P(X,4.936,shoulder);
     const E=P(XX,5.12,ridge),F=P(X,5.12,ridge);
     if(side<ridge){quad(A,D,C,B1,col);quad(D,F,E,C,gold);}
     else{quad(A,B1,C,D,col);quad(D,C,E,F,gold);}
    }
   }
   for(const Z of sides){
    B(0,4.08,Z,15.6,.19,.18,metal);
    B(0,4.20,Z,15.6,.075,.11,gold);
   }
   R([-7.76,5.12,ridge],[7.76,5.12,ridge],.08,metal);
   for(const X of cuts.slice(1,-1))for(const Z of sides)R([X,4.23,Z],[X,5.15,ridge],.045,metal,4);
   // Exposed rear X-bracing, kept behind the platform edge and rail envelope.
   for(const [A,B1] of [[-7.35,-3.65],[-3.65,0],[0,3.65],[3.65,7.35]]){
    R([A,1.15,-4.05],[B1,3.83,-4.05],.06,metal,4);
    R([B1,1.15,-4.05],[A,3.83,-4.05],.06,metal,4);
   }
   // Front safety rail with two clear 1.9 wu portals and contrasting signs.
   for(const [a,b] of [[-7.6,-6.12],[-3.88,3.88],[6.12,7.6]]){
    for(const Y of [1.36,1.91])R([a,Y,2.72],[b,Y,2.72],.047,metal);
    for(let X=a;X<=b+.001;X+=.72)B(X,1.01,2.72,.065,.94,.065,metal);
   }
   for(const X of [-5,5]){
    const color=X<0?teal:gold;
    for(const s of [-1,1])B(X+s*1.04,.18,4.63,.14,2.65,.18,metal);
    B(X,2.83,4.63,2.25,.38,.20,color);
    B(X,2.92,4.745,1.15,.11,.035,light);
   }
   // Glazed operator booth, outside the moving-train lane.
   B(6.55,1.01,1.65,1.15,.85,1.15,metal);B(6.55,1.86,1.65,1.15,.9,1.15,glass);
   B(6.55,2.76,1.65,1.24,.13,1.24,metal);
   // Distinctive Viper fascia: a snake-head emblem and simple raised VIPER lettering.
   B(0,3.50,2.83,7.05,.83,.20,black);
   B(0,4.26,2.84,7.05,.075,.22,gold);
   const face=2.96;
   const S=(a,b,r=.047,col=gold)=>R([a[0],a[1],face],[b[0],b[1],face],r,col,4);
   const logo=[[-2.98,4.14],[-2.58,4.14],[-2.34,3.98],[-2.68,3.83],[-2.92,3.70],[-2.52,3.66]];
   for(let i=1;i<logo.length;i++)S(logo[i-1],logo[i],.075);
   tri(P(-2.98,4.20,face),P(-2.98,4.05,face),P(-3.19,4.125,face),gold);
   B(-2.98,4.12,face,.065,.065,.065,light);
   const letters=[
    [[[0,.52],[.22,0],[.44,.52]]],
    [[[.22,0],[.22,.52]],[[.06,.52],[.38,.52]],[[.06,0],[.38,0]]],
    [[[0,0],[0,.52],[.32,.52],[.44,.42],[.44,.31],[.32,.24],[0,.24]]],
    [[[.44,.52],[0,.52],[0,0],[.44,0]],[[0,.26],[.34,.26]]],
    [[[0,0],[0,.52],[.32,.52],[.44,.42],[.44,.31],[.32,.24],[0,.24]],[[.23,.24],[.46,0]]]
   ];
   for(let i=0;i<letters.length;i++)for(const line of letters[i])for(let k=1;k<line.length;k++){
    const pos=p=>[-1.66+i*.85+p[0],3.66+p[1]];
    S(pos(line[k-1]),pos(line[k]),.052,light);
   }

  }
  // Prepared only when the asset becomes operational in COASTER-05B.
  // Current construction-only stations allocate no train GPU buffer.
  let trainMesh;
  return {build,motion:{
   prepare(upload,item){if(item.ride?.operational===false)return;trainMesh=upload(()=>ParkSteelViperCar.build(geo,item.coasterTrackProfile))},
   draw(mesh,b,r,tint){if(!trainMesh||!r?.circuit)return;for(let car=0;car<r.circuit.cars;car++){const pose=ParkRideMotion.partPose(b,r,'car',car);if(pose)mesh(trainMesh,0,-1,0,undefined,tint,pose)}}
  }};
 }
 return freeze({design,create});
})();
if(typeof module!=='undefined')module.exports=ParkCustomCoasterStation;

'use strict';
// COASTER-01B station art only. Do not expose a purchasable asset until the
// station/profile envelopes and live placement/save transactions are certified.
const ParkCustomCoasterStation=(()=>{
 const freeze=Object.freeze;
 // Model-centred world units; ports are future catalogue tile coordinates.
 const design=freeze({id:'custom_coaster_station',w:8,h:5,height:5.3,
  ports:freeze([freeze({role:'entrance',x:1,z:5,dx:0,dz:1,apron:2}),freeze({role:'exit',x:6,z:5,dx:0,dz:1,apron:2})]),
  track:freeze({gauge:.86,railRadius:.105,railY:1.05,centerZ:-1.3,
   anchors:freeze({entry:freeze({x:-8,y:1.05,z:-1.3,yaw:Math.PI/2,pitch:0}),exit:freeze({x:8,y:1.05,z:-1.3,yaw:Math.PI/2,pitch:0})})})});
 function create(geo){
  const {box,rod,quad,tri,surface}=geo;
  function build({x=0,z=0}={}){
   const metal=surface('#253c4d','paintedMetal'),teal=surface('#287b83','paintedMetal'),gold=surface('#eab658','paintedMetal'),
    rail=surface('#e68a40','paintedMetal'),concrete=surface('#a9b2ad','concrete'),deck=surface('#c3b69d','concrete'),
    glass=surface('#6ba9b2','glass'),light=surface('#fbe3a2','emissive');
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
   for(const s of [-1,1])R([-7.99,railY,centerZ+s*gauge/2],[7.99,railY,centerZ+s*gauge/2],railRadius,rail,8);
   for(let i=0;i<20;i++){
    const X=-7.6+i*.8;B(X,.85,centerZ,.14,.10,1.25,metal);
    if(i%2===0)B(X,.30,centerZ,.23,.55,.60,metal);
   }
   // Open-sided station roof, exposed structural trusses and bright platform lights.
   for(const X of [-7.35,-3.65,0,3.65,7.35]){
    for(const Z of [-4.05,2.45]){
     B(X,.18,Z,.45,.20,.45,concrete);B(X,.38,Z,.24,3.77,.24,metal);
    }
    R([X,4.15,-4.05],[X,4.15,2.45],.095,metal);
    R([X,4.15,-4.05],[X,5.06,-.80],.075,metal);
    R([X,5.06,-.80],[X,4.15,2.45],.075,metal);
    B(X,4.05,.85,.38,.055,.85,light);
   }
   const ends=[-7.76,7.76],sides=[-4.36,2.76],ridge=-.80;
   for(const side of sides){
    const A=P(ends[0],4.20,side),B1=P(ends[1],4.20,side),C=P(ends[1],5.12,ridge),D=P(ends[0],5.12,ridge);
    if(side<ridge)quad(A,D,C,B1,teal);else quad(A,B1,C,D,teal);
    B(0,4.14,side,15.6,.15,.15,gold);
   }
   R([-7.76,5.12,ridge],[7.76,5.12,ridge],.08,metal);
   for(const X of [-6,-4,-2,0,2,4,6])for(const Z of sides)R([X,4.23,Z],[X,5.15,ridge],.045,metal,4);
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
   B(5.9,1.01,1.65,1.15,.85,1.15,metal);B(5.9,1.86,1.65,1.15,.9,1.15,glass);
   B(5.9,2.76,1.65,1.24,.13,1.24,metal);
   // Front fascia uses a simple chevron motif instead of hardcoded ride naming.
   B(0,3.72,2.80,4.2,.56,.18,metal);
   for(const X of [-.7,0,.7]){
    R([X-.20,3.84,2.91],[X+.15,4.0,2.91],.045,light);
    R([X+.15,4.0,2.91],[X-.20,4.16,2.91],.045,light);
   }
  }
  return {build};
 }
 return freeze({design,create});
})();
if(typeof module!=='undefined')module.exports=ParkCustomCoasterStation;

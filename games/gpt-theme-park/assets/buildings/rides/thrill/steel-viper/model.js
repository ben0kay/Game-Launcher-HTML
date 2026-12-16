'use strict';
// Steel Viper static station art. Train and procedural-track certification are independent.
const ParkSteelViperLocalModel=(()=>{
 const freeze=Object.freeze;
 // Model-centred world units; ports are future catalogue tile coordinates.
 const Profiles=typeof ParkTrackProfiles!=='undefined'?ParkTrackProfiles:require('../../../../../simulation/tracks/profiles.js');
 const design=Profiles.stationDesign;
 function create(geo){
  const {box,rod,quad,tri,surface}=geo;
  function build({x=0,z=0}={}){
   const metal=surface('#242e35','paintedMetal'),gold=surface('#b8e84d','paintedMetal'),
    rail=surface('#a5da37','paintedMetal'),concrete=surface('#777f80','concrete'),deck=surface('#aeb4ae','concrete'),
    glass=surface('#78adb0','glass'),light=surface('#d6ffa1','emissive'),roofDark=surface('#1f3034','paintedMetal'),roofMid=surface('#293d40','paintedMetal'),black=surface('#17252c','paintedMetal');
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
   // Prestige IV roof: sculpted hood, swept tips, overlapping armour bands and a raised spine.
   // All ornament stays inside the existing 16 x 10 x 5.3 station envelope.
   const jade=surface('#345844','paintedMetal'),emerald=surface('#698c35','paintedMetal'),
    bronze=surface('#c2a65c','paintedMetal'),warm=surface('#ffe7a2','emissive'),
    ivory=surface('#f3dfa5','paintedMetal'),scaleDark=surface('#203c37','paintedMetal'),
    scaleLight=surface('#486d43','paintedMetal');
   const cuts=[-7.76,-6.7,-5.3,-3.6,-1.8,0,1.8,3.6,5.3,6.7,7.76];
   const levels=[-4.42,-3.62,-2.3,-1.12,-.48,.75,2.1,2.92];
   const roofY=(X,Z)=>{
    const t=Math.abs(X)/7.76, end=Math.pow(t,6);
    const section=[4.25,4.45,4.83,5.05,5.05,4.83,4.45,4.25][levels.indexOf(Z)];
    return section+end*(.83-.74*Math.max(0,1-Math.abs(Z+.8)/3.72));
   };
   for(let i=0;i<cuts.length-1;i++)for(let j=0;j<levels.length-1;j++){
    const A=cuts[i],C=cuts[i+1],Z=levels[j],ZZ=levels[j+1];
    const p=P(A,roofY(A,Z),Z),q=P(A,roofY(A,ZZ),ZZ),r=P(C,roofY(C,ZZ),ZZ),s=P(C,roofY(C,Z),Z);
    quad(p,q,r,s,j===0||j===6?jade:j===3?emerald:(i+j)%2?roofDark:roofMid);
    if(j===0||j===6){
     const E=j===0?Z:ZZ,ya=roofY(A,E),yc=roofY(C,E);
     const a=P(A,ya,E),b=P(C,yc,E),c=P(C,yc-.15,E),d=P(A,ya-.15,E);
     if(j===0)quad(a,b,c,d,metal);else quad(b,a,d,c,metal);
     R([A,ya-.035,E],[C,yc-.035,E],.045,gold,4);
    }
   }
   // Low raised gold-edged skylight spine, with panel seams.
   B(0,5.025,-.80,10.0,.20,.62,black);
   B(0,5.225,-.80,9.92,.055,.48,bronze);
   for(let i=0;i<9;i++)B(-4.36+i*1.09,5.245,-.80,1.0,.035,.34,warm);
   // Ornamental cladding on existing support columns.
   for(const X of [-7.35,-3.65,0,3.65,7.35]){
    for(const Z of [-4.05,2.45]){
     B(X,.42,Z,.43,3.33,.43,jade);
     B(X,.45,Z,.58,.20,.56,metal);
     B(X,.64,Z,.51,.09,.49,bronze);
     B(X,3.68,Z,.58,.18,.55,metal);
     B(X,3.86,Z,.51,.09,.49,bronze);
    }
   }
   for(const X of [-6.7,-3.6,0,3.6,6.7])for(let j=0;j<levels.length-1;j++){
    const A=levels[j],C=levels[j+1];
    R([X,roofY(X,A)+.018,A],[X,roofY(X,C)+.018,C],.026,black,4);
   }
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
   // Twin fanged entrance and exit portals. The clear ramp width and path sockets are unchanged.
   for(const X of [-5,5]){
    for(const s of [-1,1]){
     const xx=X+s*1.18;
     B(xx,.18,4.58,.34,2.55,.42,metal);
     B(xx,.18,4.58,.48,.24,.54,jade);
     B(xx,.42,4.58,.43,.10,.48,bronze);
     B(xx,2.45,4.58,.43,.13,.48,bronze);
     for(let j=0;j<3;j++)R([xx-s*.10,.72+j*.56,4.80],[xx+s*.10,1.02+j*.56,4.80],.055,gold,4);
    }
    const arch=[[-1.39,2.73],[-1.13,3.10],[-.65,3.38],[0,3.48],[.65,3.38],[1.13,3.10],[1.39,2.73]];
    for(let j=0;j<arch.length-1;j++){
     const [a,y]=arch[j],[b,Y]=arch[j+1];
     const A=P(X+a,y,3.20),C=P(X+a,y,4.80),D=P(X+b,Y,4.80),E=P(X+b,Y,3.20);
     quad(A,C,D,E,j%2?emerald:jade);
     quad(C,P(X+a,y-.13,4.80),P(X+b,Y-.13,4.80),D,metal);
     R([X+a,y-.035,4.82],[X+b,Y-.035,4.82],.036,bronze,4);
    }
    B(X,2.93,4.74,.74,.085,.055,X<0?light:warm);
    for(const s of [-1,1]){
     const a=P(X+s*.96,3.04,4.84),b=P(X+s*.70,3.20,4.84),c=P(X+s*.88,2.76,4.84),d=P(X+s*.84,3.10,4.68);
     tri(a,b,c,ivory);tri(b,d,c,bronze);tri(d,a,c,ivory);tri(a,d,b,ivory);
    }
   }
   // Glazed operator booth, outside the moving-train lane.
   B(6.55,1.01,1.65,1.15,.85,1.15,metal);B(6.55,1.86,1.65,1.15,.9,1.15,glass);
   B(6.55,2.76,1.65,1.24,.13,1.24,metal);
   // Monumental front marquee with framed scale panels and a sculpted viper crest.
   const face=3.11;
   B(0,3.37,2.94,7.08,.92,.29,black);
   B(0,3.39,3.09,6.94,.075,.065,bronze);
   B(0,4.21,3.09,6.94,.075,.065,gold);
   for(const X of [-3.42,3.42]){
    B(X,2.10,2.93,.34,2.19,.38,metal);
    B(X,2.24,3.14,.12,1.12,.05,warm);
   }
   // Scale-inspired embossed panels above the intact platform safety railing.
   for(const X of [-2.66,-1.33,0,1.33,2.66]){
    B(X,2.02,2.93,1.17,1.27,.17,scaleDark);
    for(let row=0;row<3;row++)for(let k=0;k<2;k++){
     const xx=X+(k-.5)*.48+(row%2?.10:-.10),y=2.14+row*.34,Z=3.045;
     const a=P(xx-.22,y+.24,Z),b=P(xx+.22,y+.24,Z),c=P(xx,y,Z),d=P(xx,y+.20,Z+.04);
     tri(a,d,c,scaleLight);tri(d,b,c,jade);tri(a,b,d,emerald);
    }
   }
   // Faceted viper head: angular brow, jaw, bright eyes and two ivory fangs.
   const crest=[
    [-1.12,4.97,3.16],[-.76,5.21,3.18],[0,5.04,3.29],[.76,5.21,3.18],[1.12,4.97,3.16],
    [.70,4.68,3.35],[0,4.37,3.44],[-.70,4.68,3.35],[0,4.80,3.62]
   ].map(p=>P(...p));
   for(let i=0;i<8;i++)tri(crest[(i+1)%8],crest[i],crest[8],i%2?jade:emerald);
   for(const s of [-1,1]){
    const eye=[P(s*.79,4.91,3.48),P(s*.36,4.81,3.64),P(s*.62,4.74,3.50)];
    if(s<0)tri(eye[0],eye[1],eye[2],warm);else tri(eye[2],eye[1],eye[0],warm);
    const a=P(s*.72,4.66,3.44),b=P(s*.42,4.58,3.53),c=P(s*.62,4.25,3.43),d=P(s*.57,4.56,3.26);
    tri(a,b,c,ivory);tri(b,d,c,bronze);tri(d,a,c,ivory);
   }
   // Corner pennants and gold caps reinforce the vertical silhouette.
   for(const X of [-7.30,7.30]){
    B(X,3.00,2.70,.58,1.56,.20,black);
    B(X,3.09,2.82,.46,1.33,.055,jade);
    B(X,4.53,2.70,.68,.10,.27,bronze);
    tri(P(X-.22,3.09,2.855),P(X+.22,3.09,2.855),P(X,2.87,2.855),emerald);
    const snake=[[X-.12,4.17],[X+.11,4.05],[X-.10,3.84],[X+.10,3.63],[X-.07,3.42]];
    for(let i=1;i<snake.length;i++)R([...snake[i-1],2.87],[...snake[i],2.87],.035,gold,4);
   }
   const S=(a,b,r=.047,col=gold)=>R([a[0],a[1],face+.035],[b[0],b[1],face+.035],r,col,4);
   const letters=[
    [[[0,.52],[.22,0],[.44,.52]]],
    [[[.22,0],[.22,.52]],[[.06,.52],[.38,.52]],[[.06,0],[.38,0]]],
    [[[0,0],[0,.52],[.32,.52],[.44,.42],[.44,.31],[.32,.24],[0,.24]]],
    [[[.44,.52],[0,.52],[0,0],[.44,0]],[[0,.26],[.34,.26]]],
    [[[0,0],[0,.52],[.32,.52],[.44,.42],[.44,.31],[.32,.24],[0,.24]],[[.23,.24],[.46,0]]]
   ];
   for(let i=0;i<letters.length;i++)for(const line of letters[i])for(let k=1;k<line.length;k++){
    const pos=p=>[-1.92+i*.85+p[0],3.57+p[1]];
    S(pos(line[k-1]),pos(line[k]),.052,light);
   }

  }
  // A reusable car mesh is uploaded once for the enabled station model.
  let trainMesh;
  return {build,motion:{
   prepare(upload,item){if(item.ride?.operational===false)return;trainMesh=upload(()=>ParkSteelViperCar.build(geo,item.coasterTrackProfile))},
   draw(mesh,b,r,tint){if(!trainMesh||!r?.circuit)return;for(let car=0;car<r.circuit.cars;car++){const pose=ParkRideMotion.partPose(b,r,'car',car);if(pose)mesh(trainMesh,0,-1,0,undefined,tint,pose)}}
  }};
 }
 return freeze({design,create});
})();
if(typeof module!=='undefined')module.exports=ParkSteelViperLocalModel;

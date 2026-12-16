'use strict';
const ParkSkyloopLocalModel=(()=>{
 const windows=typeof ParkModelWindows!=='undefined'?ParkModelWindows:require('../../../../models/library/architecture/windows.js');
 const vegetation=typeof ParkModelVegetation!=='undefined'?ParkModelVegetation:require('../../../../models/library/vegetation.js');
 const railings=typeof ParkModelRailings!=='undefined'?ParkModelRailings:require('../../../../models/library/railings.js');
 const signage=typeof ParkModelSignage!=='undefined'?ParkModelSignage:require('../../../../models/library/signage.js');
 const fixtures=typeof ParkLightingFixtures!=='undefined'?ParkLightingFixtures:require('../../../../models/library/lighting-fixtures.js');
 function create(geo,ParkModel,ParkCoaster,ParkRides){
 const {box,rod,sphere,cylinder,quad,tri,roof,disk,vertexCount,appendPose}=geo;
 // Static coaster assembly: twin rails, ties, lift, columns, station and parked train.
 // Skyloop visuals only: the authored track is local; operational transforms stay in the shared ride/track engines.
 function coasterSite(x,z){
  const steel='#cc8e38',deck='#ead194';
  box(x,.05,z+10,22,.12,3.8,'#a59b84');
  for(const X of [-10.9,-5.45,0,5.45,10.9]){
   for(const Z of [8.25,11.65]){
    box(x+X,.03,z+Z,.43,.13,.43,'#555966');
    rod([x+X,.16,z+Z],[x+X,5.55,z+Z],.071,steel,5);
   }
   for(const h of [1.65,3.35,5.05])rod([x+X,h,z+8.25],[x+X,h,z+11.9],.057,steel,5);
  }
  for(const Z of [8.25,11.65])for(let i=0;i<4;i++){
   const X=x-10.9+i*5.45;
   for(const h of [1.65,3.35,5.05])rod([X,h,z+Z],[X+5.45,h,z+Z],.055,steel,5);
   for(const h of [.20,1.85,3.50])rod([X,h,z+Z],[X+5.45,h+1.45,z+Z],.045,'#a86b3a',5);
   box(X+2.73,3.25,z+Z,5.2,.11,.56,deck);
  }
  for(const [X,Z] of [[-9,6.9],[-7.6,6.9],[8.6,6.9]]){box(x+X,.045,z+Z,1.05,.28,.73,'#b18e59');box(x+X,.33,z+Z,.93,.14,.65,'#e4b96f')}
 }
 function coaster(x,z,part){
  if(part==='site'){coasterSite(x,z);return}
  const delays=part==='track'?[]:null;
  function assignDelay(start,delay){if(delays)ParkCoaster.placement.appendDelays(delays,start,vertexCount(),delay)}

  const samples=ParkCoaster.samples,rail='#f06b3e',support='#315b79',tie='#f1bc64',navy='#173d58',blue='#3c85a0',cream='#f0dfb7',gold='#f0b553';
  const at=(p,k,h=0)=>[x+p.x+p.side[0]*k+p.up[0]*h,p.y+p.side[1]*k+p.up[1]*h,z+p.z+p.side[2]*k+p.up[2]*h];
  // Soft-edged visual foundation, landscaped rather than a solid grass square.
  if(part!=='track')for(const [X,Z,W,D] of [[0,10.15,21.6,3.6]]){box(x+X,.041,z+Z,W,.07,D,'#aab49a');box(x+X,.112,z+Z,W-.18,.035,D-.16,'#ded1b2')}
  if(part!=='station'){
  for(let i=0;i<samples.length;i++){
   const start=vertexCount(),p=samples[i],q=samples[(i+1)%samples.length];
   for(const side of [-1,1])rod(at(p,.43*side),at(q,.43*side),.105,rail,6);
   rod(at(p,0,-.25),at(q,0,-.25),.13,support,5);
   if(i%2===0){rod(at(p,-.53,-.065),at(p,.53,-.065),.074,tie,5);rod(at(p,-.43),at(p,0,-.25),.047,support,4);rod(at(p,.43),at(p,0,-.25),.047,support,4)}
   if(i%8===0&&!p.loop&&p.y>1.7){const foot=at(p,0,-.30),X=foot[0],Z=foot[2];disk(X+.17,Z+.17,.67,.62,'#80af5c',.043);box(X,.048,Z,.94,.16,.94,'#b3b8ad');box(X,.208,Z,.71,.12,.71,'#d5d7c9');rod([X,.328,Z],foot,.17,support,6);
    if(p.y>4.0){const a=at(p,-.45,-.12),b=at(p,.45,-.12);rod([X,.40,Z],a,.095,support,5);rod([X,.40,Z],b,.095,support,5);box(X,.33,Z,.42,.26,.42,navy)}
   }
   assignDelay(start,ParkCoaster.placement.delay(i));
  }
  const inversionStart=vertexCount();
  // Loop support attachment points follow the authored rail spine.
  const loop=samples.filter(p=>p.loop);
  for(const [fraction,outer] of [[.22,-1],[.72,1]]){
   const p=loop[Math.floor(loop.length*fraction)],foot=at(p,0,-.36),Z=z+p.z+outer*2.2,X=foot[0];
   for(const dx of [-.65,.65]){box(X+dx,.047,Z,.88,.19,.88,'#b5b9ad');box(X+dx,.237,Z,.62,.11,.62,'#d4d6c9');rod([X+dx,.35,Z],[X,foot[1],Z],.16,support,6)}
   rod([X,foot[1],Z],foot,.17,support,6);rod([X,.35,Z],[X,foot[1],Z],.12,blue,5);
  }
  assignDelay(inversionStart,ParkCoaster.placement.delay(samples.findIndex(p=>p.loop)));
  }
  if(part!=='track'){
  // Aero-themed station: a curved roof running along the long axis, layered eaves,
  // warm masonry, glazed end pavilions and clear entry/exit portals.
  box(x,.15,z+10.15,20.9,.31,3.42,'#b7a58c');box(x,.46,z+10.15,20.7,.25,3.34,cream);box(x,.71,z+10.15,20.7,.10,3.34,'#f4e5c4');
  const panel=(X,Z,W,H)=>windows.stationPanel(geo,x+X,z+Z,W,H,navy);
  for(const X of [-9.4,9.4]){
   box(x+X,.81,z+10.27,2.45,2.8,2.95,'#d9c49d');box(x+X,.81,z+10.27,2.58,.27,3.06,'#af9d83');panel(X,11.76,1.45,1.08);
   for(const dx of [-1.08,1.08])box(x+X+dx,1.08,z+11.79,.16,2.36,.15,'#f3e5c7');
   box(x+X,3.61,z+10.27,2.8,.16,3.25,gold);cylinder(x+X,3.77,z+10.27,1.52,1.10,.78,navy,12);cylinder(x+X,4.55,z+10.27,1.10,.12,.58,blue,12);sphere(x+X,5.19,z+10.27,.14,.18,.14,gold,8,5);
  }
  for(const X of [-7,-3.5,0,3.5,7]){box(x+X,.81,z+11.10,.34,2.87,.34,navy);box(x+X,.81,z+11.10,.49,.26,.49,'#b9a381');box(x+X,3.52,z+11.10,.48,.18,.48,gold);box(x+X,.81,z+9.38,.23,2.85,.23,support)}
  // Low glazed panels between columns, leaving the actual port locations open.
  for(const X of [-5.25,-1.75,1.75,5.25]){box(x+X,.81,z+11.64,2.60,.40,.18,'#c9b28b');box(x+X,1.21,z+11.64,2.60,.12,.20,gold)}
  for(const X of [-7,7]){
   const col=X<0?'#328fbe':'#e8ab4f';
   for(const side of [-1,1]){box(x+X+side*.80,.81,z+11.79,.18,1.93,.20,navy);box(x+X+side*.80,2.57,z+11.79,.24,.16,.23,col)}
   box(x+X,2.72,z+11.79,1.84,.26,.25,col);
   for(const side of [-1,1]){sphere(x+X+side*.61,2.87,z+11.90,.075,.075,.075,'#fff2bc',6,4)}
  }
  // Barrel roof with longitudinal ridge and alternating narrow standing seams.
  const left=x-8.2,right=x+8.2,roofZ=z+10.28,half=1.60,base=3.68;
  box(x,base-.10,roofZ,17.0,.18,3.32,navy);
  for(let j=0;j<10;j++){
   const a=Math.PI*j/10,b=Math.PI*(j+1)/10,Z1=roofZ+half*Math.cos(a),Z2=roofZ+half*Math.cos(b),Y1=base+.12+.91*Math.sin(a),Y2=base+.12+.91*Math.sin(b);
   quad([left,Y1,Z1],[left,Y2,Z2],[right,Y2,Z2],[right,Y1,Z1],j%2?'#3f819a':'#397991');
   for(const X of [left,right])tri([X,base+.12,roofZ],[X,Y1,Z1],[X,Y2,Z2],navy);
   for(const X of [-7.8,-5.2,-2.6,0,2.6,5.2,7.8])rod([x+X,Y1+.026,Z1],[x+X,Y2+.026,Z2],.037,'#64a2b3',4);
  }
  for(const Z of [roofZ-half,roofZ+half]){box(x,base-.02,Z,17.0,.17,.18,gold);box(x,base+.16,Z,17.0,.10,.12,navy)}
  // Sculpted aviation-style marquee. Letter strokes are geometry, not pixel blocks.
  const signZ=z+11.57;
  signage.framedPanel(geo,x,[3.80,signZ,10.5,1.58,.37,navy],[3.89,signZ+.19,10.15,1.40,.10,gold]);box(x,3.98,signZ+.255,9.87,1.22,.06,'#204b68');
  const letters={S:[[.82,1],[.18,1],[0,.82],[0,.61],[.18,.50],[.64,.50],[.82,.36],[.82,.17],[.64,0],[0,0]],K:[[0,0],[0,1],null,[.82,1],[0,.47],[.84,0]],Y:[[0,1],[.42,.53],[.84,1],null,[.42,.53],[.42,0]],L:[[0,1],[0,0],[.84,0]],O:[[.19,0],[0,.18],[0,.82],[.19,1],[.65,1],[.84,.82],[.84,.18],[.65,0],[.19,0]],P:[[0,0],[0,1],[.66,1],[.84,.83],[.84,.65],[.66,.49],[0,.49]]};
  signage.strokePaths(geo,'SKYLOOP',letters,(i,pt)=>[x+(i-3)*1.12+(pt[0]-.42)*.94,4.19+pt[1]*.84,signZ+.296],.065,'#fff3cf',6);
  for(const side of [-1,1]){const X=x+side*4.60;rod([X-side*.31,4.57,signZ+.30],[X+side*.16,4.86,signZ+.30],.06,'#72d2e1',5);rod([X-side*.31,4.57,signZ+.30],[X+side*.16,4.28,signZ+.30],.06,'#72d2e1',5)}
  for(let i=0;i<13;i++)sphere(x+(i-6)*.76,3.91,signZ+.31,.06,.06,.035,'#ffe3a0',6,4);
  }
  if(part!=='station'){
  // Low navy safety railing with amber and illuminated cyan post caps. Use the same delay buffer as
  // track segments; static objects, thumbnails and rotated rides share the geometry.
  const item=ParkModel.items.coaster;
  const fence=ParkCoaster.fencePanels(item.ports),posts=new Set();
  const lightKey=fixtures.key;
  // The catalogue is also the source of the visible fixture positions and colours.
  const lamps=fixtures.colorIndex(item.lights);
  for(const [i,panel] of fence.entries()){
   const start=vertexCount(),[ax,az]=panel.a,[bx,bz]=panel.b,dx=bx-ax,dz=bz-az;
   const A=[x+ax,z+az],B=[x+bx,z+bz],metal='#31556b',cap='#e1ab52';
   for(const P of [A,B]){
    const key=P.map(v=>v.toFixed(4)).join(':');if(posts.has(key))continue;posts.add(key);
    const color=lamps.get(lightKey(P[0]-x,P[1]-z));railings.cappedPost(geo,P[0],P[1],{metal,cap:fixtures.capMaterial(geo,color,cap)});
   }
   railings.boxRailPanel(geo,A,B,dx,dz,metal);
   assignDelay(start,.12+2.38*i/Math.max(1,fence.length-1));
  }
  const plantingStart=vertexCount();
  // A few low planting islands within the empty centre; keep clear of every rail.
  for(const [X,Z,W,D] of [[-4.5,.8,3.9,2.0],[1.2,2.0,3.4,1.9],[-2.2,5.1,2.9,1.15],[-6.3,-10.25,2.2,1.15],[-2.6,-10.25,2.2,1.15]]){
   const clear=samples.every(p=>Math.hypot(p.x-X,p.z-Z)>Math.hypot(W,D)/2+.9);if(!clear)continue;
   vegetation.rectangularPlanter(geo,x+X,z+Z,[.045,W,.14,D,'#c5b69b'],[.185,W-.22,.045,D-.22,'#779e58']);
   for(let i=0;i<5;i++){const xx=x+X+(i-2)*W*.17,zz=z+Z+(i%2?.20:-.20);vegetation.floweringShrub(geo,xx,zz,[.39,.31,.23,.28,i%2?'#6fa650':'#4c924d',8,5],[.59,.09,.075,.09,i%2?'#f4c357':'#ef876b',6,4])}
  }
  assignDelay(plantingStart,2.44);
  }
  return delays;
 }
 function coasterCar(){
  // Same car envelope, seat locations and local axes; bevel-like stacked silhouette.
  box(0,.07,0,1.50,.22,2.06,'#20384e');box(0,.29,0,1.54,.16,2.12,'#c97532');box(0,.45,0,1.42,.13,1.98,'#efb64c');
  for(const end of [-1,1]){const Z=end*.96;box(0,.50,Z,1.39,.26,.18,'#cf623b');box(0,.76,Z,1.24,.10,.15,'#f1b958');box(0,.57,Z+end*.102,.52,.14,.032,'#28485d')}
  for(const side of [-1,1]){box(side*.73,.50,0,.13,.29,1.80,'#dd793e');box(side*.73,.78,0,.14,.075,1.83,'#ffd07a');box(side*.80,.52,0,.025,.10,1.04,'#f0d39c');for(const Z of [-.70,.70]){box(side*.56,-.07,Z,.20,.22,.34,'#283644');box(side*.61,.015,Z,.11,.13,.18,'#8492a0')}}
  for(const Z of [-.43,.43]){box(0,.50,Z-.31,1.32,.66,.15,'#234e69');box(0,.55,Z,1.30,.12,.50,'#4c91a7');for(const X of [-.32,.32])box(X,.70,Z-.34,.43,.32,.12,'#427d95');rod([-.64,1.00,Z+.20],[.64,1.00,Z+.20],.048,'#20384e',6)}
 }
 let train;
 return {coaster:{
  build:({x,z,part})=>coaster(x,z,part),
  preview(b){
   for(let i=0;i<ParkCoaster.cars;i++)appendPose(coasterCar,ParkRides.partPose(b,null,'car',i),false);
  },
  motion:{
   prepare(upload){train=upload(coasterCar)},
   draw(mesh,b,r,tint){
    for(let i=0;i<ParkCoaster.cars;i++)mesh(train,0,-1,0,undefined,tint,ParkRides.partPose(b,r,'car',i));
   }
  }
 }};

 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkSkyloopLocalModel;

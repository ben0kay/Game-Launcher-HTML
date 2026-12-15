'use strict';
const ParkTitleDiorama=(()=>{
 const coaster=Object.freeze({x:20,z:-24,rx:15,rz:7.8,lapSeconds:8,startAngle:-.30});
 const turn=Math.PI*2;
 const filmWrap=n=>((n%1)+1)%1;
 function filmTrack(t){
  const {x,z,rx,rz}=coaster;
  return [x+rx*Math.cos(t),11.4+3.25*Math.sin(t)+1.65*Math.sin(2*t+.5),z+rz*Math.sin(t)];
 }
 const filmArc=Array.from({length:257},(_,i)=>({t:coaster.startAngle+i*turn/256,distance:0,travel:0}));
 for(let i=1;i<filmArc.length;i++){
  const a=filmTrack(filmArc[i-1].t),b=filmTrack(filmArc[i].t);
  const length=Math.hypot(...b.map((v,j)=>v-a[j]));
  filmArc[i].distance=filmArc[i-1].distance+length;
  // Weight the running time by grade: climbs take longer, descents less.
  filmArc[i].travel=filmArc[i-1].travel+length*(1+.75*(b[1]-a[1])/length);
 }
 const filmLength=filmArc[filmArc.length-1].distance;
 function filmAngle(distance){
  const d=filmWrap(distance/filmLength)*filmLength;
  let lo=0,hi=filmArc.length-1;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(filmArc[mid].distance<=d)lo=mid;else hi=mid}
  const a=filmArc[lo],b=filmArc[hi];
  return a.t+(b.t-a.t)*(d-a.distance)/(b.distance-a.distance);
 }
 function filmDistance(seconds){
  // Invert the precomputed grade-weighted time table; all cars and the camera
  // share one continuous eight-second lap and retain distance-based spacing.
  const t=filmWrap(seconds/coaster.lapSeconds)*filmArc[filmArc.length-1].travel;
  let lo=0,hi=filmArc.length-1;
  while(hi-lo>1){const mid=(lo+hi)>>1;if(filmArc[mid].travel<=t)lo=mid;else hi=mid}
  const a=filmArc[lo],b=filmArc[hi];
  return a.distance+(b.distance-a.distance)*(t-a.travel)/(b.travel-a.travel);
 }
 function filmTrainPose(seconds,car=0){
  const t=filmAngle(filmDistance(seconds)-car*.92);
  const p=filmTrack(t),q=filmTrack(t+.001),d=q.map((v,i)=>v-p[i]),len=Math.hypot(...d),h=Math.hypot(d[0],d[2]);
  const forward=d.map(v=>v/len),side=[d[2]/h,0,-d[0]/h];
  return {x:p[0],y:p[1]+.15,z:p[2],side,forward,up:[forward[1]*side[2],forward[2]*side[0]-forward[0]*side[2],-forward[1]*side[0]]};
 }
 function coasterCameraPose(seconds){
  const p=filmTrainPose(seconds),lead=filmTrainPose(seconds+.20);
  // In front of the visible seated heads, above the nose. The up offset
  // follows the seat basis; the camera looks down the next section of rail.
  const eye=.76,front=.23;
  const x=p.x+p.up[0]*eye+p.forward[0]*front,y=p.y+p.up[1]*eye+p.forward[1]*front,z=p.z+p.up[2]*eye+p.forward[2]*front;
  const dx=lead.x-p.x,dy=lead.y-p.y,dz=lead.z-p.z;
  return {x,y:y-.01,z,heading:Math.atan2(dx,dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))*.68-.19};
 }
 function create(geo,tree,flower,bench,lamp,kiosk,wheelRim){
 const {palette,tri,box,cylinder,sphere,rod,roof,disk}=geo;
 const TAU=Math.PI*2,wrap=n=>((n%1)+1)%1;
 const point=(t)=>[14+8.4*Math.cos(t),2.65+.95*Math.sin(2*t)+.35*Math.cos(t),2.45+1.55*Math.sin(t)];
 const track=Array.from({length:81},(_,i)=>({p:point(i*TAU/80),distance:0}));
 for(let i=1;i<track.length;i++)track[i].distance=track[i-1].distance+Math.hypot(...track[i].p.map((v,j)=>v-track[i-1].p[j]));
 const trackLength=track.at(-1).distance;
 function pose(x,y,z,yaw=0,scale=1){
  const c=Math.cos(yaw)*scale,s=Math.sin(yaw)*scale;
  return {x,y,z,side:[c,0,-s],up:[0,scale,0],forward:[s,0,c]};
 }
 function trackPose(distance){
  const d=wrap(distance/trackLength)*trackLength;
  let i=1;while(i<track.length-1&&track[i].distance<d)i++;
  const a=track[i-1],b=track[i],t=(d-a.distance)/(b.distance-a.distance),v=b.p.map((n,j)=>n-a.p[j]);
  const length=Math.hypot(...v),horizontal=Math.hypot(v[0],v[2]),forward=v.map(n=>n/length),side=[v[2]/horizontal,0,-v[0]/horizontal];
  const up=[forward[1]*side[2]-forward[2]*side[1],forward[2]*side[0]-forward[0]*side[2],forward[0]*side[1]-forward[1]*side[0]];
  return {x:a.p[0]+v[0]*t,y:a.p[1]+v[1]*t+.10,z:a.p[2]+v[2]*t,side,up,forward};
 }
 function coasterTrack(){
  const rail=(i,offset)=>{
   const t=i*TAU/80,p=point(t),dx=-8.4*Math.sin(t),dz=1.55*Math.cos(t),l=Math.hypot(dx,dz);
   return [p[0]+offset*dz/l,p[1],p[2]-offset*dx/l];
  };
  for(let i=0;i<80;i++){
   for(const side of [-.24,.24])rod(rail(i,side),rail(i+1,side),.045,'#ee865d',6);
   if(i%2===0)rod(rail(i,-.31),rail(i,.31),.045,palette.dark,6);
   if(i%8===0){const [x,y,z]=track[i].p;rod([x,.06,z],[x,y-.06,z],.08,palette.dark,6)}
  }
 }
 function trainCar(){
  box(0,.02,0,.57,.16,.76,palette.dark);box(0,.18,0,.54,.24,.72,palette.teal);
  box(0,.42,-.20,.48,.19,.12,palette.gold);box(0,.24,.29,.46,.17,.09,palette.gold);
  for(const x of [-.17,.17]){sphere(x,.62,-.03,.09,.105,.09,'#ebbd91',8,5);box(x,.39,-.03,.15,.17,.18,palette.red)}
 }
 function visitorModel(color,stride){
  disk(0,0,.17,.12,'#ad946f',.01);
  for(const sign of [-1,1]){
   rod([sign*.075,.42,0],[sign*.075,.08,sign*stride*.12],.052,palette.dark,6);
   box(sign*.075,.03,sign*stride*.12+.035,.12,.07,.19,palette.dark);
   rod([sign*.16,.65,0],[sign*.19,.40,-sign*stride*.11],.048,'#e9b78f',6);
  }
  box(0,.37,0,.27,.32,.19,color);sphere(0,.80,0,.13,.15,.12,'#e9b78f',8,6);
  sphere(0,.87,-.025,.133,.09,.12,'#604f43',8,5);
 }
 function loop(points){
  const lengths=points.map((a,i)=>Math.hypot(points[(i+1)%points.length][0]-a[0],points[(i+1)%points.length][1]-a[1]));
  const total=lengths.reduce((a,b)=>a+b,0);
  return {points,lengths,total};
 }
 const plazaLoop=loop([[8,12],[20.4,12],[20.4,21],[8,21]]);
 const entranceLoop=loop([[13,21],[13,25.4],[15,25.4],[15,21]]);
 function walkingPose(route,progress){
  let distance=wrap(progress)*route.total,i=0;
  while(i<route.lengths.length-1&&distance>=route.lengths[i])distance-=route.lengths[i++];
  const a=route.points[i],b=route.points[(i+1)%route.points.length],t=distance/route.lengths[i];
  return pose(a[0]+(b[0]-a[0])*t,.13,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1]));
 }
 const swayingTrees=[[2.6,16,1],[25.7,22,1.1]];
 const visitors=[
  {route:plazaLoop,offset:.02,color:0,scale:1},{route:plazaLoop,offset:.26,color:1,scale:.83},
  {route:plazaLoop,offset:.51,color:2,scale:1},{route:plazaLoop,offset:.77,color:0,scale:.93},
  {route:entranceLoop,offset:.12,color:1,scale:1},{route:entranceLoop,offset:.60,color:2,scale:.73}
 ];
 function path(x,z,w,d){box(x,.015,z,w,.085,d,palette.edge);box(x,.10,z,w-.09,.025,d-.09,palette.path)}
 function makeStatic(){
 box(14,-.84,14,28,.84,28,palette.ground);
 for(let x=0;x<7;x++)for(let z=0;z<7;z++)box(2+4*x,0,2+4*z,4,.035,4,(x+z)%2?palette.grass:palette.grass2);
 path(14,14,3.1,28);path(14,12,23,3.1);path(14,21,19,2.6);
 path(8,17.4,2.1,8.5);path(20.4,17,2.4,8.5);
 // Small arrival frontage outside the grass island; the same palette and vehicle models as the park.
 box(14,-.84,29.6,28,.84,3.2,palette.ground);box(14,.035,29.6,28,.10,3.05,'#667888');
 box(14,.14,28.25,28,.08,.4,palette.edge);
 for(let x=1;x<28;x+=3)box(x,.145,29.6,1.35,.015,.055,'#e6d7ae');
 for(let i=0;i<5;i++)box(12.55+i*.72,.151,28.95,.36,.012,1.4,palette.cream);
 coasterTrack();
 // Entrance, flower beds and an open plaza.
 box(10.7,.12,26.1,1.2,2.7,1.2,palette.cream);box(17.3,.12,26.1,1.2,2.7,1.2,palette.cream);
 roof(10.7,2.82,26.1,1.65,1.6,.82,palette.red);roof(17.3,2.82,26.1,1.65,1.6,.82,palette.red);
 box(14,2.45,26.1,6.7,.65,.64,palette.teal);box(14,2.62,26.46,3.8,.27,.08,palette.gold);
 path(14,23.4,6.2,4.2);
 for(const x of [11,17]){flower(x,23);lamp(x,21.5);bench(x,19)}
 for(const [x,z,s] of [[2.5,2.8,1.1],[4.1,4.5,.9],[24.6,2.6,1.15],[26,7,1],[26,15,1.15],[2.2,7.5,.95],[3,25,1.1],[7,25,.85],[22,25,.9],[25,26,1]])tree(x,z,s);
 for(const x of [6,11,17,22])lamp(x,10.1);
 // Ferris wheel support and platform, fixed frame.
 cylinder(20.4,.05,7.1,4.05,4.05,.24,palette.edge,32);cylinder(20.4,.29,7.1,3.8,3.8,.1,palette.cream,32);
 for(const z of [6.55,7.65]){rod([17.2,.4,z],[20.4,5.8,z],.16,palette.dark);rod([23.6,.4,z],[20.4,5.8,z],.16,palette.dark)}
 rod([20.4,5.8,6.1],[20.4,5.8,8.1],.22,palette.gold);
 // Carousel with striped cone roof and decorative poles.
 cylinder(7.8,.05,7.1,3.25,3.25,.25,palette.edge,32);cylinder(7.8,.30,7.1,2.9,2.9,.2,palette.gold,32);
 cylinder(7.8,.5,7.1,.38,.38,2.8,palette.teal);

 for(let i=0;i<24;i++){const a=i*Math.PI/12,b=(i+1)*Math.PI/12;tri([7.8,4.45,7.1],[7.8+2.95*Math.cos(b),3.1,7.1+2.95*Math.sin(b)],[7.8+2.95*Math.cos(a),3.1,7.1+2.95*Math.sin(a)],i%2?palette.cream:palette.red)}
 cylinder(7.8,3,7.1,2.97,2.97,.1,palette.gold,32);sphere(7.8,4.53,7.1,.19,.22,.19,palette.gold);
 kiosk(5,18.5);kiosk(23.3,18.5);flower(4.7,15.8);flower(23.5,15.8);bench(10.3,14.6);bench(17.7,14.6);
 // Small decorative fountain.
 cylinder(14,.12,16.7,1.45,1.45,.23,palette.edge,32);cylinder(14,.35,16.7,1.3,1.3,.08,palette.blue,32);cylinder(14,.43,16.7,.24,.22,.8,palette.cream);
 for(let i=0;i<7;i++){const x=1.6+i*4.1;box(x,.03,1,.13,.6,.13,palette.wood);box(x,.39,1,3.8,.09,.09,palette.cream)}
 }
 function makeWheel(){const cx=20.4,cy=5.8,z=7.1,r=4.1;wheelRim(cx,cy,z,r);
 for(let i=0;i<8;i++){const a=i*Math.PI/4,X=cx+r*Math.cos(a),Y=cy+r*Math.sin(a);rod([cx,cy,z],[X,Y,z],.065,palette.dark);rod([X,Y,z-.38],[X,Y,z+.38],.09,palette.gold);sphere(X,Y,z,.40,.39,.49,[palette.red,palette.gold,palette.blue,palette.cream][i%4],12,7)}sphere(cx,cy,z,.31,.31,.42,palette.gold)}
 
 function carousel(){
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,X=7.8+Math.cos(a)*2,Z=7.1+Math.sin(a)*2;
   rod([X,.52,Z],[X,3.15,Z],.055,palette.gold,6);
   sphere(X,1.13,Z,.38,.33,.2,i%2?palette.blue:palette.red,10,6);
   sphere(X+.25,1.37,Z,.22,.3,.18,i%2?palette.blue:palette.red,8,5);
   sphere(X,2.94,Z,.09,.09,.09,palette.gold,8,4);
  }
 }
 function fountain(){
  for(let i=0;i<6;i++){
   const a=i*TAU/6,c=Math.cos(a),s=Math.sin(a);
   const pt=t=>[14+c*t*.98,1.25+.48*Math.sin(Math.PI*t)-.83*t,16.7+s*t*.98];
   for(let j=0;j<8;j++)rod(pt(j/8),pt((j+1)/8),.033,'#bdeaf4',5);
   const p=pt(.66);sphere(...p,.055,.08,.055,'#d7f5ff',6,4);
  }
  sphere(14,1.25,16.7,.15,.22,.15,palette.blue,8,5);
 }
 // Optional film-only park district: the original title base and its motion stay intact.
 // World layout and all mesh builders are deterministic; only rigid transforms animate.
 const filmGuests=Array.from({length:20},(_,i)=>({
  route:i<12?plazaLoop:entranceLoop,offset:(i*.618+.13)%1,color:i%3,scale:.82+(i%4)*.06,speed:.58+(i%5)*.085
 }));
 const filmNorthLoop=loop([[2,-2],[38,-2],[38,-13],[2,-13]]);
 const filmEastLoop=loop([[32,2],[42,2],[42,19],[32,19]]);
 const filmPace=Object.freeze({train:7.2,walk:.76,distant:.53,wheel:.145});
 // Distance-based progress prevents long routes from speeding up walkers.
 function walkProgress(route,seconds,speed,offset=0){return seconds*speed/route.total+offset}
 function filmWheelRim(){
  const cx=20.4,cy=5.8,z=7.1,r=4.1;
  wheelRim(cx,cy,z,r);
  for(let i=0;i<32;i++){
   const a=i*TAU/32,b=(i+1)*TAU/32;
   for(const Z of [z-.24,z+.24]){
    rod([cx+(r-.48)*Math.cos(a),cy+(r-.48)*Math.sin(a),Z],[cx+(r-.48)*Math.cos(b),cy+(r-.48)*Math.sin(b),Z],.047,'#e4cb87',5);
    if(i%2===0)rod([cx+(r-.48)*Math.cos(a),cy+(r-.48)*Math.sin(a),Z],[cx+r*Math.cos(b),cy+r*Math.sin(b),Z],.034,'#c9d8da',5);
   }
   if(i%2===0)sphere(cx+r*Math.cos(a),cy+r*Math.sin(a),z+.31,.075,.075,.05,'#fff5d9',6,4);
  }
  for(let i=0;i<8;i++){
   const a=i*TAU/8,X=cx+r*Math.cos(a),Y=cy+r*Math.sin(a);
   for(const Z of [z-.24,z+.24])rod([cx,cy,Z],[X,Y,Z],.064,'#3d6370',6);
   rod([X,Y,z-.50],[X,Y,z+.50],.075,'#d5b76e',6);
  }
  sphere(cx,cy,z,.43,.43,.55,palette.teal,12,8);
  sphere(cx,cy,z+.55,.27,.27,.08,palette.gold,10,6);
 }
 function filmCabin(color){
  const trim='#e5cc91',dark='#344e5a';
  // Hanger origin; the gondola stays upright while the rim rotates.
  for(const x of [-.44,.44])for(const z of [-.34,.34]){
   rod([0,0,0],[x,-.11,z],.028,trim,5);
   rod([x,-.11,z],[x,-.84,z],.025,dark,5);
  }
  box(0,-.97,0,.96,.12,.80,dark);
  box(0,-.85,-.30,.92,.58,.12,color);
  box(0,-.80,-.10,.79,.11,.36,color);
  for(const x of [-.44,.44])box(x,-.85,0,.09,.41,.71,color);
  box(0,-.85,.34,.92,.23,.09,color);
  rod([-.44,-.42,.36],[.44,-.42,.36],.028,trim,6);
  // Two seated passengers, legs, torsos, heads and hair, visible over the railing.
  for(const x of [-.21,.21]){
   const shirt=x<0?'#e77759':'#5b95c7';
   box(x,-.66,-.08,.22,.23,.16,shirt);
   for(const sign of [-1,1]){
    rod([x+sign*.055,-.66,-.03],[x+sign*.055,-.72,.16],.043,'#3b4d62',5);
    rod([x+sign*.055,-.72,.16],[x+sign*.055,-.84,.20],.039,'#3b4d62',5);
    rod([x+sign*.12,-.48,-.06],[x+sign*.12,-.59,.12],.034,'#e5b48c',5);
   }
   sphere(x,-.34,-.08,.102,.125,.096,'#e6b995',8,6);
   sphere(x,-.275,-.105,.105,.066,.099,x<0?'#70503a':'#413a37',8,5);
  }
  for(const x of [-.34,.34])sphere(x,-.71,.40,.05,.05,.035,'#fff0b9',6,4);
 }
 function filmFence(x1,z1,x2,z2){
  const length=Math.hypot(x2-x1,z2-z1),n=Math.ceil(length/3),dx=(x2-x1)/n,dz=(z2-z1)/n;
  const stone='#d0d4c9',metal='#35586b';
  for(let i=0;i<=n;i++){
   const x=x1+dx*i,z=z1+dz*i;
   box(x,.04,z,.34,1.47,.34,stone);box(x,1.51,z,.44,.12,.44,metal);
   if(i===n)continue;
   for(const y of [.34,1.22])rod([x,y,z],[x+dx,y,z+dz],.045,metal,4);
   for(let j=1;j<=6;j++){
    const t=j/7,X=x+dx*t,Z=z+dz*t;
    rod([X,.23,Z],[X,1.36,Z],.025,metal,4);
   }
  }
 }
 function filmBunting(x1,z1,x2,z2){
  const colors=[palette.red,palette.blue,palette.gold,palette.teal];
  for(const [x,z] of [[x1,z1],[x2,z2]])rod([x,.04,z],[x,3.2,z],.055,palette.dark,6);
  const p=t=>[x1+(x2-x1)*t,3.18-.65*Math.sin(Math.PI*t),z1+(z2-z1)*t];
  for(let i=0;i<10;i++){
   const a=p(i/10),b=p((i+1)/10),c=p((i+.5)/10);c[1]-=.32;
   rod(a,b,.012,palette.dark,4);tri(a,c,b,colors[i%4]);tri(b,c,a,colors[i%4]);
  }
 }
 function filmBird(){
  tri([-.43,.03,0],[0,.11,.08],[0,0,-.14],'#f6f9fa');
  tri([0,.11,.08],[.43,.03,0],[0,0,-.14],'#e4edf2');
  tri([0,.11,.08],[-.43,.03,0],[0,0,-.14],'#f6f9fa');
  tri([.43,.03,0],[0,.11,.08],[0,0,-.14],'#e4edf2');
 }
 const filmTrees=[[27,17,2.8],[26,12,2.4],[24.8,3.8,2.6],[29,8,3.1],[31,14,2.6],
  [1.8,15,2.6],[3.2,10,2.5],[1.5,3,3.1],[-3,-4,2.9],[43,-5,3.7],
  [46,-15,3.3],[41,-25,3.4],[37,-35,3.4],[8,-34,3.2],[-5,-30,3.9],[-9,-14,3.5],
  [47,8,3.6],[47,22,3.0],[-7,8,3.4],[-9,22,3.3]];
 const tower={x:34,z:-8,height:15.5},swing={x:6,z:-7,height:5.8};

 function filmStatic(){
  // Extend the ground to the north and both sides without overlapping the original island.
  box(14,-.84,-19,76,.84,38,'#6a9e55');
  box(-12,-.84,14,24,.84,28,'#6a9e55');box(43,-.84,14,30,.84,28,'#6a9e55');
  for(let i=0;i<9;i++)for(let j=0;j<4;j++)box(-20+i*8,.002,-34+j*8,8,.026,8,(i+j)%2?'#82b65e':'#89bd64');
  path(20,-2,43,2.6);path(20,-13,43,2.6);path(38,-7.5,2.6,11);path(2,-7.5,2.6,11);
  path(14,-6,3.1,12);path(32,12,3,24);path(42,9,3,22);
  path(37,2,13,2.4);path(37,19,13,2.4);
  // The perimeter is now outside the surrounding panorama districts.
  for(const [a,b,c,e] of [[30,9,34,9],[40,12,44,12],[10,-2,17,-2],[25,-13,32,-13]])filmBunting(a,b,c,e);
  for(const [x,z] of [[23,12],[18,15],[30,5],[36,15],[8,-3],[29,-10],[42,8]]){
   flower(x,z);bench(x+.6,z+.6);
  }
  for(const [x,z,s] of filmTrees)tree(x,z,s);
  for(const [x,z] of [[10,-2],[25,-2],[31,-2],[38,-13],[2,-13],[32,7],[32,18],[42,1],[42,19]])lamp(x,z);
  for(const [x,z] of [[11,-6],[26,-7],[42,4],[36,16]]){kiosk(x,z);flower(x+1.3,z+1.7)}
  // Decorative distant pavilions and flags.
  for(const [x,z,c] of [[-3,-9,palette.red],[43,-11,palette.teal],[43,15,palette.gold],[-5,-22,palette.teal]]){
   box(x,.05,z,4.2,2.9,3.5,palette.cream);roof(x,2.95,z,4.8,4.1,1.35,c);
   for(const dx of [-1.35,1.35])box(x+dx,.72,z+1.76,.76,1.15,.10,'#80b6c2');
   rod([x,4.2,z],[x,5.2,z],.045,palette.dark,5);
   tri([x,5.17,z],[x+1.05,4.94,z],[x,4.65,z],c);
  }
  // Large steel coaster in the distant skyline.
  for(let i=0;i<112;i++){
   const a=i*TAU/112,b=(i+1)*TAU/112;
   function rail(t,k){const p=filmTrack(t),dx=-coaster.rx*Math.sin(t),dz=coaster.rz*Math.cos(t),h=Math.hypot(dx,dz);return [p[0]+k*dz/h,p[1],p[2]-k*dx/h]}
   for(const k of [-.31,.31])rod(rail(a,k),rail(b,k),.068,'#d77b45',5);
   if(i%2===0)rod(rail(a,-.40),rail(a,.40),.053,palette.dark,5);
   if(i%7===0){const [x,y,z]=filmTrack(a);rod([x,.07,z],[x,y-.09,z],.13,'#50676b',6);box(x,.025,z,.70,.18,.70,'#a9aca0')}
  }
  // Tall drop tower: mast, crown and cable guide.
  cylinder(tower.x,.04,tower.z,2.6,2.6,.22,palette.edge,20);
  for(const dx of [-.48,.48])for(const dz of [-.48,.48])rod([tower.x+dx,.25,tower.z+dz],[tower.x+dx,tower.height,tower.z+dz],.13,'#4b626b',6);
  for(let y=1;y<tower.height;y+=1.5){box(tower.x,y,tower.z,1.08,.13,1.08,palette.gold);rod([tower.x-.48,y,tower.z+.48],[tower.x+.48,y+1.3,tower.z+.48],.055,palette.dark,5)}
  cylinder(tower.x,tower.height,tower.z,1.2,.9,.5,palette.red,16);sphere(tower.x,tower.height+.85,tower.z,.43,.45,.43,palette.gold,12,8);
  // Chair swing ride: animated seats hang beneath a striped canopy.
  cylinder(swing.x,.04,swing.z,3.1,3.1,.25,palette.edge,24);
  cylinder(swing.x,.29,swing.z,.42,.42,swing.height,palette.teal,16);
  sphere(swing.x,swing.height+.47,swing.z,.24,.28,.24,palette.gold,10,6);
  for(let i=0;i<20;i++){const a=i*TAU/20,b=(i+1)*TAU/20;tri([swing.x,swing.height+.35,swing.z],[swing.x+2.8*Math.cos(b),swing.height-.5,swing.z+2.8*Math.sin(b)],[swing.x+2.8*Math.cos(a),swing.height-.5,swing.z+2.8*Math.sin(a)],i%2?palette.red:palette.cream)}
  // Static soft-edged, elongated ground shadow accents, matching the golden-hour sun direction.
  // Layered ground-coloured ellipses remain cosmetic; no shadow maps or new render pass.
  for(const [x,z,s] of filmTrees.filter(([x,z])=>x>=28||x<0||z<0)){
   disk(x-.65*s,z+1.25*s,1.0*s,.45*s,'#769e54',.036);
  }
 }
 function towerCar(){
  cylinder(0,0,0,1.04,1.04,.18,palette.gold,16);
  for(let i=0;i<8;i++){const a=i*TAU/8,x=Math.cos(a)*.93,z=Math.sin(a)*.93;
   box(x,.18,z,.32,.34,.32,palette.red);sphere(x,.67,z,.11,.13,.11,'#e6bd95',8,5)}
 }
 function swingSeats(){
  for(let i=0;i<8;i++){const a=i*TAU/8,c=Math.cos(a),s=Math.sin(a),x=3.25*c,z=3.25*s;
   rod([2.45*c,swing.height-.5,2.45*s],[x,2.05,z],.032,palette.dark,5);
   box(x,1.92,z,.39,.16,.42,i%2?palette.blue:palette.red);
   sphere(x,2.30,z,.11,.14,.11,'#e6bd95',8,5)}
 }

 // Wider cinematic park. Three independently cached static districts surround
 // the ride, so its camera never has to look out over the tiny island edge.
 const panoramaBounds=Object.freeze({minX:-46,maxX:82,minZ:-70,maxZ:50});
 const panoramaLandmarks=Object.freeze([
  [-23,3,-53],[5,6,-52],[34,3,-54],[61,5,-54],[-34,5,-21],[-35,3,9],
  [65,5,-19],[66,3,10],[47,4,39],[13,4,41],[-23,4,39],[20.4,5.8,7.1],[34,12,-8]
 ]);
 const panoramaRoutes=[
  loop([[-30,-43],[70,-43],[70,-63],[-30,-63]]),
  loop([[-37,-31],[-37,35],[-27,35],[-27,-31]]),
  loop([[63,-31],[63,36],[75,36],[75,-31]]),
  loop([[-29,35],[68,35],[68,44],[-29,44]])
 ];
 const plazaColors=['#ea835d','#54a8bf','#d6b45e','#7c91be'];
 function groundRect(x1,z1,x2,z2){
  box((x1+x2)/2,-.84,(z1+z2)/2,x2-x1,.84,z2-z1,'#81b75d');
 }
 function avenue(x1,z1,x2,z2,w=3.2){
  if(x1===x2)path(x1,(z1+z2)/2,w,Math.abs(z2-z1)+w);
  else path((x1+x2)/2,z1,Math.abs(x2-x1)+w,w);
 }
 function pavilion(x,z,w,d,c){
  box(x,.05,z,w,2.8,d,'#f2e9d2');roof(x,2.85,z,w+.5,d+.5,1.45,c);
  for(let i=-1;i<=1;i++){
   box(x+i*w*.29,.75,z+d/2+.035,w*.17,1.2,.10,'#6099ad');
   box(x+i*w*.29,2.05,z+d/2+.16,w*.24,.13,.36,c);
  }
  box(x,.12,z+d/2+.35,1.1,1.75,.09,'#42586b');
  for(const dx of [-w*.40,w*.40]){rod([x+dx,.08,z+d/2+.55],[x+dx,2.05,z+d/2+.55],.065,'#d9bc85',5)}
  box(x,2.20,z+d/2+.52,w+.25,.18,.85,c);
 }
 function garden(x,z,r){
  disk(x,z,r,r,'#dec9a2',.075);disk(x,z,r*.83,r*.83,'#6aa55e',.09);
  for(let i=0;i<6;i++){const a=i*turn/6;flower(x+Math.cos(a)*r*.63,z+Math.sin(a)*r*.63)}
 }
 function observationTower(x,z){
  cylinder(x,.04,z,2.9,2.9,.22,'#cbbda5',16);
  cylinder(x,.26,z,.65,.47,12,'#e5e4d4',12);
  cylinder(x,10.4,z,2.25,2.25,.25,'#3b788e',24);
  cylinder(x,10.65,z,2.05,2.05,1.3,'#8dc5da',24);
  cylinder(x,11.95,z,2.3,2.3,.25,'#e4b44e',24);
  cylinder(x,12.2,z,2.3,.08,1.65,'#4b90a5',24);
  for(let i=0;i<12;i++){const a=i*turn/12;rod([x+2.07*Math.cos(a),10.65,z+2.07*Math.sin(a)],[x+2.07*Math.cos(a),11.95,z+2.07*Math.sin(a)],.045,'#e4e9df',5)}
 }
 function waterGarden(x,z){
  box(x,.03,z,13,.13,10,'#d4d4bc');box(x,.16,z,12.3,.06,9.3,'#55b6d8');
  for(let i=0;i<5;i++){const a=i*turn/5,X=x+3.4*Math.cos(a),Z=z+3.4*Math.sin(a);
   cylinder(X,.22,Z,.36,.36,.14,'#e6d5b7',10);
   for(let j=0;j<4;j++){const b=j*turn/4;rod([X,.36,Z],[X+.35*Math.cos(b),1.22,Z+.35*Math.sin(b)],.045,'#bde8f4',5)}
  }
  for(const X of [x-5,x+5])for(const Z of [z-3,z+3]){disk(X,Z,.7,.7,'#64a270',.23);sphere(X,.3,Z,.30,.15,.30,'#eaa3bd',8,5)}
 }
 function skylineHills(){
  // Low-cost hills beyond the real park fence conceal the remaining world edge.
  for(const [x,z,rx,ry,rz] of [[-55,-78,25,7,17],[-19,-81,25,10,20],[22,-83,31,8,20],[65,-81,30,11,20],[91,-53,18,8,30],[91,1,19,9,32],[-55,3,17,10,34],[-52,48,20,7,25],[29,61,45,7,19],[78,60,27,10,23]])sphere(x,-2,z,rx,ry,rz,'#83a99a',12,6);
 }
 function panoramaNorth(){
  groundRect(-46,-70,82,-38);
  avenue(-38,-43,75,-43);avenue(-38,-63,75,-63);
  for(const x of [-37,-13,20,48,70])avenue(x,-63,x,-38);
  // Main avenue, gardens, water court, food and themed buildings.
  for(const [x,z,w,e,c] of [[-25,-53,9,7,plazaColors[0]],[20,-58,9,6,plazaColors[2]],[39,-55,8,7,plazaColors[1]],[61,-55,9,8,plazaColors[3]]])pavilion(x,z,w,e,c);
  waterGarden(5,-51);observationTower(51,-51);
  garden(-6,-57,3.8);garden(28,-48,3);garden(73,-55,3.5);
  for(const [x,z] of [[-43,-66],[-29,-66],[-8,-67],[11,-66],[36,-66],[57,-66],[77,-66],[-43,-48],[-17,-47],[30,-60],[58,-46],[78,-48]])tree(x,z,2.4+(Math.abs(x)%4)*.22);
  for(const x of [-32,-18,-2,14,30,46,62,74]){lamp(x,-45);bench(x,-40.8)}
  filmFence(-45,-69,81,-69);
  skylineHills();
 }
 function panoramaSides(){
  groundRect(-46,-38,-24,31.2);groundRect(52,-38,82,0);
  groundRect(58,0,82,31.2);groundRect(-24,28,0,31.2);groundRect(28,28,58,31.2);
  avenue(-37,-38,-37,35);avenue(70,-38,70,35);
  for(const z of [-31,-10,13,25]){avenue(-42,z,-25,z);avenue(59,z,77,z)}
  pavilion(-32,-20,8,7,plazaColors[1]);pavilion(-32,8,8,8,plazaColors[2]);
  pavilion(61,-19,10,8,plazaColors[0]);pavilion(64,10,9,7,plazaColors[1]);
  observationTower(-33,-2);garden(-32,21,3.6);waterGarden(72,20);
  for(const z of [-34,-25,-14,-5,5,15,27]){
   tree(-43,z,2.7+(Math.abs(z)%3)*.3);tree(79,z,2.8+(Math.abs(z)%3)*.3);
   lamp(-39,z);lamp(72,z);
  }
  filmFence(-45,-69,-45,49);filmFence(81,-69,81,49);
 }
 function panoramaSouth(){
  groundRect(-46,31.2,82,50);
  avenue(-37,35,75,35);avenue(-37,44,75,44);avenue(-37,35,-37,44);avenue(70,35,70,44);
  for(const [x,z,w,e,c] of [[-24,40,9,6,plazaColors[3]],[13,40,11,6,plazaColors[1]],[47,40,9,6,plazaColors[0]]])pavilion(x,z,w,e,c);
  for(const x of [-39,-9,0,25,34,58,78])tree(x,47,2.8);
  for(const x of [-31,-16,4,19,38,53,72])lamp(x,33);
  garden(-5,40,3.4);garden(30,40,3.4);garden(66,40,3.1);
  filmFence(-45,49,81,49);
 }
 // Two animated spinning attractions along the outer avenues, shared geometry.
 const panoramaRides=[[-12,-52],[62,-31]];
 function panoramaRideBase(){
  cylinder(0,.04,0,3.8,3.8,.25,'#d4c1a4',24);
  cylinder(0,.29,0,3.5,3.5,.15,'#e8d7b6',24);
  cylinder(0,.44,0,.35,.35,2.3,'#4c9baf',12);
  cylinder(0,2.74,0,.75,.75,.15,'#e7b34f',12);
 }
 function panoramaRideRotor(){
  cylinder(0,.55,0,1.1,1.1,.18,'#e7b34f',16);
  for(let i=0;i<6;i++){
   const a=i*turn/6,x=2.65*Math.cos(a),z=2.65*Math.sin(a);
   rod([0,.74,0],[x,.74,z],.10,'#46677b',6);
   cylinder(x,.67,z,.60,.74,.48,plazaColors[i%4],12);
   box(x,1.02,z,.73,.18,.48,'#344e68');
   sphere(x,1.40,z,.13,.15,.13,'#edc49d',8,5);
   rod([x-.38,1.29,z+.35],[x+.38,1.29,z+.35],.032,'#e6d8a4',5);
  }
  cylinder(0,2.89,0,.75,.02,.6,'#e87556',16);
 }

 // Upload once. All motion is a small set of existing shader transforms;
 // no visitor simulation, path searches or dynamic mesh uploads on the title screen.
 function prepare(upload,roadVehicle){
  const base=upload(makeStatic),wheel=upload(makeWheel),carouselMesh=upload(carousel),water=upload(fountain),train=upload(trainCar);
  const people=[palette.red,palette.blue,palette.gold].map(c=>[-1,1].map(s=>upload(()=>visitorModel(c,s))));
  const trees=swayingTrees.map(([, ,s])=>upload(()=>tree(0,0,s)));
  const car=upload(()=>roadVehicle(false,'#d9685c')),coach=upload(()=>roadVehicle(true,'#4a88a7'));
  let filmMeshes=null;
  function draw(mesh,angle,compact=false,expanded=false,filmSeconds=angle/.15){
   const phase=wrap(angle/TAU),place=(m,p)=>mesh(m,0,-1,0,[0,0],0,p);
   mesh(base);
   if(expanded){
    filmMeshes??={base:upload(filmStatic),tower:upload(towerCar),swing:upload(swingSeats),rim:upload(filmWheelRim),
     cabins:[palette.red,palette.gold,palette.blue,palette.teal].map(c=>upload(()=>filmCabin(c))),bird:upload(filmBird),
     districts:[panoramaNorth,panoramaSides,panoramaSouth].map(fn=>upload(fn)),rideBase:upload(panoramaRideBase),rideRotor:upload(panoramaRideRotor)};
    const rotation=filmSeconds*filmPace.wheel;
    mesh(filmMeshes.rim,rotation);
    for(let i=0;i<8;i++){
     const a=i*TAU/8+rotation;
     place(filmMeshes.cabins[i%4],pose(20.4+4.1*Math.cos(a),5.8+4.1*Math.sin(a),7.1));
    }
   }else mesh(wheel,angle);
   mesh(carouselMesh,0,-1,-angle*2,[7.8,7.1]);mesh(water,0,-1,angle*3,[14,16.7]);
   for(let i=0;i<3;i++)place(train,trackPose((expanded?filmSeconds*filmPace.train:phase*3*trackLength)-i*.92));
   for(let i=0;i<(compact?4:visitors.length);i++){
    const v=visitors[i],progress=expanded?walkProgress(v.route,filmSeconds,filmPace.walk,v.offset):phase*(v.route===plazaLoop?1:3)+v.offset,p=walkingPose(v.route,progress),step=Math.floor(wrap(progress)*v.route.total/.42)%2;
    if(v.scale!==1){p.side=p.side.map(n=>n*v.scale);p.up=p.up.map(n=>n*v.scale);p.forward=p.forward.map(n=>n*v.scale)}
    place(people[v.color][step],p);
   }
   for(let i=0;i<trees.length;i++){
    const [x,z]=swayingTrees[i],sway=.025*Math.sin(angle*3+i*Math.PI),c=Math.cos(sway),s=Math.sin(sway);
    place(trees[i],{x,y:0,z,side:[c,s,0],up:[-s,c,0],forward:[0,0,1]});
   }
   if(expanded){
    // Allocate the film district on its first use only, then reuse the same buffers.
    mesh(filmMeshes.base);
    for(const district of filmMeshes.districts)mesh(district);
    for(let i=0;i<panoramaRides.length;i++){
     const [x,z]=panoramaRides[i];place(filmMeshes.rideBase,pose(x,0,z));place(filmMeshes.rideRotor,pose(x,0,z,filmSeconds*(i===0?.65:-.54)));
    }
    for(let i=0;i<(compact?6:14);i++){
     const route=panoramaRoutes[i%panoramaRoutes.length],progress=walkProgress(route,filmSeconds,.58+(i%4)*.06,i*.618);
     const p=walkingPose(route,progress);place(people[i%3][Math.floor(wrap(progress)*route.total/.42)%2],p);
    }
    const lift=.5-.5*Math.cos(angle*5);
    place(filmMeshes.tower,pose(tower.x,.7+lift*13.1,tower.z));
    place(filmMeshes.swing,pose(swing.x,.04,swing.z,angle*6));
    for(let i=0;i<3;i++)place(train,filmTrainPose(filmSeconds,i));
    for(let i=0;i<(compact?10:filmGuests.length);i++){
     const v=filmGuests[i],progress=walkProgress(v.route,filmSeconds,v.speed,v.offset),p=walkingPose(v.route,progress);
     if(v.route===plazaLoop){p.x-=.38;p.z+=.16}
     p.side=p.side.map(n=>n*v.scale);p.up=p.up.map(n=>n*v.scale);p.forward=p.forward.map(n=>n*v.scale);
     place(people[v.color][Math.floor(wrap(progress)*v.route.total/.42)%2],p);
    }
    for(let i=0;i<(compact?5:12);i++){
     const route=i%2?filmEastLoop:filmNorthLoop,progress=walkProgress(route,filmSeconds,filmPace.distant+(i%3)*.055,i*.618);
     const p=walkingPose(route,progress);
     place(people[i%3][Math.floor(wrap(progress)*route.total/.42)%2],p);
    }
    for(let i=0;i<(compact?2:4);i++){
     const a=filmSeconds*.10+i*.36,x=27+18*Math.cos(a),z=-16+12*Math.sin(a);
     place(filmMeshes.bird,pose(x,13+i*.33+.28*Math.sin(a*3),z,Math.atan2(-18*Math.sin(a),12*Math.cos(a)),1.25));
    }
   }
   // Passes are staggered; vehicles stay inside the road while visible and
   // enter/leave beyond the two ends, never intersecting the garden paths.
   const cp=wrap(phase+.17),bp=wrap(phase+.61);
   if(cp<.38)place(car,pose(-2+32*cp/.38,.15,29.1,Math.PI/2,.48));
   if(bp<.40)place(coach,pose(31-34*bp/.40,.15,30.1,-Math.PI/2,.48));
  }
  return {draw};
 }
 return {makeStatic,makeWheel,prepare,filmPace,walkProgress,panoramaBounds,panoramaLandmarks};
 }
 return {create,coaster,filmTrack,filmTrainPose,coasterCameraPose};
})();
if(typeof module!=='undefined')module.exports=ParkTitleDiorama;

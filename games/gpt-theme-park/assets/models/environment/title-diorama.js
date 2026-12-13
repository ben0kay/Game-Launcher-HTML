'use strict';
const ParkTitleDiorama=(()=>{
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
 const plazaLoop=loop([[14,12],[20.4,12],[20.4,21],[14,21]]);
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
 // Upload once. All motion is a small set of existing shader transforms;
 // no visitor simulation, path searches or dynamic mesh uploads on the title screen.
 function prepare(upload,roadVehicle){
  const base=upload(makeStatic),wheel=upload(makeWheel),carouselMesh=upload(carousel),water=upload(fountain),train=upload(trainCar);
  const people=[palette.red,palette.blue,palette.gold].map(c=>[-1,1].map(s=>upload(()=>visitorModel(c,s))));
  const trees=swayingTrees.map(([, ,s])=>upload(()=>tree(0,0,s)));
  const car=upload(()=>roadVehicle(false,'#d9685c')),coach=upload(()=>roadVehicle(true,'#4a88a7'));
  function draw(mesh,angle,compact=false){
   const phase=wrap(angle/TAU),place=(m,p)=>mesh(m,0,-1,0,[0,0],0,p);
   mesh(base);mesh(wheel,angle);mesh(carouselMesh,0,-1,-angle*2,[7.8,7.1]);mesh(water,0,-1,angle*3,[14,16.7]);
   for(let i=0;i<3;i++)place(train,trackPose(phase*3*trackLength-i*.92));
   for(let i=0;i<(compact?4:visitors.length);i++){
    const v=visitors[i],progress=phase*(v.route===plazaLoop?3:6)+v.offset,p=walkingPose(v.route,progress),step=Math.floor(wrap(progress)*v.route.total/.42)%2;
    const scale=v.scale*1.35;
    p.side=p.side.map(n=>n*scale);p.up=p.up.map(n=>n*scale);p.forward=p.forward.map(n=>n*scale);
    place(people[v.color][step],p);
   }
   for(let i=0;i<trees.length;i++){
    const [x,z]=swayingTrees[i],sway=.025*Math.sin(angle*3+i*Math.PI),c=Math.cos(sway),s=Math.sin(sway);
    place(trees[i],{x,y:0,z,side:[c,s,0],up:[-s,c,0],forward:[0,0,1]});
   }
   // Passes are staggered; vehicles stay inside the road while visible and
   // enter/leave beyond the two ends, never intersecting the garden paths.
   const cp=wrap(phase+.17),bp=wrap(phase+.61);
   if(cp<.38)place(car,pose(-2+32*cp/.38,.15,29.1,Math.PI/2,.48));
   if(bp<.40)place(coach,pose(31-34*bp/.40,.15,30.1,-Math.PI/2,.48));
  }
  return {draw};
 }
 return {makeStatic,makeWheel,prepare};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkTitleDiorama;

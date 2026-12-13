'use strict';
(function(R){
 // Tank locomotive: integral coal bunker and water tanks, no separate tender.
 // Metric geometry, cab centre at z=0, railhead at y=.65.
 const spec=Object.freeze({front:-9.28,rear:2.85,driverRadius:.73,driverY:1.38,axles:Object.freeze([-5.65,-3.94,-2.23]),pilotZ:-7.65,pilotRadius:.39,trailZ:1.72,trailRadius:.44});
 const green=[.105,.235,.17],black=[.075,.088,.090],iron=[.22,.25,.25],steel=[.48,.51,.50],red=[.47,.085,.065],brass=[.68,.48,.22],coal=[.052,.062,.06];
 function body(m){
  const box=(x,y,z,w,h,d,c,k=6)=>m.box(x,y,z,w,h,d,c,k);
  const bevel=(x,y,z,w,h,d,r,c,k=6)=>m.bevelBox(x,y,z,w,h,d,r,c,k);
  const tube=(a,b,r0,r1,c,k=6,n=32)=>m.tube(a,b,r0,r1,n,c,k);
  // Running boards, chassis, buffer beams and steps.
  bevel(0,1.30,-3.20,1.36,.22,11.20,.04,black);
  bevel(0,1.30,-7.65,2.64,.16,2.80,.025,black);
  bevel(0,1.30,.73,2.64,.20,3.70,.035,black);
  for(const s of [-1,1])bevel(s*1.02,2.15,-3.94,.66,.09,4.90,.018,black);
  for(const s of [-1,1])bevel(s*.49,1.02,-3.25,.24,.36,10.5,.035,iron,12);
  for(const z of [-8.93,2.46]){
   bevel(0,1.14,z,2.78,.34,.22,.032,red);
   const sign=z<0?-1:1;
   for(const x of [-.90,.90]){
    tube([x,1.18,z],[x,1.18,z+sign*.31],.095,.095,iron,12,20);
    tube([x,1.18,z+sign*.31],[x,1.18,z+sign*.35],.175,.175,black,8,28);
   }
   tube([0,1.03,z],[0,1.03,z+sign*.27],.07,.07,steel,12,12);
  }
  // Longitudinal boiler jacket, smokebox and tapered firebox.
  tube([0,2.14,-1.58],[0,2.14,-6.99],.75,.75,green);
  tube([0,2.14,-6.99],[0,2.14,-8.38],.765,.765,black);
  tube([0,2.14,-8.38],[0,2.14,-8.45],.74,.72,iron,12,40);
  tube([0,2.14,-8.45],[0,2.14,-8.49],.66,.66,black,6,40);
  for(const z of [-2.35,-3.68,-5.03,-6.37,-7.01])tube([0,2.14,z-.027],[0,2.14,z+.027],.766,.766,iron,12);
  // Smoke door dogs, hinge and central latch.
  for(let i=0;i<12;i++){const a=i*Math.PI/6,x=Math.cos(a)*.61,y=2.14+Math.sin(a)*.61;
   tube([x,y,-8.485],[x,y,-8.52],.032,.032,steel,12,8);
  }
  tube([-.18,2.14,-8.53],[.18,2.14,-8.53],.029,.029,steel,12,12);
  for(const y of [1.88,2.40])bevel(-.53,y,-8.49,.14,.10,.06,.012,iron,12);
  // Chimney, steam dome, sandbox, safety valves and front lamp.
  tube([0,2.83,-7.83],[0,3.01,-7.83],.28,.19,black);
  tube([0,3.01,-7.83],[0,3.51,-7.83],.19,.23,black);
  tube([0,3.51,-7.83],[0,3.60,-7.83],.27,.27,black);
  tube([0,3.60,-7.83],[0,3.615,-7.83],.19,.19,[.023,.028,.028],8);
  for(const [z,r,h] of [[-4.9,.30,.34],[-3.05,.23,.25]]){
   tube([0,2.84,z],[0,2.94,z],r*1.12,r,green);
   tube([0,2.94,z],[0,2.94+h*.58,z],r,r,green);
   tube([0,2.94+h*.58,z],[0,2.94+h,z],r,r*.48,green);
   tube([0,2.94+h,z],[0,2.96+h,z],r*.48,r*.40,iron,12);
  }
  for(const x of [-.20,.20])tube([x,2.84,-2.0],[x,3.10,-2.0],.075,.06,brass,12,20);
  bevel(0,2.95,-8.40,.24,.24,.21,.04,black);
  tube([0,2.95,-8.49],[0,2.95,-8.53],.106,.106,brass,12,24);
  tube([0,2.95,-8.53],[0,2.95,-8.54],.085,.085,[.81,.79,.64],7,24);
  // Integral water tanks and fine lining; leave the existing cab window openings.
  for(const s of [-1,1]){
   bevel(s*1.02,2.54,-3.68,.60,.69,4.0,.065,green);
   const x=s*1.326;
   for(const y of [2.25,2.83])box(x,y,-3.68,.012,.018,3.79,brass,12);
   for(const z of [-5.56,-1.80])box(x,2.54,z,.012,.58,.018,brass,12);
   tube([s*1.02,2.885,-2.25],[s*1.02,2.965,-2.25],.16,.16,iron,12,24);
   tube([s*.86,2.99,-6.83],[s*.86,2.99,-2.0],.022,.022,steel,12,12);
   for(const z of [-6.65,-5.3,-3.7,-2.2])tube([s*.70,2.93,z],[s*.86,2.99,z],.020,.020,steel,12,10);
   // Cylinders and crosshead guides above leading drivers.
   tube([s*.98,1.20,-7.02],[s*.98,1.20,-6.18],.28,.28,black);
   tube([s*.98,1.20,-7.06],[s*.98,1.20,-7.02],.31,.31,iron,12);
   for(const y of [1.11,1.29])tube([s*1.02,y,-6.18],[s*1.02,y,-5.35],.035,.035,steel,12,12);
   for(const z of [-1.0,.89])bevel(s*1.46,1.31,z,.30,.13,.39,.025,iron,12);
   // External cab cladding is deliberately below the window line.
   bevel(s*1.57,1.78,.14,.04,.85,3.20,.009,green);
   for(const y of [1.43,2.16])box(s*1.594,y,.14,.008,.018,3.06,brass,12);
  }
  // Coal bunker and visible irregular coal lumps behind cab.
  bevel(0,1.92,2.17,2.85,1.20,.92,.055,green);
  bevel(0,2.55,2.17,2.90,.10,.94,.022,black);
  for(let i=0;i<45;i++){const x=((i*37)%101)/100*2.50-1.25,z=1.83+((i*67)%101)/100*.68,y=2.62+((i*19)%101)/100*.10;
   bevel(x,y,z,.14+(i%4)*.022,.10+(i%3)*.036,.15,.022,coal);}
  // Rounded cab roof outer skin, overhang and rain gutters.
  const slices=12;for(let i=0;i<slices;i++){
   const a=-1.57+i*3.14/slices,b=-1.57+(i+1)*3.14/slices;
   const y=x=>3.67+.19*(1-(x/1.57)**2);
   m.quad([a,y(a),-1.64],[a,y(a),1.91],[b,y(b),1.91],[b,y(b),-1.64],black,6);
  }
  for(const s of [-1,1])tube([s*1.57,3.67,-1.65],[s*1.57,3.67,1.92],.034,.034,iron,12,12);
  // Coupled axles, with no static wheel duplicates.
  for(const z of [...spec.axles,spec.pilotZ,spec.trailZ]){const y=z===spec.pilotZ?.65+spec.pilotRadius:z===spec.trailZ?.65+spec.trailRadius:spec.driverY;
   tube([-.80,y,z],[.80,y,z],.092,.092,iron,12,16);}
 }
 function wheel(radius,spokes){
  const m=R.mesh.builder(),tube=(a,b,r0,r1,c,k=12,n=24)=>m.tube(a,b,r0,r1,n,c,k);
  // Local X is the axle; use annular tread rather than a solid disc.
  const n=40,inner=radius*.80,outer=radius;
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,p=(x,r,t)=>[x,r*Math.cos(t),r*Math.sin(t)];
   for(const s of [-1,1])m.quad(p(s*.076,inner,a),p(s*.076,outer,a),p(s*.076,outer,b),p(s*.076,inner,b),iron,12);
   m.quad(p(-.076,outer,a),p(.076,outer,a),p(.076,outer,b),p(-.076,outer,b),steel,12);
   m.quad(p(-.076,inner,b),p(.076,inner,b),p(.076,inner,a),p(-.076,inner,a),black,6);
  }
  tube([-.095,0,0],[.095,0,0],radius*.19,radius*.19,red);
  for(let i=0;i<spokes;i++){const a=i*2*Math.PI/spokes; tube([0,Math.cos(a)*radius*.14,Math.sin(a)*radius*.14],[0,Math.cos(a)*inner,Math.sin(a)*inner],radius*.062,radius*.043,red,6,8);}
  return m.finish();
 }
 function rods(){
  const m=R.mesh.builder(),z=spec.axles;
  m.bevelBox(0,0,(z[0]+z[2])/2,.09,.115,z[2]-z[0]+.16,.027,steel,12);
  for(const p of z)m.tube([-.08,0,p],[.08,0,p],.085,.085,16,iron,12);
  return m.finish();
 }
 function frames(cab,t){
  const Q=R.route,items=[];
  for(const side of [-1,1]){
   for(const [z,r,y,type] of [...spec.axles.map(z=>[z,spec.driverRadius,spec.driverY,'driver']),[spec.pilotZ,spec.pilotRadius,.65+spec.pilotRadius,'pilot'],[spec.trailZ,spec.trailRadius,.65+spec.trailRadius,'trail']]){
    const a=-t.distance/r+(side===1?Math.PI/2:0),c=Math.cos(a),s=Math.sin(a);
    items.push({type,frame:{basis:[...Q.vector(cab,[1,0,0]),...Q.vector(cab,[0,c,s]),...Q.vector(cab,[0,-s,c])],origin:Q.point(cab,[side*.80,y,z])}});
   }
   const a=-t.distance/spec.driverRadius+(side===1?Math.PI/2:0);
   items.push({type:'rod',frame:{basis:cab.basis,origin:Q.point(cab,[side*.96,spec.driverY+.29*Math.cos(a),.29*Math.sin(a)])}});
  }
  return items;
 }
 R.steam={spec,body,wheel,rods,frames};
})(globalThis.Rail);

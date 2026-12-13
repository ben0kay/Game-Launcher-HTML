'use strict';
(function(R){
 const paint=[.44,.47,.45],pale=[.57,.59,.55],dark=[.14,.18,.19],rubber=[.075,.087,.091],steel=[.44,.47,.48],fabric=[.23,.29,.30],seam=[.20,.24,.24];
 function append(m){
  const box=(x,y,z,w,h,d,c,k=6)=>m.box(x,y,z,w,h,d,c,k);
  const panel=(x,y,z,w,h,d,r,c,k=6)=>m.bevelBox(x,y,z,w,h,d,r,c,k);
  const bolt=(x,y,z,r=.009)=>m.tube([x,y,z-.009],[x,y,z+.003],r,r,6,steel,12);
  // Weatherstrip and inset window surrounds, with painted trim outside the rubber.
  for(const x of [-1.32,-.08,.08,1.32])panel(x,2.62,-1.395,.045,1.31,.055,.009,rubber,8);
  for(const x of [-.70,.70]){
   panel(x,1.965,-1.395,1.25,.052,.06,.012,rubber,8);
   panel(x,3.278,-1.395,1.25,.054,.06,.012,rubber,8);
   panel(x,3.31,-1.18,1.21,.055,.29,.014,dark,8);
   for(const a of [-.50,.50])bolt(x+a,3.315,-1.025,.010);
  }
  // Separate radio housing and front demister vents. Keep the central pod clear.
  const base=R.cabLayout.desk.top;
  panel(-.88,base+.116,-1.30,.49,.232,.245,.022,dark,8);
  panel(-.88,base+.137,-1.168,.40,.065,.020,.005,[.072,.11,.105],8);
  R.cabLabels.text(m,'RADIO',-.88,base+.192,-1.154,.020);
  for(const x of [-1.00,-.92,-.84,-.76])m.tube([x,base+.054,-1.176],[x,base+.054,-1.148],.019,.019,16,[.29,.32,.32],12);
  for(const x of [-1.16,1.12]){
   panel(x,base+.012,-1.397,.27,.024,.09,.005,dark,8);
   for(let i=0;i<9;i++)box(x-.105+i*.026,base+.026,-1.397,.010,.004,.056,steel,12);
  }
  // Steam-era backhead fittings: brass pipes, insulated firebox door and valve wheels.
  panel(0,1.60,-.89,.48,.44,.16,.045,[.13,.14,.13],8);
  panel(0,1.60,-.795,.36,.32,.055,.018,[.25,.23,.19],12);
  m.tube([-.11,1.60,-.756],[.11,1.60,-.756],.018,.018,12,steel,12);
  for(const s of [-1,1]){
   const x=s*.42;
   m.tube([x,1.40,-.92],[x,1.88,-.92],.031,.031,16,[.56,.40,.20],12);
   m.tube([x,1.88,-.92],[x+s*.20,1.88,-.92],.031,.031,16,[.56,.40,.20],12);
   m.tube([x,1.78,-.92],[x,1.78,-.81],.022,.022,12,steel,12);
   const center=[x,1.78,-.79],rad=.072;
   for(let i=0;i<12;i++){const a=i*Math.PI/6,b=(i+1)*Math.PI/6,p=t=>[x+rad*Math.cos(t),1.78+rad*Math.sin(t),-.79];m.tube(p(a),p(b),.009,.009,8,[.46,.19,.12],6);}
   for(const a of [0,Math.PI/2])m.tube([x-rad*Math.cos(a),1.78-rad*Math.sin(a),-.79],[x+rad*Math.cos(a),1.78+rad*Math.sin(a),-.79],.009,.009,8,[.46,.19,.12],6);
  }
  // Lower access panels beneath the flat console.
  for(const x of [-.91,.92]){
   panel(x,1.63,-.872,.54,.40,.035,.012,paint,6);
   for(const dx of [-.22,.22])for(const dy of [-.16,.16])bolt(x+dx,1.63+dy,-.849);
   for(let i=0;i<5;i++)box(x,1.56+i*.036,-.848,.35,.011,.008,seam,8);
  }
  // Textured non-slip floor, foot rests and rubber mat.
  panel(.47,1.267,.02,.83,.025,1.32,.006,rubber,10);
  panel(-.60,1.267,.02,.72,.025,1.20,.006,rubber,10);
  for(const x of [-.55,.46])panel(x,1.37,-.67,.48,.055,.23,.012,steel,10);
  // Side wall panels, window latches and equipment compartments.
  for(const sign of [-1,1]){
   const x=sign*1.37;
   panel(x,1.69,.49,.075,.58,1.25,.014,pale,6);
   for(const z of [-.05,1.03])box(sign*1.326,1.69,z,.008,.48,.012,seam,8);
   for(const z of [-.88,.82]){
    panel(sign*1.36,2.23,z,.14,.075,.24,.014,dark,8);
    m.tube([sign*1.29,2.26,z-.08],[sign*1.29,2.26,z+.08],.012,.012,12,steel,12);
   }
   panel(sign*1.36,3.30,.18,.10,.14,2.88,.025,dark,8);
   for(let i=0;i<8;i++)box(sign*1.303,3.30,-.72+i*.14,.008,.035,.075,seam,8);
  }
  // Visible forward sidewall details and window-side trim, outside the sightline.
  for(const sign of [-1,1]){
   const x=sign*1.365;
   panel(x,1.84,-.67,.085,.53,.64,.020,paint,6);
   for(const z of [-.88,-.45]){
    m.tube([sign*1.315,1.67,z],[sign*1.301,1.67,z],.010,.010,8,steel,12);
    m.tube([sign*1.315,2.01,z],[sign*1.301,2.01,z],.010,.010,8,steel,12);
   }
   for(let i=0;i<7;i++)box(sign*1.318,1.82+i*.028,-.66,.006,.012,.36,dark,8);
   panel(sign*1.37,2.265,-.30,.13,.045,.84,.012,dark,8);
   m.tube([sign*1.27,2.32,-.69],[sign*1.27,2.32,-.08],.016,.016,12,steel,12);
   for(const z of [-.69,-.08])m.tube([sign*1.38,2.32,z],[sign*1.27,2.32,z],.015,.015,10,steel,12);
   for(const z of [-1.33,.46])panel(sign*1.40,2.78,z,.07,.95,.045,.012,rubber,8);
  }
  // Forward roof headliner panels, structural ribs and overhead console.
  for(const x of [-.93,0,.93]){
   panel(x,3.456,-.77,.88,.075,1.00,.023,[.46,.49,.46],6);
   panel(x,3.456,.68,.88,.075,.99,.023,[.46,.49,.46],6);
  }
  for(const z of [-1.32,-.34,.12,1.28])panel(0,3.405,z,2.70,.073,.066,.014,[.30,.35,.34],6);
  for(const sign of [-1,1]){
   m.tube([sign*1.14,3.35,-1.14],[sign*1.14,3.35,.91],.023,.023,12,dark,8);
   for(const z of [-1.08,-.32,.42,.86])panel(sign*1.14,3.39,z,.071,.10,.045,.009,steel,12);
   panel(sign*.91,3.355,-.94,.37,.095,.29,.019,dark,8);
   for(let i=0;i<7;i++)box(sign*.91-.13+i*.043,3.305,-.94,.016,.009,.20,steel,12);
  }
  panel(0,3.35,-1.19,.56,.16,.23,.023,dark,8);
  for(let i=0;i<9;i++)box(-.20+i*.05,3.355,-1.071,.019,.082,.006,[.33,.37,.37],8);
  // Fire extinguisher secured to the lower right side, and left document pocket.
  panel(1.29,1.56,1.14,.22,.63,.22,.023,dark,8);
  m.tube([1.29,1.30,1.14],[1.29,1.78,1.14],.089,.089,20,[.56,.16,.12],6);
  m.tube([1.29,1.78,1.14],[1.29,1.85,1.14],.070,.026,16,[.56,.16,.12],6);
  m.tube([1.29,1.85,1.14],[1.29,1.91,1.14],.026,.025,12,steel,12);
  panel(1.29,1.925,1.14,.12,.035,.055,.007,dark,8);
  panel(-1.36,1.79,1.20,.14,.36,.36,.025,dark,8);
  panel(-1.28,1.85,1.20,.024,.33,.29,.004,[.68,.68,.60],6);
  panel(-1.255,1.74,1.20,.035,.22,.36,.009,paint,6);
  // Rear access door, hinges, grab rail and overhead ventilation.
  panel(.22,2.35,1.699,.90,2.04,.073,.025,dark,8);
  panel(.22,2.35,1.646,.82,1.95,.044,.020,paint,6);
  panel(.22,2.88,1.612,.46,.53,.022,.008,dark,8);
  panel(.22,2.88,1.596,.40,.46,.012,.005,[.23,.29,.30],8);
  for(const y of [1.68,3.02])panel(-.195,y,1.60,.068,.13,.052,.010,steel,12);
  m.tube([.53,2.23,1.57],[.53,2.36,1.57],.017,.017,12,steel,12);
  panel(-.94,2.54,1.64,.47,.92,.045,.012,pale,6);
  for(let i=0;i<7;i++)box(-.94,2.45+i*.047,1.608,.34,.017,.007,dark,8);
  for(const x of [-.92,.92])m.tube([x,1.79,1.46],[x,2.56,1.46],.022,.022,12,steel,12);
  panel(0,3.445,.62,1.03,.088,.52,.025,dark,8);
  for(let i=0;i<9;i++)box(-.43+i*.106,3.394,.62,.037,.012,.34,steel,12);
  // Overhead light housing; luminous lens belongs to the dynamic batch.
  panel(0,3.445,-.13,.60,.094,.23,.026,dark,8);
  // Passenger seat and driver seat, placed behind the fixed camera.
  for(const x of [-.55,.46]){
   m.tube([x,1.27,.72],[x,1.49,.72],.13,.09,16,steel,12);
   panel(x,1.50,.72,.59,.15,.56,.035,dark,8);
   panel(x,1.61,.72,.56,.16,.54,.040,fabric,11);
   panel(x,1.99,.99,.56,.72,.17,.040,fabric,11);
   panel(x,2.40,1.00,.36,.17,.17,.036,fabric,11);
   for(const s of [-1,1]){m.tube([x+s*.30,1.57,.76],[x+s*.30,1.86,.76],.017,.017,10,steel,12);panel(x+s*.30,1.88,.69,.09,.075,.34,.019,dark,8);}
  }
  // A few believable personal/work items, outside the interactive controls.
  panel(1.20,2.02,.24,.35,.065,.36,.016,paint,6);
  m.tube([1.20,2.056,.24],[1.20,2.075,.24],.078,.078,24,dark,8);
  m.tube([1.20,2.075,.24],[1.20,2.28,.24],.047,.045,24,[.34,.40,.43],12);
  m.tube([1.20,2.28,.24],[1.20,2.308,.24],.049,.049,24,dark,8);
  panel(-1.23,2.02,.18,.34,.065,.39,.015,paint,6);
  panel(-1.23,2.064,.18,.22,.028,.29,.007,[.33,.27,.19],6);
  box(-1.23,2.080,.18,.20,.006,.27,[.77,.75,.66],6);
  for(let i=0;i<6;i++)box(-1.23,2.084,.09+i*.031,.15,.001,.002,[.35,.36,.32],6);
 }
 function glass(){
  const m=R.mesh.builder(),c=[.70,.82,.85];
  for(const [a,b] of [[-1.325,-.078],[.078,1.325]])m.quad([a,1.99,-1.625],[b,1.99,-1.625],[b,3.25,-1.625],[a,3.25,-1.625],c,14);
  for(const x of [-1.47,1.47])for(const [a,b] of [[-1.40,.39],[.57,1.72]])m.quad([x,2.27,a],[x,2.27,b],[x,3.31,b],[x,3.31,a],c,14);
  return m.finish();
 }
 function light(m,t){m.bevelBox(0,3.389,-.13,.50,.025,.16,.006,t.cabLight?[.93,.85,.62]:[.36,.39,.37],t.cabLight?7:8);}
 R.cabInterior={append,glass,light};
})(globalThis.Rail);

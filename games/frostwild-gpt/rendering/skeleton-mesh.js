'use strict';
(function(F){
// Rigid bone-weighted geometry; each vertex carries one joint index in the spare wind field.
const joints=Object.freeze(['pelvis','torso','head','upperLeft','lowerLeft','upperRight','lowerRight','thighLeft','shinLeft','thighRight','shinRight','sword','footLeft','footRight']);
function build(){
 const b=F.geometry.builder(),bone=[.58,.56,.49],pale=[.78,.76,.66],dark=[.075,.085,.085],joint=[.42,.40,.35],steel=[.36,.42,.45],edge=[.72,.77,.79],iron=[.27,.23,.18],plate=[.23,.28,.30],rim=[.43,.48,.48],frost=[.35,.96,1];
 let id=0;const tri=(a,c,d,col)=>b.tri(a,c,d,col,[id,id,id]);
 function band(a,c,col){for(let i=0;i<a.length;i++){const j=(i+1)%a.length;tri(a[i],c[i],c[j],col);tri(a[i],c[j],a[j],col);}}
 function cap(r,center,col,reverse=false){for(let i=0;i<r.length;i++){const j=(i+1)%r.length;if(reverse)tri(center,r[j],r[i],col);else tri(center,r[i],r[j],col);}}
 function tube(a,c,r1,r2,col,n=6){
  const dx=c[0]-a[0],dy=c[1]-a[1],dz=c[2]-a[2],len=Math.hypot(dx,dy,dz);if(len<1e-6)return;
  const x=dx/len,y=dy/len,z=dz/len,ref=Math.abs(y)<.9?[0,1,0]:[1,0,0];
  let u=[y*ref[2]-z*ref[1],z*ref[0]-x*ref[2],x*ref[1]-y*ref[0]],l=Math.hypot(...u);u=u.map(v=>v/l);
  const v=[y*u[2]-z*u[1],z*u[0]-x*u[2],x*u[1]-y*u[0]];
  function ring(p,r){return Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n;return p.map((q,j)=>q+r*(u[j]*Math.cos(t)+v[j]*Math.sin(t)));});}
  const A=ring(a,r1),B=ring(c,r2);for(let i=0;i<n;i++){const j=(i+1)%n;tri(A[i],B[j],B[i],col);tri(A[i],A[j],B[j],col);}cap(A,a,col,true);cap(B,c,col);
 }
 function ellipsoid(x,y,z,rx,ry,rz,col,n=8,rows=4){
  const rings=[];for(let k=1;k<rows;k++){const a=-Math.PI/2+k*Math.PI/rows;rings.push(Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n;return [x+rx*Math.cos(a)*Math.cos(t),y+ry*Math.sin(a),z+rz*Math.cos(a)*Math.sin(t)];}));}
  cap(rings[0],[x,y-ry,z],col);for(let i=1;i<rings.length;i++)band(rings[i-1],rings[i],col);cap(rings.at(-1),[x,y+ry,z],col,true);
 }
 // Small angular plates share the existing rigid bone palette.
 function plateFace(a,c,d,e,col){tri(a,c,d,col);tri(a,d,e,col);tri(d,c,a,col);tri(e,d,a,col);}
 id=0;ellipsoid(0,.03,0,.16,.105,.11,bone);for(const s of [-1,1]){ellipsoid(s*.13,.05,0,.10,.13,.105,pale);ellipsoid(s*.13,-.045,.02,.067,.064,.069,joint);}
 id=1;for(let i=0;i<7;i++)ellipsoid(0,.045+i*.066,-.035,.057,.046,.055,i%2?bone:pale,6,3);
 for(let i=0;i<6;i++){const y=.14+i*.058,w=.11+.10*Math.sin((i+1)*Math.PI/8),front=.10+.037*Math.sin(i*.4);
  for(const s of [-1,1]){const points=[[0,y,-.045],[s*w*.65,y+.025,-.065],[s*w,y+.008,.005],[s*w*.80,y-.023,front],[s*.025,y-.04,front+.015]];for(let j=1;j<points.length;j++)tube(points[j-1],points[j],.016,.014,bone);}
 }
 tube([0,.10,.12],[0,.43,.14],.029,.026,pale);for(const s of [-1,1]){tube([0,.47,.07],[s*.22,.45,0],.027,.035,pale);ellipsoid(s*.13,.42,-.07,.105,.11,.025,joint);}
 // Broken chest armour leaves the ribs visible.
 plateFace([-.19,.44,.085],[-.025,.47,.16],[-.025,.27,.16],[-.14,.30,.12],plate);
 tube([-.19,.44,.087],[-.025,.47,.162],.012,.010,rim);
 id=2;ellipsoid(0,.105,0,.135,.155,.12,pale,12,6);ellipsoid(0,-.005,.035,.103,.070,.095,bone,10,4);
 // Dark inset eyes, nasal cavity and a separate lower jaw with visible teeth.
 for(const s of [-1,1]){ellipsoid(s*.057,.079,.113,.048,.036,.023,dark,8,4);ellipsoid(s*.056,.075,.138,.014,.012,.007,frost,6,3);tube([s*.013,.105,.132],[s*.101,.139,.105],.022,.025,bone);ellipsoid(s*.069,.034,.087,.052,.026,.044,pale,8,3);}
 ellipsoid(0,.028,.116,.022,.033,.012,dark,6,3);ellipsoid(0,-.045,.091,.086,.027,.035,dark,10,3);
 tube([-.074,-.037,.045],[-.069,-.089,.09],.018,.019,bone);tube([.074,-.037,.045],[.069,-.089,.09],.018,.019,bone);tube([-.069,-.089,.09],[.069,-.089,.09],.019,.019,pale);
 for(let i=-3;i<=3;i++){const x=i*.020;ellipsoid(x,-.034,.118,.010,.014,.009,pale,4,3);ellipsoid(x,-.067,.112,.010,.012,.009,pale,4,3);}
 for(const j of [3,5]){id=j;ellipsoid(0,0,0,.060,.060,.060,joint);tube([0,-.025,0],[0,-.26,0],.034,.027,bone);ellipsoid(0,-.275,0,.045,.046,.042,pale);if(j===5){ellipsoid(0,.012,0,.094,.082,.088,plate,6,3);tube([0,.058,0],[-.047,.15,0],.028,.002,rim,5);tube([-.056,.024,.045],[ -.13,.060,.04],.025,.002,steel,5);}}
 for(const j of [4,6]){id=j;ellipsoid(0,0,0,.044,.042,.044,joint);for(const s of [-1,1])tube([s*.021,-.026,0],[s*.015,-.224,0],.016,.014,bone);ellipsoid(0,-.252,0,.045,.047,.032,pale);for(let i=0;i<4;i++)tube([-.033+i*.021,-.25,.009],[-.033+i*.021,-.308,.021],.009,.007,bone);}
 for(const j of [7,9]){id=j;ellipsoid(0,0,0,.065,.065,.065,joint);tube([0,-.035,0],[0,-.35,0],.044,.032,bone);ellipsoid(0,-.38,0,.052,.055,.050,pale);}
 for(const j of [8,10]){id=j;ellipsoid(0,0,0,.047,.048,.047,joint);tube([-.018,-.025,0],[-.018,-.33,0],.025,.020,bone);tube([.028,-.025,0],[.020,-.33,0],.012,.012,pale);ellipsoid(0,-.37,.012,.046,.039,.046,joint);if(j===10){plateFace([-.045,-.08,.034],[.042,-.08,.034],[.032,-.26,.030],[-.030,-.28,.030],plate);tube([0,-.08,.04],[0,-.27,.037],.012,.008,rim,5);}}
 for(const j of [12,13]){id=j;ellipsoid(0,-.03,.063,.052,.028,.085,bone);for(let i=-2;i<=2;i++)tube([i*.018,-.037,.085],[i*.018,-.037,.14-Math.abs(i)*.012],.010,.007,pale);}
 id=11; // sword extends along the hand's local -Y; separate wrist allows swing articulation.
 tube([0,.105,0],[0,-.10,0],.023,.023,iron);ellipsoid(0,.10,0,.034,.029,.034,iron);
 tube([-.12,-.085,0],[.12,-.085,0],.023,.023,iron);
 const a=[[-.037,-.1,0],[0,-.1,-.012],[.037,-.1,0],[0,-.1,.012]],c=[[-.028,-.67,0],[0,-.67,-.009],[.028,-.67,0],[0,-.67,.009]];
 for(let i=0;i<4;i++){const j=(i+1)%4,col=i%2?steel:edge;tri(a[i],c[i],c[j],col);tri(a[i],c[j],a[j],col);tri(c[i],[0,-.81,0],c[j],col);}
 return b.finish().vertices;
}
F.skeletonMesh={build,joints};
})(globalThis.Frost);

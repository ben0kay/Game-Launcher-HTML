'use strict';
(function(R){
 // Local metric cockpit geometry. Painted metal, instrument glass and rubber have separate materials.
 function build(){
  const m=R.mesh.builder(),wall=[.48,.48,.43],trim=[.17,.20,.20],desk=[.27,.32,.31],rubber=[.085,.10,.105],metal=[.46,.49,.48],cream=[.79,.80,.71];
  const box=(x,y,z,w,h,d,c)=>m.box(x,y,z,w,h,d,c,6);
  const bevel=(x,y,z,w,h,d,r,c,kind=6)=>m.bevelBox(x,y,z,w,h,d,r,c,kind);
  box(0,1.16,.15,3,.18,3.4,[.23,.25,.23]);box(0,3.57,.15,3,.18,3.4,wall);
  bevel(0,1.57,-1.50,3,.74,.18,.045,wall);bevel(0,3.39,-1.50,3,.19,.20,.04,trim);
  for(const x of [-1.42,0,1.42])bevel(x,2.72,-1.50,x===0?.069:.16,1.29,.17,.025,trim);
  for(const x of [-1.48,1.48]){
   bevel(x,1.73,.15,.15,.98,3.4,.05,wall);bevel(x,3.40,.15,.15,.20,3.4,.04,trim);bevel(x,2.80,.48,.15,1.08,.12,.025,trim);
   // Side window sill and inset wall panel.
   bevel(x*.95,2.20,.15,.16,.10,3.2,.025,trim);
   bevel(x*.96,1.79,.55,.07,.62,.84,.015,[.37,.39,.35]);
   m.tube([x*.88,2.02,.31],[x*.88,2.02,.75],.018,.018,12,metal,2);
  }
  box(0,2.37,1.81,3,2.4,.16,wall);
  bevel(0,1.98,-1.04,2.76,.19,.91,.055,desk);
  bevel(0,1.76,-1.17,2.5,.40,.56,.055,[.34,.38,.35]);
  // Angled control console: broad top slope towards the driver.
  const a=[-1.20,2.07,-.72],b=[1.20,2.07,-.72],c=[1.20,2.28,-1.25],d=[-1.20,2.28,-1.25];
  m.quad(a,d,c,b,[.32,.37,.35],6);m.tri(a,[-1.20,2.07,-1.25],d,trim,6);m.tri(b,c,[1.20,2.07,-1.25],trim,6);
  bevel(.36,2.27,-1.31,1.27,.31,.25,.045,rubber,8);
  function gauge(x,y,z,r,angle){
   m.tube([x,y,z-.035],[x,y,z],r*1.12,r*1.12,32,metal,2);
   m.tube([x,y,z],[x,y,z+.012],r,r,32,[.07,.09,.09],8);
   const face=z+.014;
   for(let i=0;i<=24;i++){
    const t=(-225+i*270/24)*Math.PI/180,outer=r*.86,inner=r*(i%4===0?.62:.75),w=i%4===0?.004:.002;
    const p=(rr,off)=>[x+Math.cos(t)*rr-Math.sin(t)*off,y+Math.sin(t)*rr+Math.cos(t)*off,face];
    m.quad(p(inner,-w),p(outer,-w),p(outer,w),p(inner,w),cream,7);
   }
   const t=angle*Math.PI/180; m.tri([x-.009,y-.009,face+.002],[x+.009,y+.009,face+.002],[x+Math.cos(t)*r*.76,y+Math.sin(t)*r*.76,face+.002],[.90,.36,.18],7);
   m.tube([x,y,face],[x,y,face+.004],r*.075,r*.075,12,metal,2);
  }
  gauge(-.04,2.27,-1.169,.12,-135);gauge(.29,2.27,-1.169,.095,45);
  bevel(.69,2.27,-1.165,.37,.20,.025,.012,[.055,.11,.105],8);
  m.box(.69,2.27,-1.148,.31,.14,.008,[.07,.16,.14],7);
  // Seven-segment stationary speed readout, actual geometry.
  const segs=[[0,.042,.032,.006],[0,-.042,.032,.006],[-.019,.021,.006,.032],[.019,.021,.006,.032],[-.019,-.021,.006,.032],[.019,-.021,.006,.032]];
  for(const x of [.65,.71])for(const [dx,dy,w,h] of segs)m.box(x+dx,2.28+dy,-1.142,w,h,.003,[.48,.88,.64],7);
  for(let i=0;i<5;i++){const x=-.42+i*.12;bevel(x,2.125,-.86,.075,.035,.075,.013,rubber,8);m.tube([x,2.14,-.86],[x,2.16,-.86],.024,.024,12,i===0?[.74,.17,.12]:[.32,.42,.37],6);}
  for(const [x,col] of [[-.82,[.11,.12,.12]],[.94,[.48,.12,.09]]]){
   bevel(x,2.13,-.91,.23,.08,.34,.025,rubber,8);
   m.tube([x,2.17,-.92],[x+.025,2.38,-.84],.021,.018,12,metal,2);
   m.tube([x-.065,2.38,-.84],[x+.095,2.38,-.84],.041,.041,16,col,8);
  }
  // Windshield wiper, mounting pivot and rubber blade.
  for(const x of [-.72,.72]){
   m.tube([x,2.09,-1.395],[x,2.11,-1.34],.035,.035,12,trim,8);
   m.tube([x,2.11,-1.34],[x+.32,2.57,-1.34],.012,.012,8,trim,8);
   m.tube([x+.23,2.40,-1.34],[x+.42,2.79,-1.34],.014,.014,8,rubber,8);
  }
  bevel(-.55,1.53,.48,.65,.20,.60,.055,[.16,.18,.17],8);bevel(-.55,1.95,.78,.65,.74,.16,.05,[.19,.21,.20],8);
  // Rounded exterior nose, low enough to retain the track sightline.
  bevel(0,1.16,-3.16,2.47,.94,3.1,.20,[.25,.34,.31]);
  bevel(0,1.64,-3.16,2.40,.10,3.02,.024,[.39,.44,.38]);
  return m.finish();
 }
 R.cab={build};
})(globalThis.Rail);

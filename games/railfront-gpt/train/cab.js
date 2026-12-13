'use strict';
(function(R){
 // Local metric cockpit geometry. Painted metal, instrument glass and rubber have separate materials.
 function build(){
  const m=R.mesh.builder(),wall=[.52,.54,.50],trim=[.17,.20,.20],desk=[.29,.34,.34],rubber=[.085,.10,.105],metal=[.46,.49,.48],cream=[.79,.80,.71];
  const box=(x,y,z,w,h,d,c)=>m.box(x,y,z,w,h,d,c,6);
  const bevel=(x,y,z,w,h,d,r,c,kind=6)=>m.bevelBox(x,y,z,w,h,d,r,c,kind);
  m.box(0,1.16,.15,3,.18,3.4,[.26,.28,.27],10);box(0,3.57,.15,3,.18,3.4,wall);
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
  R.cabLayout.append(m);
  R.instruments.staticMeshes(m);
  R.cabControls.staticMeshes(m);
  R.cabInterior.append(m);
  R.wipers.mounts(m);
  // Rounded exterior nose, low enough to retain the track sightline.
  bevel(0,1.16,-3.16,2.47,.94,3.1,.20,[.25,.34,.31]);
  bevel(0,1.64,-3.16,2.40,.10,3.02,.024,[.39,.44,.38]);
  return m.finish();
 }
 R.cab={build};
})(globalThis.Rail);

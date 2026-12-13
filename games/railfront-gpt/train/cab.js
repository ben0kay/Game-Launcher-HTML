'use strict';
(function(R){
 // Metre-based local geometry; no screen-space cockpit overlay.
 function build(){
  const m=R.mesh.builder(),wall=[.24,.30,.32],trim=[.10,.14,.16],desk=[.22,.28,.29],rubber=[.07,.09,.10],metal=[.47,.51,.53];
  const box=(...args)=>m.box(...args);
  box(0,1.16,.15,3,.18,3.4,wall); // floor
  box(0,3.57,.15,3,.18,3.4,wall); // ceiling
  box(0,1.57,-1.5,3,.74,.16,wall);
  box(0,3.39,-1.5,3,.19,.18,trim);
  for(const x of [-1.42,0,1.42])box(x,2.72,-1.5,x===0?.075:.16,1.29,.15,trim);
  for(const x of [-1.48,1.48]){
   box(x,1.73,.15,.14,.98,3.4,wall);
   box(x,3.4,.15,.14,.18,3.4,trim);
   box(x,2.8,.48,.14,1.08,.12,trim);
  }
  box(0,2.37,1.81,3,2.4,.16,wall);
  // Desk, instrument housings, colored lamps and control levers.
  box(0,1.98,-1.04,2.76,.16,.88,desk);
  box(.48,2.12,-1.30,1.22,.20,.22,rubber);
  box(.42,2.16,-1.178,.50,.145,.024,[.08,.19,.18]);
  for(let i=0;i<6;i++)box(.22+i*.077,2.163,-1.163,.038,.023,.009,[.34,.86,.63]);
  for(let i=0;i<5;i++)box(-.38+i*.12,2.073,-.82,.065,.028,.065,i===0?[.67,.15,.10]:[.40,.51,.53]);
  for(const x of [-.87,.88]){
   box(x,2.083,-.82,.24,.045,.33,rubber);
   box(x,2.19,-.82,.065,.22,.065,metal);
   box(x,2.31,-.82,.18,.075,.09,[.08,.10,.11]);
  }
  box(-.75,2.08,-1.2,.46,.13,.23,rubber);
  for(let i=0;i<3;i++)box(-.89+i*.14,2.155,-1.15,.075,.019,.07,[.76,.58,.25]);
  box(-.55,1.52,.48,.65,.18,.60,trim);box(-.55,1.95,.78,.65,.74,.14,trim);
  // Short locomotive nose visible through the windshield.
  box(0,1.24,-3.16,2.47,.98,3.1,[.22,.35,.38]);
  box(0,1.76,-3.16,2.48,.075,3.1,[.34,.45,.46]);
  return m.finish();
 }
 R.cab={build};
})(globalThis.Rail);

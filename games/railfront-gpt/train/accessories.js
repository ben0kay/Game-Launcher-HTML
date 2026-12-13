'use strict';
(function(R){
 const cycle=2.4, sweep=.68;
 function create(){return {wipers:false,wiperPhase:0,cabLight:false};}
 function toggle(t,id){
  if(id==='wiper')t.wipers=!t.wipers;
  if(id==='cab-light')t.cabLight=!t.cabLight;
 }
 function active(t){return t.wipers||t.wiperPhase>0;}
 function step(t,dt){
  if(!active(t))return;
  const p=t.wiperPhase+dt/cycle;
  t.wiperPhase=p>=1?(t.wipers?p%1:0):p;
 }
 // The wipers park at one edge. A smooth reversal occurs at either limit.
 function angle(t){return sweep*Math.cos(t.wiperPhase*Math.PI*2);}
 R.accessories={create,toggle,active,step,angle,cycle};
})(globalThis.Rail);

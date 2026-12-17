'use strict';
// Regular: one authoritative step for each running frame, including dt=0.
// No world ownership, additional clock or accumulator.
const ParkRegularSimulation=(()=>{
 function create(step){
  if(typeof step!=='function')throw new TypeError('Simulation step required');
  return Object.freeze({
   advance(elapsed,speed,frame){step(elapsed*speed,frame);return 1},
   reset(){}
  });
 }
 return Object.freeze({create});
})();
if(typeof module!=='undefined')module.exports=ParkRegularSimulation;

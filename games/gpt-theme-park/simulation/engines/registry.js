'use strict';
// Engines own timing strategy only. The app owns the authoritative world.
// The synchronous frame context must not be retained by an engine.
const ParkSimulationEngines=((Regular)=>{
 const DEFAULT='regular';
 const engines=Object.freeze({regular:Object.freeze({id:DEFAULT,label:'Regular',create:Regular.create})});
 const entries=Object.freeze(Object.values(engines));
 function createSession(step){
  if(typeof step!=='function')throw new TypeError('Simulation step required');
  let active=null,id=null,suspended=false;
  function start(engineId=DEFAULT){
   if(active)throw new Error('Stop the active simulation session first');
   if(!Object.prototype.hasOwnProperty.call(engines,engineId))throw new RangeError('Unknown simulation engine: '+engineId);
   active=engines[engineId].create(step);id=engineId;suspended=false;
  }
  function suspend(){
   if(active&&!suspended){active.reset();suspended=true}
  }
  function stop(){
   if(active&&!suspended)active.reset();
   active=null;id=null;suspended=false;
  }
  function advance(elapsed,speed,frame){
   if(!active)return 0;
   if(!(speed>0)){suspend();return 0}
   suspended=false;
   return active.advance(elapsed,speed,frame);
  }
  return Object.freeze({start,stop,suspend,advance,get activeId(){return id}});
 }
 return Object.freeze({DEFAULT,entries,createSession});
})(typeof module!=='undefined'?require('./original.js'):ParkRegularSimulation);
if(typeof module!=='undefined')module.exports=ParkSimulationEngines;

'use strict';
// Temporary selection state only: the staff assignment engine owns saved intent.
const ParkAssignmentSelection=(()=>{
 function create(getCrew,footprint){
  let draft=null;
  function start(worker,returnTo){
   const targets=new Set(getCrew().assignmentTargets(worker));
   draft={worker,returnTo,targets,ghost:{assignmentFootprints:[...targets].map(b=>footprint(b.id,b.x,b.z,b.rot))}};
   return draft;
  }
  function reset(){const previous=draft;draft=null;return previous;}
  function pick(build){
   if(!draft||!draft.targets.has(build))return {ok:false,reason:'Choose a highlighted vacant ride'};
   return getCrew().assign(draft.worker,build);
  }
  return {start,reset,pick,get active(){return !!draft},get draft(){return draft}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkAssignmentSelection;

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
 // Attendant-specific content delegates the native modal lifecycle.
 function createPrompt({confirmation,dialog,title,name,message,detail,yes,no,getTargets,onSelect,onSkip}){
  const shared=confirmation??(typeof ParkConfirmationDialog!=='undefined'?ParkConfirmationDialog:require('../confirmation.js')).create({dialog,title,name,message,detail,yes,no});
  let pending=false;
  function reset(){pending=false;shared.reset();}
  function open(worker,returnTo){
   if(pending)reset();
   const count=getTargets(worker).length;
   pending=shared.open({
    title:'Assign ride attendant',name:worker.name+' · '+'★'.repeat(worker.stars)+'☆'.repeat(5-worker.stars),
    message:'Would you like to assign this employee to a specific ride?',
    detail:count?count+' reachable, vacant ride'+(count===1?'':'s')+' available. Choose a specific ride or leave this employee on automatic assignment.':
     'No reachable vacant rides right now. You can assign this employee later when a ride has connected access and a free post.',
    acceptLabel:'Yes · Select a ride',acceptDisabled:!count,
    declineLabel:worker.record.assignment?'Cancel · Keep assignment':'No · Automatic assignment',
    onClosed:action=>{pending=false;if(action==='accept')onSelect(worker,returnTo);else onSkip(worker,returnTo);}
   });
   return pending;
  }
  return {open,reset,get active(){return pending}};
 }
 return {create,createPrompt};
})();
if(typeof module!=='undefined')module.exports=ParkAssignmentSelection;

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
 // Keep the hire confirmation independent of world selection. Recruitment
 // remains open underneath the native modal, so skipping cannot unpause it.
 function createPrompt({dialog,name,detail,yes,no,getTargets,onSelect,onSkip}){
  let pending=null;
  function reset(){pending=null;if(dialog.open)dialog.close();}
  function finish(manual){
   const request=pending;if(!request)return false;
   pending=null;dialog.close();
   if(manual)onSelect(request.worker,request.returnTo);
   else onSkip(request.worker,request.returnTo);
   return true;
  }
  function open(worker,returnTo){
   if(pending)reset();
   const count=getTargets(worker).length;
   pending={worker,returnTo};
   name.textContent=worker.name+' · '+'★'.repeat(worker.stars)+'☆'.repeat(5-worker.stars);
   detail.textContent=count?count+' reachable, vacant ride'+(count===1?'':'s')+' available. Choose a specific ride or leave this employee on automatic assignment.':
    'No reachable vacant rides right now. You can assign this employee later when a ride has connected access and a free post.';
   yes.disabled=!count;
   no.textContent=worker.record.assignment?'Cancel · Keep assignment':'No · Automatic assignment';
   if(!dialog.open)dialog.showModal();
   (count?yes:no).focus({preventScroll:true});
  }
  yes.addEventListener('click',()=>{if(!yes.disabled)finish(true)});
  no.addEventListener('click',()=>finish(false));
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(false)});
  return {open,reset,get active(){return !!pending}};
 }
 return {create,createPrompt};
})();
if(typeof module!=='undefined')module.exports=ParkAssignmentSelection;

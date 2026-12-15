'use strict';
// One native modal, one pending request. Consumers own eligibility and transactions.
const ParkConfirmationDialog=(()=>{
 function create({dialog,title,name,message,detail,yes,no}){
  let request=null,busy=false;
  function reset(){request=null;busy=false;if(dialog.open)dialog.close();}
  function finish(action){
   if(!request||busy||action==='accept'&&yes.disabled)return false;
   const current=request;busy=true;
   try{
    const callback=action==='accept'?current.onAccept:action==='decline'?current.onDecline:current.onDismiss;
    const result=callback?.();
    if(request!==current)return false;
    if(result?.ok===false){detail.textContent=result.reason||'Unable to complete this action';return false;}
    request=null;if(dialog.open)dialog.close();current.onClosed?.(action);return true;
   }finally{busy=false;}
  }
  function open(spec){
   if(request||dialog.open)return false;
   request=spec;
   if(title)title.textContent=spec.title||'Confirm';
   name.textContent=spec.name||'';
   if(message)message.textContent=spec.message||'';
   detail.textContent=spec.detail||'';
   yes.textContent=spec.acceptLabel||'Accept';no.textContent=spec.declineLabel||'Cancel';
   yes.disabled=!!spec.acceptDisabled;no.disabled=false;
   if(!dialog.open)dialog.showModal();
   (spec.focusDecline||yes.disabled?no:yes).focus({preventScroll:true});
   return true;
  }
  yes.addEventListener('click',()=>finish('accept'));
  no.addEventListener('click',()=>finish('decline'));
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish('dismiss');});
  dialog.addEventListener('close',()=>{if(!dialog.open&&request){const current=request;request=null;current.onDismiss?.();current.onClosed?.('dismiss');}});
  return {open,reset,get active(){return !!request}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkConfirmationDialog;

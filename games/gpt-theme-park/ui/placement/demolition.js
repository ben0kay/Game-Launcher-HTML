'use strict';
const ParkDemolition=(()=>{
 function connect({$,M,demolitionDialog,getPark,getCrew,getVisitors,commit,clearPointer,updateGhost,invalidate,toast}){
  let pendingDemolition=null;
  function demolitionSafety(plan){
   if(!plan.ok)return plan.reason;
   const crew=getCrew();
   const park=getPark(),affected=new Set(plan.removed);
   for(const b of plan.removed){
    const parent=M.linked?.group(park.builds,b)[0];
    if(parent)affected.add(parent);
   }
   if([...affected].some(b=>crew.protects(b))||plan.removed.some(b=>M.publicPath(b.id))&&crew.protectsAccess(plan.builds))return 'Staff are using this building or need its access path';
   if(!getVisitors().canRemoveBatch(park.builds,[...affected]))return 'Guests are using these objects or need the selected paths to reach the exit';
   return '';
  }
  function applyDemolition(plan){
   const reason=demolitionSafety(plan);if(reason){toast(reason);return false}
   commit(plan);
   toast('Removed '+plan.paths+' path tiles and '+plan.objects+' objects · No refund');return true;
  }
  function requestDemolition(objects,area){
   const plan=M.demolitionPlan(getPark(),objects),reason=demolitionSafety(plan);
   if(reason){toast(reason);updateGhost();invalidate();return}
   if(!area&&plan.objects===0&&plan.paths===1){applyDemolition(plan);return}
   pendingDemolition={objects:objects.slice(),area};
   $('demolition-title').textContent=area?'Demolish selected area?':'Demolish '+M.items[objects[0].id].name+'?';
   $('demolition-summary').textContent=plan.objects+' buildings / scenery · '+plan.paths+' path tiles'+(plan.attached?' · '+plan.attached+' attached queue tiles':'')+(plan.attachments?' · '+plan.attachments+' linked add-ons':'');
   $('demolition-detail').textContent='Selected buildings, linked add-ons and attached ride queues will be removed. There is no refund. This cannot be undone.';
   demolitionDialog.showModal();$('demolition-cancel').focus();invalidate();
  }
  $('demolition-cancel').onclick=()=>demolitionDialog.close();
  $('demolition-confirm').onclick=()=>{if(!pendingDemolition)return;const plan=M.demolitionPlan(getPark(),pendingDemolition.objects);if(applyDemolition(plan))demolitionDialog.close();else demolitionDialog.close()};
  demolitionDialog.addEventListener('close',()=>{pendingDemolition=null;clearPointer();updateGhost();invalidate()});
  return {requestDemolition,reset:()=>{pendingDemolition=null}};
 }
 return {connect};
})();
if(typeof module!=='undefined')module.exports=ParkDemolition;

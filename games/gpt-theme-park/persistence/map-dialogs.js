'use strict';
const ParkMapDialogs=(()=>{
 function create({$,M,store,document,saveDialog,loadDialog,menuDialog,confirmation,getPark,getRatingStars=()=>undefined,showPark,showTitle,toast}){
  let currentMap=null,saveAndLeave=false,loadEntries=[];
  function refreshLoad(){
   const count=M.savedMaps(store).length;
   $('continue').disabled=false;
   $('save-label').textContent=count?count+' saved map'+(count===1?'':'s'):'No maps saved';
  }
  function openLoad(){
   loadEntries=M.savedMaps(store);
   const list=$('saved-map'),empty=$('load-empty'),submit=$('load-submit');
   list.replaceChildren();
   empty.hidden=!!loadEntries.length;
   submit.disabled=!loadEntries.length;
   const element=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
   loadEntries.forEach(({name,park,ratingStars},i)=>{
    const row=element('label','map-slot');
    const radio=element('input');radio.type='radio';radio.name='saved-map';radio.value=String(i);radio.required=true;radio.checked=i===0;
    const info=element('span','map-slot-info');
    info.append(element('strong','map-slot-name',name));
    const stats=element('span','map-slot-stats');
    const count=park.population?park.population.guests.length+(park.medical?.active?.length??0):null;
    stats.append(element('span','','📅 '+M.clock(park.minutes).date),element('span','',count===null?'Guests unavailable':'👥 '+count.toLocaleString('en-US')+' guests'));
    info.append(stats);
    const rating=element('span','map-slot-rating',ratingStars===undefined?'Rating unavailable':ratingStars===0?'Not yet rated':'★ '+ratingStars+'/10');
    row.append(radio,info,rating);
    list.append(row);
   });
   loadDialog.showModal();
   (list.querySelector('input:checked')||$('cancel-load')).focus();
  }
  function openSave(leave=false){
   saveAndLeave=leave;
   $('map-name').value=currentMap||'';
   $('save-map-error').hidden=true;
   saveDialog.showModal();
   $('map-name').select();
  }
  function save(e){
   e.preventDefault();
   const result=M.saveMap(store,$('map-name').value,getPark(),currentMap,getRatingStars());
   if(!result.ok){
    $('save-map-error').textContent=result.reason;
    $('save-map-error').hidden=false;
    return;
   }
   currentMap=result.name;
   saveDialog.close();
   refreshLoad();
   if(saveAndLeave){menuDialog.close();showTitle()}
   toast('Saved '+result.name);
  }
  function bind(){
   $('continue').onclick=openLoad;
   $('pause-load').onclick=openLoad;
   $('save').onclick=()=>openSave();
   $('cancel-save').onclick=()=>saveDialog.close();
   $('cancel-load').onclick=()=>loadDialog.close();
   loadDialog.addEventListener('close',()=>{loadEntries=[];$('saved-map').replaceChildren()});
   $('save-form').addEventListener('submit',save);
   $('load-form').addEventListener('submit',e=>{
    e.preventDefault();
    const selected=$('saved-map').querySelector('input:checked');
    const entry=selected?loadEntries[Number(selected.value)]:null;
    if(!entry)return;
    const load=()=>{
     loadDialog.close();
     if(menuDialog.open)menuDialog.close();
     showPark(entry.park,entry.legacy?null:entry.name);
    };
    if(menuDialog.open){
     confirmation.open({title:'Load another park?',name:entry.name,message:'Unsaved progress in your current park will be lost.',detail:'To keep your progress, go Back and use Save park first.',acceptLabel:'Load park',declineLabel:'Cancel',focusDecline:true,onClosed:action=>{if(action==='accept')load()}});
    }else load();
   });
  }
  return {refreshLoad,openSave,bind,setCurrentMap:name=>{currentMap=name}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkMapDialogs;

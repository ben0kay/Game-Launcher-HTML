'use strict';
const ParkMapDialogs=(()=>{
 function create({$,M,store,document,saveDialog,loadDialog,menuDialog,getPark,showPark,showTitle,toast}){
  let currentMap=null,saveAndLeave=false,loadEntries=[];
  function refreshLoad(){
   const count=M.savedMaps(store).length;
   $('continue').disabled=!count;
   $('save-label').textContent=count?count+' saved map'+(count===1?'':'s'):'No maps saved';
  }
  function openLoad(){
   loadEntries=M.savedMaps(store);
   if(!loadEntries.length){refreshLoad();return}
   const list=$('saved-map');
   list.replaceChildren();
   loadEntries.forEach(({name,park},i)=>{
    const option=document.createElement('option');
    option.value=String(i);
    const count=park.population?park.population.guests.length+(park.medical?.active?.length??0):null;
    option.textContent=name+' · '+M.clock(park.minutes).date+(count===null?'':' · '+count.toLocaleString('en-US')+' guests');
    list.append(option);
   });
   loadDialog.showModal();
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
   const result=M.saveMap(store,$('map-name').value,getPark(),currentMap);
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
   $('save').onclick=()=>openSave();
   $('cancel-save').onclick=()=>saveDialog.close();
   $('cancel-load').onclick=()=>loadDialog.close();
   $('save-form').addEventListener('submit',save);
   $('load-form').addEventListener('submit',e=>{
    e.preventDefault();
    const entry=loadEntries[Number($('saved-map').value)];
    if(!entry)return;
    loadDialog.close();
    showPark(entry.park,entry.legacy?null:entry.name);
   });
  }
  return {refreshLoad,openSave,bind,setCurrentMap:name=>{currentMap=name}};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkMapDialogs;

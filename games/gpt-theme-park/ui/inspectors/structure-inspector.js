'use strict';

const ParkStructureInspector=(()=>{
 const Shared=typeof ParkInspectorShared!=='undefined'?ParkInspectorShared:require('./shared-sections.js');
 const Services=typeof ParkInspectorServices!=='undefined'?ParkInspectorServices:require('./service-sections.js');
 const Staff=typeof ParkInspectorStaff!=='undefined'?ParkInspectorStaff:require('./staff-section.js');
 const Research=typeof ParkInspectorResearch!=='undefined'?ParkInspectorResearch:require('./research-section.js');
 const Upgrades=typeof ParkInspectorUpgrades!=='undefined'?ParkInspectorUpgrades:require('./upgrade-section.js');
 const Rides=typeof ParkInspectorRides!=='undefined'?ParkInspectorRides:require('./attraction-sections.js');
 const stateLabels={active:'Active',closed:'Closed',hazard:'Hazard closure',broken:'Broken down',retrofit:'Retrofit',
  construction:'Under construction',setup:'Awaiting access'};
 function create({document:doc,model:M,carnival:C,getBuilding,getRuntime,preview,constructionETA,actions}){
  const $=id=>doc.getElementById(id),panel=$('structure-panel'),sections=new Map(),activeSections=new Set();
  let previous=null,previousVisuals='';
  function context(){
   const b=getBuilding();
   if(!b)return null;
   const {state,visitors,crew}=getRuntime(),i=M.items[b.id],key=M.ownerKey(b);
   const r=visitors.rides.rides.get(key),game=visitors.carnival.games.get(key),shop=visitors.shops.shops.get(key);
   const facility=i.service||i.amenity?visitors.facilities.get(key):null;
   const construction=M.constructionStatus(b,state.minutes);
   const research=i.researchPosts?crew.researchInfo(b):null;
   const welfare=i.staffWelfare&&!i.staffRest?crew.welfareInfo(b):null;
   const attraction=r||game;
   // The badge follows its existing setup rules. Provider availability can
   // additionally depend on staffing or admissions and is shown separately.
   const ready=attraction?!!attraction.ready:research?research.status==='Operational':
    i.service&&facility?facility.available:welfare?welfare.connected:undefined;
   const operational=research?.operational??M.operationalState(b,{ready,evacuating:attraction?.evacuating,broken:attraction?.broken,
    queue:attraction?.queue,riders:attraction?.riders});
   const lounge=i.staffRest?crew.loungeInfo(b):null;
   return {b,i,r,game,shop,facility,lounge,welfare,research,construction,operational,stateName:operational.state,state,visitors,crew};
  }
  function text(id,value){
   const node=$(id),label=String(value);
   if(node.textContent!==label)node.textContent=label;
  }
  function focusClose(){$('structure-close').focus({preventScroll:true});}
  function register(section){
   if(typeof section?.id!=='string'||!section.id||sections.has(section.id))throw new Error('Invalid or duplicate inspector section');
   if(typeof section.matches!=='function'||typeof section.paint!=='function')throw new TypeError('Inspector section requires matches and paint');
   sections.set(section.id,section);
   section.bind?.((id,event,handler)=>{
    const control=$(id);
    control.addEventListener(event,()=>{
     if(panel.hidden||control.disabled||control.closest('[hidden]'))return;
     const ctx=context();
     if(ctx&&section.matches(ctx))handler(ctx,control);
    });
   });
  }
  function paint(force=false){
   const ctx=context();
   if(!ctx){previous=null;return;}
   const {b,i,stateName,operational}=ctx;
   const focused=doc.activeElement,ownedFocus=!!focused&&panel.contains(focused);
   const visualKey=M.upgradeEffects?.resolve(b)?.visuals?.join(',')??'';
   force=force||previous!==b||previousVisuals!==visualKey;
   previous=b;previousVisuals=visualKey;
   if(force){
    preview?.(b,$('structure-preview'));
    const description=i.description??'';
    text('structure-description',description);
    $('structure-description').hidden=!description;
   }
   const indicator=$('building-state');
   indicator.dataset.state=stateName;
   text('building-state',stateName==='closing'?(operational.down?'Closing':'Reopening'):stateLabels[stateName]);
   text('structure-name',i.name);text('structure-size',i.w+' × '+i.h+' tiles');
   let summary,showSummary=true;
   const tags=force?M.buildingTags(b.id):null;
   for(const section of sections.values()){
    const active=!!section.matches(ctx);
    if(section.root){
     const root=$(section.root);
     if(root.hidden===active)root.hidden=!active;
    }
    if(!active){
     if(activeSections.delete(section))section.deactivate?.();
     continue;
    }
    activeSections.add(section);
    section.paint(ctx,force);
    if(summary===undefined)summary=section.summary?.(ctx);
    if(section.showSummary===false)showSummary=false;
    if(tags)section.tags?.(ctx,tags);
   }
   $('structure-basic').hidden=!showSummary;
   if(showSummary)text('structure-basic',summary??defaultSummary(i));
   if(tags)paintTags(tags);
   if(ownedFocus&&(!panel.contains(focused)||focused.disabled||focused.closest('[hidden]')))focusClose();
  }
  function paintTags(labels){
   const list=$('structure-tags');
   while(list.children.length>labels.length)list.lastElementChild.remove();
   labels.forEach((label,index)=>{
    const chip=list.children[index]??list.appendChild(doc.createElement('li'));
    if(chip.textContent!==label)chip.textContent=label;
   });
   list.hidden=!labels.length;
  }
  function defaultSummary(i){
   const price=i.cost.toLocaleString('en-US');
   return i.ride?.operational===false?'Construction preview · Ride not operating yet. Build its queue and exit using the normal tools. Cost: $'+price:
    'Construction cost: $'+price;
  }
  const api={$,text,M,C,doc,paint,actions,focusClose,constructionETA};
  for(const factory of [Shared,Services,Staff,Rides,Research,Upgrades]){
   for(const section of factory.create(api))register(section);
  }
  return {paint,register,reset(){
   previous=null;
   for(const section of activeSections)section.deactivate?.();
   activeSections.clear();
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStructureInspector;

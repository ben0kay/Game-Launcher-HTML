'use strict';

const ParkStructureInspector=(()=>{
 const Shared=typeof ParkInspectorShared!=='undefined'?ParkInspectorShared:require('./shared-sections.js');
 const Services=typeof ParkInspectorServices!=='undefined'?ParkInspectorServices:require('./service-sections.js');
 const Staff=typeof ParkInspectorStaff!=='undefined'?ParkInspectorStaff:require('./staff-section.js');
 const Medical=typeof ParkInspectorMedical!=='undefined'?ParkInspectorMedical:require('./medical-section.js');
 const Research=typeof ParkInspectorResearch!=='undefined'?ParkInspectorResearch:require('./research-section.js');
 const Upgrades=typeof ParkInspectorUpgrades!=='undefined'?ParkInspectorUpgrades:require('./upgrade-section.js');
 const Rides=typeof ParkInspectorRides!=='undefined'?ParkInspectorRides:require('./attraction-sections.js');
 const Configuration=typeof ParkInspectorConfiguration!=='undefined'?ParkInspectorConfiguration:require('./configuration-section.js');
 const stateLabels={active:'Active',closed:'Closed',hazard:'Hazard closure',broken:'Broken down',retrofit:'Retrofit',
  construction:'Under construction',setup:'Awaiting access'};
 function create({document:doc,model:M,carnival:C,getBuilding,getRuntime,preview,constructionETA,actions}){
  const $=id=>doc.getElementById(id),panel=$('structure-panel'),sections=new Map(),activeSections=new Set();
  let previous=null,previousVisuals='';
  const drawers=[];
  // Shared out-of-flow drawer lifecycle; only one building drawer can be open.
  function createDrawer({panelId,toggleId,closeId,onClose}){
   const drawer=$(panelId),toggle=$(toggleId),close=$(closeId);
   const entry={drawer,toggle,get opened(){return !drawer.hidden;},setOpen(value){
    if(value)for(const other of drawers)if(other!==entry)other.setOpen(false);
    const wasOpen=!drawer.hidden;drawer.hidden=!value;toggle.setAttribute('aria-expanded',String(value));
    if(wasOpen&&!value)onClose?.();
   },focus(){close.focus({preventScroll:true});}};
   drawers.push(entry);
   close.addEventListener('click',()=>{entry.setOpen(false);toggle.focus({preventScroll:true});});
   entry.setOpen(false);
   return entry;
  }
  const contextPrototype=Object.create(null);
  function registerContext(id,read){
   if(id in contextPrototype||typeof read!=='function')throw new Error('Invalid inspector context provider: '+id);
   Object.defineProperty(contextPrototype,id,{get(){
    if(!Object.hasOwn(this.values,id))this.values[id]=read(this);
    return this.values[id];
   }});
  }
  function context(){
   const b=getBuilding();
   if(!b)return null;
   const {state,visitors,crew,securityOffices,securityCameras}=getRuntime();
   return Object.assign(Object.create(contextPrototype),{b,i:M.items[b.id],key:M.ownerKey(b),state,visitors,crew,securityOffices,securityCameras,values:Object.create(null)});
  }
  registerContext('construction',({b,state})=>M.constructionStatus(b,state.minutes));
  registerContext('operational',ctx=>{
   const {b,i,r,game,research,welfare}=ctx,attraction=r||game;
   if(i.medicalFacility)return ctx.visitors?.facilities?.get(ctx.key,'medical')?.operational??M.operationalState(b,{ready:false,connected:false});
   const ready=attraction?!!attraction.ready:research?research.status==='Operational':
    i.service&&ctx.facility?ctx.facility.available:welfare?welfare.connected:undefined;
   return research?.operational??M.operationalState(b,{ready,evacuating:attraction?.evacuating,broken:attraction?.broken,
    queue:attraction?.queue,riders:attraction?.riders});
  });
  registerContext('stateName',ctx=>ctx.operational.state);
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
  function paint(force=false,refreshTags=false){
   const ctx=context();
   if(!ctx){previous=null;return;}
   const {b,i,stateName,operational}=ctx;
   const focused=doc.activeElement,focusedDrawer=focused&&drawers.find(entry=>entry.drawer.contains(focused)),ownedFocus=!!focused&&(panel.contains(focused)||!!focusedDrawer);
   const visualKey=M.upgradeEffects?.resolve(b)?.visuals?.join(',')??'';
   force=force||previous!==b||previousVisuals!==visualKey;
   previous=b;previousVisuals=visualKey;
   if(force){
    preview?.(b,$('structure-preview'));
    const prestige=M.assetPrestige(b.id,true);
    text('structure-prestige',prestige);
    $('structure-prestige').hidden=!prestige;
    const description=i.description??'';
    text('structure-description',description);
    $('structure-description').hidden=!description;
   }
   const indicator=$('building-state');
   indicator.dataset.state=stateName;
   const shutdown=Shared.shutdownLabel(M,b,operational.downReasons);
   const label=i.coasterProfile&&i.ride?.operational===false&&stateName==='setup'?
    (b.coasterRoute?.closed?'Awaiting train operation':'Circuit incomplete'):
    stateName==='closing'?(operational.down?'Closing':'Reopening'):stateLabels[stateName];
   text('building-state',shutdown?(stateName==='closing'?label+' · '+shutdown:shutdown):label);
   text('structure-name',i.name);text('structure-size',i.w+' × '+i.h+' tiles');
   let summary,showSummary=true;
   const tags=force||refreshTags?M.buildingTags(b.id):null;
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
   if(showSummary)text('structure-basic',summary??defaultSummary(ctx));
   if(tags)paintTags(tags);
   if(ownedFocus&&(!(panel.contains(focused)||drawers.some(entry=>entry.drawer.contains(focused)))||focused.disabled||focused.closest('[hidden]'))){
    if(focusedDrawer&&!focusedDrawer.toggle.hidden)focusedDrawer.toggle.focus({preventScroll:true});else focusClose();
   }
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
  function defaultSummary({b,i,construction,operational,r}){
   if(i.coasterProfile){
    if(construction)return 'Station under construction · '+constructionETA(construction);
    if(operational.down)return 'Station closed';
    if(!b.coasterRoute?.closed)return b.coasterRoute?.pillars.length?'Circuit incomplete · Continue Track':'Station built · Build Track to design the circuit';
    if(r?.circuitIssue)return r.circuitIssue;
    if(!r?.ready)return 'Circuit cleared · Connect the queue and exit';
    return 'Circuit ready · '+Math.ceil(r.duration)+' seconds · '+(r.capacity??r.def.slots.length)+' seats';
   }
   const price=i.cost.toLocaleString('en-US');
   return i.ride?.operational===false?'Construction preview · Ride not operating yet. Build its queue and exit using the normal tools. Cost: $'+price:
    'Construction cost: $'+price;
  }
  const api={$,text,M,C,doc,paint,actions,focusClose,constructionETA,registerContext,createDrawer};
  for(const factory of [Shared,Services,Staff,Rides,Research,Medical,Upgrades,Configuration]){
   for(const section of factory.create(api))register(section);
  }
  return {paint,register,registerContext,reset(){
   previous=null;
   for(const section of activeSections)section.deactivate?.();
   activeSections.clear();
  }};
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkStructureInspector;

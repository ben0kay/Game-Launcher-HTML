'use strict';
const ParkPersonInspector=(()=>{
 // Presentation-only: every meter is a positive wellbeing measure.
 const needs=Object.freeze([
  {id:'hunger',label:'Satiety',rawLabel:'Hunger',inverse:true},
  {id:'thirst',label:'Hydration',rawLabel:'Thirst',inverse:true},
  {id:'toilet',label:'Toilet comfort',rawLabel:'Toilet need',inverse:true},
  {id:'stamina',label:'Stamina'},
  {id:'mood',label:'Happiness'},
  {id:'boredom',label:'Engagement',rawLabel:'Boredom',inverse:true}
 ].map(Object.freeze));
 function wellbeing(need,raw){
  if(!Number.isFinite(raw))return {value:0,label:'—',tone:'unknown',title:need.label+': unavailable'};
  const bounded=Math.max(0,Math.min(100,raw));
  const value=Math.round(need.inverse?100-bounded:bounded);
  const tone=value>=70?'good':value>=35?'warning':'critical';
  const label=value+'%';
  const title=need.label+': '+label+(need.inverse?' ('+need.rawLabel+': '+Math.round(bounded)+'%)':'');
  return {value,label,tone,title};
 }
 function create({document:doc,viewport,cards,isInPark,paintPOV,onClose,invalidate}){
  const nodes=new Map(),sections=new Map(),active=new Set();
  const $=id=>{
   if(!nodes.has(id))nodes.set(id,doc.getElementById(id));
   return nodes.get(id);
  };
  function text(id,value){
   const node=$(id),label=String(value);
   if(node.textContent!==label)node.textContent=label;
  }
  for(const card of Object.values(cards)){
   card.root=$(card.prefix+'-inspector');
   card.close=$(card.prefix+'-close');
   card.close.addEventListener('click',()=>close(card.kind));
  }
  const bottom=doc.querySelector('.bottom'),clock=doc.querySelector('.clock');
  let selection=null,presented=true,motion=false;
  const key=kind=>selection?.kind===kind?selection.key:null;
  function selected(kind){
   const value=key(kind);
   return value===null?null:cards[kind].resolve(value)??null;
  }
  function layout(){
   if(!selection||!isInPark())return;
   const {root}=cards[selection.kind];
   if(root.hidden)return;
   const lower=bottom.getBoundingClientRect().top-8;
   const upper=clock.getBoundingClientRect().bottom+6;
   root.style.bottom=Math.max(8,viewport.innerHeight-lower)+'px';
   root.style.maxHeight=Math.max(64,lower-upper)+'px';
  }
  function deactivate(entry){
   if(!active.delete(entry))return;
   entry.root.hidden=true;
   entry.section.deactivate?.();
  }
  function close(kind){
   if(selection?.kind!==kind)return;
   selection=null;
   cards[kind].root.hidden=true;
   for(const entry of active)deactivate(entry);
   onClose(kind);
   invalidate();
  }
  function open(kind,key){
   const previous=selection;
   if(previous&&previous?.kind!==kind)close(previous.kind);
   if(previous?.key!==key||previous?.kind!==kind){
    for(const entry of active)deactivate(entry);
   }
   selection={kind,key};
   const {root}=cards[kind];
   root.hidden=false;
   layout();
   paint(true);
   invalidate();
  }
  function register(section){
   const {id,kind,matches,paint,root}=section;
   const card=cards[kind],node=$(root);
   if(typeof id!=='string'||!id||sections.has(id)||!card||!node||!card.root.contains(node)||typeof matches!=='function'||typeof paint!=='function'){
    throw new Error('Invalid or duplicate person inspector section: '+id);
   }
   const entry={section,root:node};
   sections.set(id,entry);
   node.hidden=true;
   node.classList.add('person-inspector-section');
   section.bind?.((controlId,event,handler)=>{
    const control=$(controlId);
    if(!control||!node.contains(control))throw new Error('Invalid person inspector control: '+controlId);
    control.addEventListener(event,e=>{
     if(!presented||!active.has(entry)||!node.contains(control)||control.disabled||control.closest('[hidden]'))return;
     const person=selected(kind);
     if(!person)return;
     const context={kind,person,motion};
     if(matches(context))handler(context,control,e);
    });
   });
  }
  function paint(force=false){
   if(!selection)return;
   const {kind}=selection,person=selected(kind),card=cards[kind];
   if(!person){close(kind);return}
   paintPOV(kind,person);
   if(!presented)return;
   const {prefix,needsPrefix,root}=card;
   const focused=doc.activeElement,ownedFocus=focused&&root.contains(focused);
   const identity=card.identity(person);
   text(prefix+'-name',identity.name);
   text(prefix+'-profile',identity.profile);
   for(const need of needs){
    const {value,label,tone,title}=wellbeing(need,person[need.id]),meter=$(needsPrefix+'need-'+need.id);
    if(meter.value!==value)meter.value=value;
    if(meter.dataset.wellbeing!==tone)meter.dataset.wellbeing=tone;
    if(meter.title!==title)meter.title=title;
    if(meter.getAttribute('aria-valuetext')!==title)meter.setAttribute('aria-valuetext',title);
    text(needsPrefix+'value-'+need.id,label);
   }
   const context={kind,person,motion};
   for(const entry of sections.values()){
    const {section}=entry;
    if(section.kind!==kind)continue;
    if(!section.matches(context)){deactivate(entry);continue}
    const entering=!active.has(entry);
    if(entering){
     active.add(entry);
     entry.root.hidden=false;
     section.activate?.(context);
    }
    if(entering||force||!section.refresh)section.paint(context,entering||force);
    else section.refresh(context);
   }
   if(ownedFocus&&(!root.contains(focused)||focused.disabled||focused.closest('[hidden]')))card.close.focus({preventScroll:true});
  }
  function presentation(visible,allowMotion){
   if(presented===visible&&motion===allowMotion)return;
   const becameVisible=visible&&!presented;
   presented=visible;
   motion=allowMotion;
   for(const card of Object.values(cards))card.root.toggleAttribute('data-person-motion',motion);
   if(!visible)for(const entry of active)deactivate(entry);
   if(becameVisible)paint();
  }
  return {$,text,key,selected,layout,open,close,paint,presentation,register};
 }
 return {create,needs,wellbeing};
})();
if(typeof module!=='undefined')module.exports=ParkPersonInspector;

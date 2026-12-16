'use strict';

const ParkInspectorConfiguration=(()=>{
 function create({$,doc,M,paint,text,createDrawer}){
  const settings=$('operating-settings'),api=M.configuration;
  let selected,schema,rows=[];
  const drawer=createDrawer({panelId:'operating-configuration',toggleId:'building-settings-open',closeId:'building-settings-close'});
  function node(tag,parent,label){
   const element=parent.appendChild(doc.createElement(tag));
   if(label)element.textContent=label;
   return element;
  }
  function build(ctx,setting){
   const row=node('div',settings);
   row.className='operating-setting';
   row.dataset.control=setting.control;
   if(setting.rowId)row.id=setting.rowId;
   const label=node('label',row,setting.label);
   const input=node(setting.control==='dropdown'?'select':'input',label);
   input.id=setting.inputId??setting.id;
   label.htmlFor=input.id;
   if(setting.control!=='dropdown')input.type=({stepper:'number',slider:'range',toggle:'checkbox'})[setting.control];
   if(setting.control==='stepper')input.inputMode='decimal';
   setting.choices?.forEach((choice,index)=>{
    const option=node('option',input,choice.label);
    option.value=String(index);
   });
   const status=node('output',row);
   status.id=setting.id==='maxRideAge'?'ride-age-value':input.id+'-value';
   status.setAttribute('for',input.id);
   status.setAttribute('aria-live','polite');
   input.setAttribute('aria-describedby',status.id);
   const apply=setting.policy==='live-safe'?null:node('button',row,'Apply');
   const reset=node('button',row,'Reset');
   reset.className='inspector-action';
   reset.type='button';
   reset.setAttribute('aria-label','Reset '+setting.label+' to default');
   const entry={setting,input,status,reset,apply,draft:false,error:''};
   function commit(value){
    if(selected!==ctx.b||row.closest('[hidden]'))return;
    const result=entry.pending?{ok:api.cancel(ctx.b,setting.id)}:api.request(ctx.b,setting.id,value,entry.runtime);
    entry.error=result.ok?'':result.reason;
    entry.draft=false;
    update(entry,ctx.b,true);
    paint(false,true);
   }
   const read=()=>setting.control==='toggle'?input.checked:
    setting.control==='dropdown'?setting.choices[Number(input.value)]?.value:input.valueAsNumber;
   input.addEventListener('input',()=>{entry.draft=true;entry.error='';});
   input.addEventListener('change',()=>{if(apply)entry.draft=true;else commit(read());});
   if(apply){
    apply.className='inspector-action inspector-action-primary';
    apply.type='button';
    if(setting.policy==='close-drain-apply'){
     apply.textContent='Apply';
     apply.title='Apply when empty — pause admissions until guests have safely exited';
     apply.setAttribute('aria-label','Apply '+setting.label+' when empty');
    }
    apply.addEventListener('click',()=>commit(read()));
   }
   reset.addEventListener('click',()=>commit(undefined));
   return entry;
  }
  function update(entry,b,force){
   const {setting,input,status,reset,apply}=entry;
   const {requested,effective,limits,effectiveLimits,override,defaultValue,pending,reason}=api.describe(b,setting,entry.runtime);
   if(limits){input.min=limits.min;input.max=limits.max;input.step=limits.step;}
   input.title=setting.tooltip?.(M.items[b.id])??setting.description??'';
   if(force||doc.activeElement!==input&&!entry.draft){
    if(setting.control==='toggle')input.checked=requested;
    else input.value=String(setting.control==='dropdown'?setting.choices.findIndex(choice=>choice.value===requested):requested);
   }
   entry.pending=pending;
   input.disabled=!!pending||!!reason;
   if(apply)apply.disabled=input.disabled;
   reset.disabled=!pending&&(override===undefined||!!reason);
   reset.textContent=pending?'Cancel':'Reset';
   reset.setAttribute('aria-label',pending?'Cancel pending '+setting.label+' change':'Reset '+setting.label+' to default');
   const units=setting.units?' '+setting.units:'';
   const format=value=>typeof value==='number'?Number(value.toFixed(2))+units:
    setting.choices?.find(choice=>choice.value===value)?.label??(value?'On':'Off');
   const text=entry.error||reason||(pending?'Finishing current visits before applying':
    format(requested)+(effective===requested?'':' · Effective '+format(effective))+' · Default '+format(defaultValue)+
    (effectiveLimits? ' · Limits '+effectiveLimits.min+'–'+effectiveLimits.max+units:''));
   if(status.textContent!==text)status.textContent=text;
  }
  function clear(){
   selected=null;
   while(settings.lastElementChild)settings.lastElementChild.remove();
   rows=[];
  }
  return [{id:'operating-configuration',root:'building-settings-open',
   matches:({b})=>!!api?.schema(b).length,
   bind:on=>on('building-settings-open','click',()=>{drawer.setOpen(!drawer.opened);if(drawer.opened){paint();drawer.focus();}}),
   paint(ctx){
    const {b}=ctx,next=api.schema(b),rebuild=selected!==b||schema!==next;
    if(rebuild){
     drawer.setOpen(false);clear();selected=b;schema=next;
     text('operating-building-name',M.items[b.id].name);
     rows=next.map(setting=>build(ctx,setting));
    }
    if(rebuild||drawer.opened)for(const row of rows){
     row.runtime=ctx.visitors.configuration;
     update(row,b,rebuild);
    }
   },deactivate(){drawer.setOpen(false);clear();}}];
 }
 return {create};
})();
if(typeof module!=='undefined')module.exports=ParkInspectorConfiguration;

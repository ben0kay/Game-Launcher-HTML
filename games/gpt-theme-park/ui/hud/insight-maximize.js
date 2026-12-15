'use strict';
// Presentation-only expansion of existing, mounted insight windows.
const ParkInsightMaximize=(()=>{
 function create({$,doc,rail,names,onChange=()=>{}}){
  const entries=new Map(),disabled=new Map();
  let active=null;
  for(const name of names){
   const panel=$(name+'-window'),close=panel.querySelector('[data-insight-close]');
   if(!close)continue;
   const button=doc.createElement('button');
   button.type='button';button.className='insight-maximize-button';
   button.setAttribute('aria-controls',panel.id);
   const title=panel.querySelector('h2').textContent;
   const actions=doc.createElement('div');actions.className='insight-header-actions';
   close.before(actions);actions.append(button,close);
   entries.set(name,{panel,button,title});
   button.onclick=()=>active===name?restore():maximize(name);
   sync(name,false);
  }
  function sync(name,expanded){
   const {panel,button,title}=entries.get(name);
   panel.classList.toggle('insight-maximized',expanded);
   button.textContent=expanded?'❐':'□';
   button.title=(expanded?'Restore ':'Maximize ')+title;
   button.setAttribute('aria-label',button.title);
   button.setAttribute('aria-pressed',String(expanded));
  }
  function disable(node){
   if(!node||disabled.has(node))return;
   disabled.set(node,node.inert);node.inert=true;
  }
  function maximize(name){
   const entry=entries.get(name);
   if(!entry||entry.panel.hidden||active===name)return false;
   restore(false);active=name;
   // The opaque viewport covers the park controls; keep them out of tab order too.
   for(const node of rail.parentElement.children)if(node!==rail)disable(node);
   for(const node of rail.children)if(node!==entry.panel)disable(node);
   rail.classList.add('insight-expanded');sync(name,true);
   entry.button.focus({preventScroll:true});onChange();return true;
  }
  function restore(focus=true){
   if(active===null)return false;
   const name=active;active=null;
   sync(name,false);rail.classList.remove('insight-expanded');
   for(const [node,wasInert] of disabled)node.inert=wasInert;
   disabled.clear();
   if(focus&&!entries.get(name).panel.hidden)entries.get(name).button.focus({preventScroll:true});
   onChange();return true;
  }
  return {maximize,restore,get active(){return active}};
 }
 // Native modal dialogs already isolate background focus; reuse the same
 // maximize state and controls without applying rail-specific inert handling.
 function connectDialog({dialog,button,title,onChange=()=>{}}){
  let expanded=false;
  function sync(next){expanded=next;dialog.classList.toggle('insight-dialog-maximized',expanded);button.textContent=expanded?'❐':'□';button.title=(expanded?'Restore ':'Maximize ')+title;button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(expanded));}
  button.onclick=()=>{sync(!expanded);onChange();};
  dialog.addEventListener('close',()=>{if(expanded){sync(false);onChange();}});sync(false);
  return {restore(){if(expanded){sync(false);onChange();}},get active(){return expanded}};
 }
 return {create,connectDialog};
})();
if(typeof module!=='undefined')module.exports=ParkInsightMaximize;

'use strict';
// Shared accessible horizontal tab behavior. Panels remain mounted.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;else root.NexusTabs=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 function connect(list,{onChange=()=>{},initial=0}={}){
  const tabs=[...list.querySelectorAll('[role="tab"]')],doc=list.ownerDocument;
  const panels=tabs.map(t=>doc.getElementById(t.getAttribute('aria-controls')));
  if(!tabs.length||panels.some(p=>!p)||new Set(panels).size!==panels.length)throw Error('Invalid tab panels');
  let active=-1;
  function select(index,{focus=false}={}){
   if(!Number.isInteger(index)||index<0||index>=tabs.length)return false;
   active=index;
   tabs.forEach((t,i)=>{t.setAttribute('aria-selected',String(i===index));t.tabIndex=i===index?0:-1;panels[i].hidden=i!==index});
   onChange(panels[index],tabs[index]);
   if(focus){tabs[index].focus({preventScroll:true});tabs[index].scrollIntoView?.({block:'nearest',inline:'nearest'})}
   return true;
  }
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>select(i));t.addEventListener('keydown',e=>{
   let next;if(e.key==='ArrowRight')next=(i+1)%tabs.length;else if(e.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;
   e.preventDefault();select(next,{focus:true});
  })});
  if(!select(initial))select(0);list.hidden=false;
  return Object.freeze({select,get active(){return active}});
 }
 return Object.freeze({connect});
});

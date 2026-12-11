'use strict';
// Shared native UI behavior. No automatic event listeners or global DOM mutations.
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.NexusUI=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 function element(tag,text,cls,doc=document){
  const node=doc.createElement(tag);
  if(text!==undefined)node.textContent=text;
  if(cls)node.className=cls;
  return node;
 }
 function button(text,action,label,doc=document){
  const node=element('button',text,undefined,doc);
  node.type='button';node.onclick=action;
  if(label)node.setAttribute('aria-label',label);
  return node;
 }
 function setPressed(group,selected){
  for(const node of group)node.setAttribute('aria-pressed',String(node===selected));
 }
 function openDialog(dialog,focusTarget){
  dialog.showModal();if(focusTarget)focusTarget.focus();
 }
 function closeDialog(dialog){dialog.close()}
 return Object.freeze({element,button,setPressed,openDialog,closeDialog});
});

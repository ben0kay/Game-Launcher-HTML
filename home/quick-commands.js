'use strict';
// Public command catalogue. Commands are copied, never executed by the website.
(function(){
 const commands=Object.freeze([
  {id:'windows-high-performance',category:'Windows',group:'Power Management',name:'High Performance',command:'powercfg /setactive 8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c',description:'Activate the High Performance plan. Use an administrator terminal if required.'},
  {id:'windows-ultimate-performance',category:'Windows',group:'Power Management',name:'Ultimate Performance',command:'powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61',description:'Create the Ultimate Performance plan; then activate the GUID returned by powercfg. Run as administrator.'},
  {id:'windows-balanced',category:'Windows',group:'Power Management',name:'Balanced Mode',command:'powercfg /setactive 381b4222-f694-41f0-9685-ff5bb260df2e',description:'Restore the standard Balanced power plan.'},
  {id:'windows-active-plan',category:'Windows',group:'Power Management',name:'Check Power Plan',command:'powercfg /getactivescheme',description:'Show the active Windows power plan.'}
 ].map(Object.freeze));
 function mount(doc,nav){
  const panel=doc.getElementById('quick-commands'),list=doc.getElementById('command-list'),status=doc.getElementById('command-status');
  if(!panel||!list||!status||!panel.hidden)return;
  function el(tag,value,cls){const node=doc.createElement(tag);if(value!==undefined)node.textContent=value;if(cls)node.className=cls;return node}
  for(const item of commands){
   const card=el('article',undefined,'command-card'),head=el('div',undefined,'command-card-head'),code=el('code',item.command),button=el('button','Copy');
   button.type='button';button.setAttribute('aria-label','Copy '+item.name+' command');
   button.addEventListener('click',async()=>{
    try{if(!nav.clipboard||typeof nav.clipboard.writeText!=='function')throw Error('Clipboard unavailable');await nav.clipboard.writeText(item.command);status.textContent=item.name+' copied. Paste into PowerShell.';}
    catch{const selection=doc.getSelection?.();if(selection&&doc.createRange){const range=doc.createRange();range.selectNodeContents(code);selection.removeAllRanges();selection.addRange(range);}status.textContent='Automatic copy unavailable. Select and copy the command manually.';}
   });
   head.append(el('strong',item.name),button);card.append(head,code,el('p',item.description));list.append(card);
  }
  panel.hidden=false;
 }
 if(typeof module==='object'&&module.exports)module.exports={commands,mount};
 if(typeof document!=='undefined')mount(document,navigator);
})();

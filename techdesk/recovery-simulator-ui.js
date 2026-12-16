'use strict';
// Render only while the native dialog is open. No timers, OS access or persistence.
(function(){
 const M=globalThis.TechDeskSimulator,U=globalThis.NexusUI,I=globalThis.TechDeskIcons,doc=document;
 const dialog=doc.getElementById('tech-simulator'),launch=doc.getElementById('tech-simulator-open'),screen=doc.getElementById('tech-simulator-screen'),backButton=doc.getElementById('tech-simulator-back'),title=doc.getElementById('tech-simulator-title'),path=doc.getElementById('tech-simulator-path');
 const e=(tag,text,cls)=>U.element(tag,text,cls,doc),b=(text,fn,label)=>U.button(text,fn,label,doc);
 let state=M.create(),lines=[];
 function go(id){const next=M.go(state,id);if(next===state)return;state=next;lines=[];render()}
 function reset(id='desktop'){state=M.create(id);lines=[];render()}
 function render(){
  const s=M.screens[state.screen];screen.replaceChildren();screen.dataset.theme=s.theme||'recovery';screen.dataset.layout=s.layout||'single';backButton.disabled=!state.history.length;path.textContent=[...state.history.slice(-3).map(p=>M.screens[p.screen].title),s.title].join(' › ');
  const h=e('h3',s.title,'sim-screen-title');h.tabIndex=-1;screen.append(h);
  if(s.note)screen.append(e('p',s.note,'sim-note'));
  for(const text of M.summary(state).filter(Boolean))screen.append(e('p',text,'sim-summary'));
  if(s.theme==='terminal'){
   const log=e('pre',['Microsoft Windows Recovery Environment — simulated','X:\\Windows\\System32>',...lines].join('\n'),'sim-console');log.setAttribute('aria-live','polite');
   const form=e('form',undefined,'sim-command'),label=e('label','Practice command'),input=e('input');input.type='text';input.maxLength=100;input.autocomplete='off';input.spellcheck=false;label.append(input);const submit=e('button','Enter');submit.type='submit';form.append(label,submit);
   form.onsubmit=ev=>{ev.preventDefault();const cmd=input.value.trim();if(!cmd)return;if(cmd.toLowerCase()==='exit'){go('exit');return}if(cmd.toLowerCase()==='cls')lines=[];else lines=[...lines,'> '+cmd,M.command(cmd)].slice(-40);log.textContent=['Microsoft Windows Recovery Environment — simulated','X:\\Windows\\System32>',...lines].join('\n');log.scrollTop=log.scrollHeight;input.value='';input.focus()};
   screen.append(log,form);
  }
  const menu=e('div',undefined,'sim-options');for(const x of s.actions){const tile=b('',()=>go(x.id),x.label);tile.className='sim-option';tile.dataset.action=x.id;const icon=e('span',undefined,'sim-icon');icon.append(I.create(doc,x.icon));const text=e('span',undefined,'sim-option-text');text.append(e('strong',x.label));if(x.detail)text.append(e('small',x.detail));tile.append(icon,text);menu.append(tile)}screen.append(menu);
  if(s.more){const more=b(s.more.label,()=>go(s.more.id));more.className='sim-more';screen.append(more)}
  h.focus({preventScroll:true});screen.scrollTop=0;
 }
 launch.onclick=()=>{state=M.create();lines=[];U.openDialog(dialog);render()};
 backButton.onclick=()=>{state=M.back(state);lines=[];render()};
 doc.getElementById('tech-simulator-home').onclick=()=>reset();
 doc.getElementById('tech-simulator-recovery').onclick=()=>reset('choose');
 doc.getElementById('tech-simulator-close').onclick=()=>U.closeDialog(dialog);
 dialog.addEventListener('close',()=>{state=M.create();lines=[];screen.replaceChildren();launch.focus()});
 dialog.addEventListener('keydown',ev=>{if(state.screen!=='startup-list'||ev.altKey||ev.ctrlKey||ev.metaKey)return;const key=/^F[1-9]$/.test(ev.key)?ev.key.slice(1):ev.key;if(/^[1-9]$/.test(key)){ev.preventDefault();go(key)}else if(key==='Enter'&&ev.target?.tagName!=='BUTTON'){ev.preventDefault();go('normal')}});
 const refs=doc.getElementById('tech-simulator-refs');for(const [label,url] of M.refs){const link=e('a',label);link.href=url;link.target='_blank';link.rel='noopener noreferrer';refs.append(link)}
 launch.prepend(I.create(doc,'windows-recovery'));launch.disabled=false;
})();

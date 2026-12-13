'use strict';
(function(F){
function create(s,choose){
 const root=document.getElementById('hotbar'),name=document.getElementById('equipped-name'),buttons=[];let revision=-1;
 for(let i=0;i<s.slots.length;i++){const button=document.createElement('button');button.type='button';button.className='hotbar-slot';button.addEventListener('click',()=>choose(i));const key=document.createElement('small');key.textContent=i+1;const icon=document.createElement('span');icon.className='slot-icon';icon.setAttribute('aria-hidden','true');button.append(key,icon);root.append(button);buttons.push({button,icon});}
 function sync(){if(revision===s.revision)return;revision=s.revision;for(let i=0;i<buttons.length;i++){const {button,icon}=buttons[i],item=F.items.records[s.slots[i]];button.setAttribute('aria-pressed',String(i===s.selected));button.setAttribute('aria-label','Slot '+(i+1)+': '+(item?.name||'Empty'));button.title=item?.name||'Empty slot';icon.className='slot-icon'+(item?' icon-'+item.icon:'');}name.textContent=F.equipment.equipped(s)?.name||'Empty hand';}
 sync();return {sync};
}
F.hotbar={create};
})(globalThis.Frost);

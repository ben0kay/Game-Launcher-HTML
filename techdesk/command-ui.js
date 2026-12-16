'use strict';
// Copy-only command workspace. The existing Codex owns the top-level navigation.
(function(root){root.TechDeskCommandUI=Object.freeze({connect});
 function connect(panel,{ui:U,icons:I,notice,document:doc=document,window:win=window}){
  const M=root.TechDeskCommands,e=(tag,text,cls)=>U.element(tag,text,cls,doc),b=(text,fn,label)=>U.button(text,fn,label,doc);
  const $=id=>doc.getElementById(id),list=$('command-list'),tree=$('command-tree'),editor=$('command-editor'),groupForm=$('command-group-form'),f=editor.elements,gf=groupForm.elements,search=$('command-query'),shell=$('command-shell'),effect=$('command-effect'),status=$('command-message');
  let storage,state=M.initial(),group='network',editing=null,dirty=false;
  const uid=prefix=>prefix+'-'+(root.crypto?.randomUUID?.()??Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
  function message(text,error=false){status.textContent=text;status.dataset.error=String(error)}
  try{storage=M.open(win.localStorage);state=storage.state}catch(err){message('Personal commands unavailable: '+err.message+'. Built-in references are still available.',true)}
  function save(fn){if(!storage){message('Personal command storage unavailable. No data was overwritten.',true);return false}try{state=storage.save(fn(state));return true}catch(err){message('Not saved: '+err.message,true);return false}}
  function option(select,value,text){const o=e('option',text);o.value=value;select.append(o)}
  function fill(select,rows,empty){const old=select.value;select.replaceChildren();if(empty!==undefined)option(select,'',empty);for(const row of rows)option(select,row.id,row.name);if([...select.options].some(o=>o.value===old))select.value=old}
  const groupRows=()=>M.groups(state),groupName=id=>groupRows().find(x=>x.id===id)?.name||'All commands';
  function refreshGroups(){fill(f.group,groupRows());fill(gf.id,state.groups.slice().sort((a,b)=>a.name.localeCompare(b.name)),'New group')}
  function canLeave(){if(dirty&&!win.confirm('Discard unsaved command changes?'))return false;dirty=false;editing=null;editor.hidden=true;return true}
  function select(id){if(!canLeave())return;group=id;search.value='';render();[...tree.querySelectorAll('button')].find(x=>x.dataset.group===id)?.focus({preventScroll:true})}
  function render(){
   tree.replaceChildren();for(const row of [{id:'@favorites',name:'Favourites',icon:'command-favorite'},{id:'',name:'All commands',icon:''},...groupRows()]){
    const node=b(row.name,()=>select(row.id));node.className='codex-category-button';node.dataset.group=row.id;node.setAttribute('aria-pressed',String(group===row.id));node.replaceChildren(I.create(doc,row.icon||row.id),e('span',row.name,'codex-category-label'));tree.append(node)
   }
   const q=search.value,items=M.filter(state,{group:q.trim()?'':group,query:q,shell:shell.value,effect:effect.value});
   $('command-heading').textContent=(q.trim()?'Search results':group==='@favorites'?'Favourites':groupName(group))+' · '+items.length;
   list.replaceChildren();
   if(!items.length){list.append(e('p','No matching commands. Try another group or search.'));return}
   for(const item of items){
    const card=e('article',undefined,'command-card'),head=e('div',undefined,'command-card-head'),name=e('h4',item.title),pin=b(state.favorites.includes(item.id)?'★':'☆',()=>{if(save(s=>M.favorite(s,item.id))){render();[...list.querySelectorAll('button')].find(n=>n.dataset.pin===item.id)?.focus({preventScroll:true})}},'Toggle favourite: '+item.title);
    pin.dataset.pin=item.id;pin.setAttribute('aria-pressed',String(state.favorites.includes(item.id)));head.append(name,pin);card.append(head);
    const meta=e('div',undefined,'command-meta');meta.append(e('span',M.shells[item.shell]),e('span',item.admin?'Administrator recommended / required':'Standard session'),e('span',M.effects[item.effect],'command-effect'));meta.lastChild.dataset.effect=item.effect;card.append(meta,e('p',item.description));
    const line=e('div',undefined,'command-code-row'),code=e('pre',item.code,'command-code'),copy=b('Copy',async()=>{try{await win.navigator.clipboard.writeText(item.code);message('Copied: '+item.title)}catch{message('Clipboard unavailable. Select and copy the displayed command manually.',true)}},'Copy '+item.title);line.append(code,copy);card.append(line);
    if(item.warning)card.append(e('p',item.warning,'command-warning'));
    const actions=e('div',undefined,'command-card-actions');if(item.url){const link=e('a','Reference');link.href=item.url;link.target='_blank';link.rel='noopener noreferrer';actions.append(link)}
    actions.append(b(state.records.some(x=>x.id===item.id)?'Edit':'Customize',()=>startEditor(item)));
    if(state.records.some(x=>x.id===item.id))actions.append(b('Remove',()=>{if(win.confirm('Remove this personal command?')&&(editing!==item.id||canLeave())&&save(s=>M.remove(s,item.id))){render();message('Personal command removed.')}}));
    card.append(actions);list.append(card)
   }
  }
  function startEditor(item){
   if(!canLeave())return;const personal=item&&state.records.some(x=>x.id===item.id);editing=personal?item.id:uid('command');editor.reset();refreshGroups();f.group.value=item?.group??(groupRows().some(x=>x.id===group)?group:'network');for(const key of ['title','code','shell','effect','description','warning','url'])if(item)f[key].value=item[key];f.admin.checked=!!item?.admin;editor.hidden=false;dirty=false;$('command-editor-heading').textContent=personal?'Edit personal command':item?'Customize a personal copy':'New command';editor.scrollIntoView({block:'start'});f.title.focus({preventScroll:true})
  }
  editor.addEventListener('input',()=>dirty=true);editor.addEventListener('change',()=>dirty=true);
  editor.addEventListener('submit',ev=>{ev.preventDefault();if(!editing)return;const record={id:editing,admin:f.admin.checked};for(const k of ['group','title','code','shell','effect','description','warning','url'])record[k]=f[k].value;if(save(s=>M.saveRecord(s,record))){dirty=false;editing=null;editor.hidden=true;group=record.group;search.value='';shell.value='';effect.value='';render();message('Personal command saved in this browser.')}});
  $('command-cancel').onclick=()=>{if(canLeave())render()};
  groupForm.addEventListener('submit',ev=>{ev.preventDefault();const id=gf.id.value||uid('group');if(save(s=>M.saveGroup(s,{id,name:gf.name.value}))){refreshGroups();gf.id.value=id;gf.name.value=state.groups.find(x=>x.id===id).name;render();message('Command group saved.')}});
  gf.id.addEventListener('change',()=>{gf.name.value=state.groups.find(x=>x.id===gf.id.value)?.name||''});
  for(const [el,ev] of [[search,'input'],[shell,'change'],[effect,'change']])el.addEventListener(ev,render);
  win.addEventListener('storage',ev=>{if(ev.key===M.KEY)message('Commands changed in another tab. Reload before saving.',true)});
  win.addEventListener('beforeunload',ev=>{if(dirty){ev.preventDefault();ev.returnValue=''}});
  refreshGroups();
  return Object.freeze({show(){panel.hidden=false;render()},hide(){if(!canLeave())return false;panel.hidden=true;return true},newCommand(){startEditor(null)},export(){if(!storage)throw Error('Command storage unavailable');return storage.export()},render});
 }
})(globalThis);

'use strict';
(function(){
 const M=WebExplorerModel,U=NexusUI,$=id=>document.getElementById(id),KEY='nexus-web-explorer-v1';
 const curated=WebExplorerCatalogue.map(M.normalize).filter(Boolean);
 let raw;try{raw=JSON.parse(localStorage.getItem(KEY))}catch{}
 let s=M.state(raw,curated),selection='all',editing=false,editId=null,notice='';
 const n=(tag,text,cls)=>U.element(tag,text,cls),all=()=>[...curated,...s.personal];
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(s));notice=''}catch{notice='Storage unavailable. Changes will last only until reload.'}}
 function action(text,fn,label){return U.button(text,fn,label)}
 function link(text,url){const a=n('a',text,'web-link');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
 const filters=[{id:'all',label:'All'},{id:'favorites',label:'Favourites'},{id:'recent',label:'Recent'},...M.categories];
 function render(){
  const rows=M.filter(all(),selection,$('web-search').value,s),grid=$('web-grid');grid.classList.toggle('web-compact',s.layout==='compact');grid.replaceChildren();
  for(const item of rows){
   const card=n('article',undefined,'web-card'),head=n('div',undefined,'web-card-head'),icon=n('span',item.name.slice(0,1).toUpperCase(),'web-icon'),copy=n('div',undefined,'web-copy');
   copy.append(n('h2',item.name),n('p',new URL(item.url).hostname,'web-domain'));head.append(icon,copy);
   const fav=s.favorites.includes(item.id),star=action(fav?'★':'☆',()=>{s.favorites=fav?s.favorites.filter(id=>id!==item.id):[...s.favorites,item.id];persist();render()},(fav?'Remove from':'Add to')+' favourites: '+item.name);star.setAttribute('aria-pressed',String(fav));head.append(star);card.append(head);
   if(item.description)card.append(n('p',item.description,'web-description'));
   const tags=n('div',undefined,'web-tags');for(const label of [M.categories.find(c=>c.id===item.category).label,...item.tags])tags.append(n('span',label));card.append(tags);
   const actions=n('div',undefined,'web-actions'),visit=link('Visit ↗',item.url);visit.addEventListener('click',()=>{s.recent=[item.id,...s.recent.filter(id=>id!==item.id)].slice(0,30);persist()});actions.append(visit);
   if(item.source)actions.append(link('GitHub ↗',item.source));
   if(editing&&s.personal.some(x=>x.id===item.id)){actions.append(action('Edit',()=>edit(item)),action('Delete',()=>{if(!confirm('Remove this personal link?'))return;s.personal=s.personal.filter(x=>x.id!==item.id);s=M.state(s,curated);persist();reset();render()}))}
   card.append(actions);grid.append(card);
  }
  if(!rows.length)grid.append(n('p','No matching links. Try another category or add a personal link.','web-empty'));
  $('web-status').textContent=rows.length+' of '+all().length+' websites'+(notice?' · '+notice:'');
  U.setPressed(filterButtons,filterButtons[filters.findIndex(f=>f.id===selection)]);
 }
 function reset(){editId=null;$('web-form').reset();$('web-editor-title').textContent='Add a personal link';$('web-save').textContent='Save link'}
 function edit(item){editId=item.id;for(const key of ['name','url','source','category','description'])$('web-'+key).value=item[key];$('web-tags').value=item.tags.join(', ');$('web-editor-title').textContent='Edit personal link';$('web-save').textContent='Save changes';$('web-name').focus()}
 const filterButtons=filters.map(f=>{const b=action(f.label,()=>{selection=f.id;render()});$('web-categories').append(b);return b});
 for(const c of M.categories){const opt=n('option',c.label);opt.value=c.id;$('web-category').append(opt)}
 $('web-edit').onclick=()=>{editing=!editing;$('web-editor').hidden=!editing;$('web-edit').setAttribute('aria-pressed',String(editing));if(!editing)reset();render()};
 $('web-add').onclick=()=>{reset();$('web-name').focus()};$('web-cancel').onclick=reset;
 $('web-search').oninput=render;$('web-layout').value=s.layout;$('web-layout').onchange=()=>{s.layout=$('web-layout').value;persist();render()};
 $('web-form').onsubmit=event=>{event.preventDefault();const id=editId||'local-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
  const item=M.normalize({id,name:$('web-name').value,url:$('web-url').value.trim(),source:$('web-source').value.trim(),category:$('web-category').value,description:$('web-description').value,tags:$('web-tags').value.split(',')});
  if(!item){notice='Enter a valid HTTP(S) website and optional HTTPS GitHub repository URL.';render();return}
  if(!editId&&s.personal.length>=500){notice='Personal link limit reached (500).';render();return}
  s.personal=editId?s.personal.map(x=>x.id===editId?item:x):[...s.personal,item];persist();selection='all';$('web-search').value='';reset();render();
 };
 render();
})();
